import importlib.util
import io
import zipfile
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from pathlib import Path

from httpx import AsyncClient
from sqlalchemy import select

from app.core.config import settings
from app.core.database import Base
from app.core.security import hash_password
from app.models.audit import AuditLog
from app.models.course import (
    Course,
    CourseSlug,
    GroupCourseAssignment,
    Module,
    Practical,
    PracticalFormat,
)
from app.models.progress import Submission
from app.models.user import AcademicGroup, User, UserRole
from tests.conftest import SqliteAsyncSessionAdapter, build_sample_docx, make_auth_headers


async def _get_user_by_email(
    db: SqliteAsyncSessionAdapter,
    email: str,
) -> User:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one()
    assert isinstance(user, User)
    return user


async def _get_course_with_practical(
    db: SqliteAsyncSessionAdapter,
    slug: CourseSlug,
) -> tuple[Course, Module, Practical]:
    course = (
        await db.execute(select(Course).where(Course.slug == slug))
    ).scalar_one()
    assert isinstance(course, Course)
    module = (
        await db.execute(
            select(Module)
            .join(Practical, Practical.module_id == Module.id)
            .where(Module.course_id == course.id)
            .order_by(Module.order_index.asc())
        )
    ).scalars().first()
    assert isinstance(module, Module)
    practical = (
        await db.execute(select(Practical).where(Practical.module_id == module.id))
    ).scalar_one()
    assert isinstance(practical, Practical)
    return course, module, practical


def _make_grading_report_payload(
    *,
    format_type: PracticalFormat,
    auto_score: float,
    auto_max_score: float = 10.0,
) -> dict[str, object]:
    rule_type_by_format: dict[PracticalFormat, str] = {
        PracticalFormat.DOCX: "docx_font",
        PracticalFormat.XLSX: "xlsx_formula",
        PracticalFormat.ACCDB: "accdb_table_exists",
        PracticalFormat.HTML: "html_tag_exists",
    }
    passed = auto_score >= auto_max_score
    return {
        "format_type": format_type.value,
        "total_points": auto_score,
        "max_points": auto_max_score,
        "passed_count": 1 if passed else 0,
        "failed_count": 0 if passed else 1,
        "results": [
            {
                "rule_id": "rule_auto_1",
                "rule_type": rule_type_by_format[format_type],
                "target": "body",
                "expected": "Times New Roman",
                "actual": "Times New Roman" if passed else "Calibri",
                "passed": passed,
                "points_awarded": auto_score,
                "max_points": auto_max_score,
                "description": "Базовий критерій автоперевірки",
                "feedback": "Виконано" if passed else "Потребує доопрацювання",
            }
        ],
    }


async def test_review_queue_counts_bola_deduplication_and_reviewed_at(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє лічильники черги, BOLA-ізоляцію курсів, дедуплікацію та reviewed_at."""
    admin = await _get_user_by_email(db_session, "admin@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    student2 = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")

    # Створюємо другого викладача та перепризначаємо йому курс Excel для BOLA-перевірки.
    other_teacher = User(
        email="other.teacher@kpefk.lcloud.in.ua",
        password_hash=hash_password("Teacher123!"),
        full_name="Інший Викладач Петрович",
        role=UserRole.TEACHER,
    )
    db_session.add(other_teacher)
    await db_session.flush()

    word_course, _word_mod, word_practical = await _get_course_with_practical(
        db_session, CourseSlug.WORD
    )
    excel_course, _excel_mod, excel_practical = await _get_course_with_practical(
        db_session, CourseSlug.EXCEL
    )
    html_course, _html_mod, html_practical = await _get_course_with_practical(
        db_session, CourseSlug.HTML
    )
    excel_course.teacher_id = other_teacher.id

    # Налаштуємо max_score=12.0 при auto_max_score=10.0 для перевірки needs_manual_review.
    word_practical.max_score = Decimal("12.00")
    word_practical.needs_rules_review = False
    html_practical.max_score = Decimal("10.00")
    html_practical.needs_rules_review = False

    # Створимо архівну групу зі студентом та здачею, щоб перевірити include_archived.
    archived_group = AcademicGroup(
        code="АРХ-41",
        specialty="Комп'ютерні науки",
        course_year=4,
        is_archived=True,
        archived_at=datetime.now(UTC) - timedelta(days=10),
    )
    db_session.add(archived_group)
    await db_session.flush()

    archived_student = User(
        email="archived.student@kpefk.lcloud.in.ua",
        password_hash=hash_password("Student123!"),
        full_name="Випускник Архівний Олегович",
        role=UserRole.STUDENT,
        group_id=archived_group.id,
        list_number=1,
    )
    db_session.add(archived_student)
    await db_session.flush()

    now = datetime.now(UTC)

    # 1) student1 -> word_practical: 2 спроби (гірша 6.0 і краща 9.0, неперевірена, із запізненням).
    sub_worse = Submission(
        practical_id=word_practical.id,
        student_id=student1.id,
        variant_index=0,
        file_path=None,
        raw_code=None,
        auto_score=Decimal("6.00"),
        final_score=Decimal("6.00"),
        grading_report=_make_grading_report_payload(
            format_type=PracticalFormat.DOCX,
            auto_score=6.0,
            auto_max_score=10.0,
        ),
        is_plagiarism_flagged=False,
        is_late=False,
        reviewed_at=None,
        submitted_at=now - timedelta(hours=3),
    )
    sub_best = Submission(
        practical_id=word_practical.id,
        student_id=student1.id,
        variant_index=0,
        file_path=None,
        raw_code=None,
        auto_score=Decimal("9.00"),
        final_score=Decimal("9.00"),
        grading_report=_make_grading_report_payload(
            format_type=PracticalFormat.DOCX,
            auto_score=9.0,
            auto_max_score=10.0,
        ),
        is_plagiarism_flagged=False,
        is_late=True,
        reviewed_at=None,
        submitted_at=now - timedelta(hours=2),
    )

    # 2) student2 -> html_practical: плагіат, вже перевірена, auto_max_score == max_score (10.0).
    sub_plag = Submission(
        practical_id=html_practical.id,
        student_id=student2.id,
        variant_index=1,
        file_path=None,
        raw_code="<!DOCTYPE html><body><h1>Hello</h1></body>",
        auto_score=Decimal("8.00"),
        final_score=Decimal("8.00"),
        grading_report=_make_grading_report_payload(
            format_type=PracticalFormat.HTML,
            auto_score=8.0,
            auto_max_score=10.0,
        ),
        is_plagiarism_flagged=True,
        plagiarism_reason="Збіг SHA-256 хешу",
        is_late=False,
        reviewed_at=now - timedelta(hours=1),
        submitted_at=now - timedelta(hours=1),
    )

    # 3) student1 -> excel_practical (належить other_teacher — НЕ має бути видна teacher!).
    sub_foreign_course = Submission(
        practical_id=excel_practical.id,
        student_id=student1.id,
        variant_index=0,
        file_path=None,
        raw_code=None,
        auto_score=Decimal("7.00"),
        final_score=Decimal("7.00"),
        grading_report=_make_grading_report_payload(
            format_type=PracticalFormat.XLSX,
            auto_score=7.0,
            auto_max_score=10.0,
        ),
        is_plagiarism_flagged=True,
        plagiarism_reason="Чужий курс",
        is_late=True,
        reviewed_at=None,
        submitted_at=now - timedelta(minutes=30),
    )

    # 4) archived_student -> word_practical (в архівній групі).
    sub_archived = Submission(
        practical_id=word_practical.id,
        student_id=archived_student.id,
        variant_index=0,
        file_path=None,
        raw_code=None,
        auto_score=Decimal("10.00"),
        final_score=Decimal("10.00"),
        grading_report=_make_grading_report_payload(
            format_type=PracticalFormat.DOCX,
            auto_score=10.0,
            auto_max_score=10.0,
        ),
        reviewed_at=None,
        submitted_at=now - timedelta(days=15),
    )

    db_session.add_all(
        [sub_worse, sub_best, sub_plag, sub_foreign_course, sub_archived]
    )
    await db_session.commit()

    student_headers = make_auth_headers(student1.id, student1.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    admin_headers = make_auth_headers(admin.id, admin.role)

    # Студенту черга заборонена (403).
    forbidden_resp = await async_client.get(
        "/api/v1/submissions/review-queue",
        headers=student_headers,
    )
    assert forbidden_resp.status_code == 403

    # Викладач бачить ЛИШЕ власні курси (word + html), без excel (other_teacher) і без архіву.
    # Усього 2 дедупліковані активні здачі: sub_best (unreviewed/late/manual) та sub_plag.
    queue_resp = await async_client.get(
        "/api/v1/submissions/review-queue",
        headers=teacher_headers,
        params={"filter_mode": "unreviewed"},
    )
    assert queue_resp.status_code == 200
    payload = queue_resp.json()
    assert payload["counts"] == {
        "unreviewed": 1,
        "plagiarism": 1,
        "needs_manual_review": 1,
        "late": 1,
        "all": 2,
    }
    assert payload["total"] == 1
    assert len(payload["items"]) == 1
    first_item = payload["items"][0]
    assert first_item["submission_id"] == str(sub_best.id)
    assert first_item["course_id"] == str(word_course.id)
    assert first_item["final_score"] == 9.0
    assert first_item["auto_max_score"] == 10.0
    assert first_item["max_score"] == 12.0
    assert first_item["manual_bonus_max"] == 2.0
    assert first_item["is_late"] is True
    assert first_item["reviewed_at"] is None
    assert first_item["teacher_score_adjustment"] is None

    # BOLA: викладач не отримує здачі чужого курсу навіть при явному course_id чужого курсу.
    foreign_resp = await async_client.get(
        "/api/v1/submissions/review-queue",
        headers=teacher_headers,
        params={"filter_mode": "all", "course_id": str(excel_course.id)},
    )
    assert foreign_resp.status_code == 200
    assert foreign_resp.json()["total"] == 0
    assert foreign_resp.json()["items"] == []

    # Перевірка фільтра plagiarism та наявності HTML raw_code.
    plag_resp = await async_client.get(
        "/api/v1/submissions/review-queue",
        headers=teacher_headers,
        params={"filter_mode": "plagiarism"},
    )
    assert plag_resp.status_code == 200
    plag_data = plag_resp.json()
    assert plag_data["total"] == 1
    assert plag_data["items"][0]["submission_id"] == str(sub_plag.id)
    assert plag_data["items"][0]["course_id"] == str(html_course.id)
    assert "<h1>Hello</h1>" in (plag_data["items"][0]["raw_code"] or "")

    # При include_archived=true архівна здача потрапляє до черги.
    with_arch_resp = await async_client.get(
        "/api/v1/submissions/review-queue",
        headers=teacher_headers,
        params={"filter_mode": "all", "include_archived": "true"},
    )
    assert with_arch_resp.status_code == 200
    assert with_arch_resp.json()["counts"]["all"] == 3

    # Адмін бачить здачі всіх курсів (включно з чужим курсом Excel).
    admin_queue_resp = await async_client.get(
        "/api/v1/submissions/review-queue",
        headers=admin_headers,
        params={"filter_mode": "all"},
    )
    assert admin_queue_resp.status_code == 200
    admin_ids = {item["submission_id"] for item in admin_queue_resp.json()["items"]}
    assert str(sub_foreign_course.id) in admin_ids
    assert str(sub_best.id) in admin_ids

    # Після ручного оцінювання (навіть з teacher_score_adjustment=0) проставляється reviewed_at
    # і робота зникає з фільтра unreviewed.
    grade_resp = await async_client.patch(
        f"/api/v1/submissions/{sub_best.id}/grade",
        headers=teacher_headers,
        json={
            "teacher_score_adjustment": 0.0,
            "teacher_comment": "Автооцінку підтверджено",
            "lock_resubmission": True,
        },
    )
    assert grade_resp.status_code == 200
    assert grade_resp.json()["reviewed_at"] is not None

    after_unreviewed_resp = await async_client.get(
        "/api/v1/submissions/review-queue",
        headers=teacher_headers,
        params={"filter_mode": "unreviewed"},
    )
    assert after_unreviewed_resp.status_code == 200
    after_data = after_unreviewed_resp.json()
    assert after_data["counts"]["unreviewed"] == 0
    assert after_data["counts"]["needs_manual_review"] == 0
    assert after_data["items"] == []


async def test_audit_log_recording_retention_after_user_deletion_and_rbac(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє запис подій у audit_logs, збереження після видалення користувача та RBAC."""
    admin = await _get_user_by_email(db_session, "admin@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")

    admin_headers = make_auth_headers(admin.id, admin.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    student_headers = make_auth_headers(student.id, student.role)

    # RBAC: teacher та student отримують 403 на GET /admin/audit-logs.
    for headers in (teacher_headers, student_headers):
        resp = await async_client.get("/api/v1/admin/audit-logs", headers=headers)
        assert resp.status_code == 403

    # 1) Ручне оцінювання -> submission.manual_grade
    _word_course, _word_mod, word_practical = await _get_course_with_practical(
        db_session, CourseSlug.WORD
    )
    sub = Submission(
        practical_id=word_practical.id,
        student_id=student.id,
        variant_index=0,
        auto_score=Decimal("8.00"),
        final_score=Decimal("8.00"),
        grading_report=_make_grading_report_payload(
            format_type=PracticalFormat.DOCX,
            auto_score=8.0,
        ),
    )
    db_session.add(sub)
    await db_session.commit()

    grade_resp = await async_client.patch(
        f"/api/v1/submissions/{sub.id}/grade",
        headers=teacher_headers,
        json={
            "teacher_score_adjustment": 2.0,
            "teacher_comment": "Творче завдання виконано відмінно",
            "lock_resubmission": True,
        },
    )
    assert grade_resp.status_code == 200

    # 2) Оновлення правил -> practical.rules_update
    rules_resp = await async_client.put(
        f"/api/v1/practicals/{word_practical.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": [
                {
                    "id": "audit_rule_1",
                    "type": "docx_font",
                    "target": "body",
                    "expected": "name=Times New Roman,size=14",
                    "points": 10.0,
                    "description": "Шрифт основного тексту Times New Roman 14 pt",
                }
            ],
            "sync_max_score": False,
            "needs_rules_review": False,
        },
    )
    assert rules_resp.status_code == 200

    # 3) Створюємо тимчасового користувача, змінюємо роль, скидаємо пароль і видаляємо його.
    create_user_resp = await async_client.post(
        "/api/v1/admin/users",
        headers=admin_headers,
        json={
            "email": "temp.audit.user@kpefk.lcloud.in.ua",
            "full_name": "Тимчасовий Користувач Аудиту",
            "role": "student",
            "password": "TempPassword1!",
        },
    )
    assert create_user_resp.status_code == 201
    temp_user_id = create_user_resp.json()["id"]

    update_user_resp = await async_client.patch(
        f"/api/v1/admin/users/{temp_user_id}",
        headers=admin_headers,
        json={"role": "teacher"},
    )
    assert update_user_resp.status_code == 200

    reset_pwd_resp = await async_client.post(
        f"/api/v1/admin/users/{temp_user_id}/reset-password",
        headers=admin_headers,
        json={},
    )
    assert reset_pwd_resp.status_code == 200

    # Запишемо одну дію від імені цього тимчасового користувача, а потім видалимо його самого,
    # щоб перевірити ondelete="SET NULL" для actor_id та збереження запису аудиту.
    delete_user_resp = await async_client.delete(
        f"/api/v1/admin/users/{temp_user_id}",
        headers=admin_headers,
    )
    assert delete_user_resp.status_code == 204

    # Перевіряємо, що всі події зафіксовані в GET /api/v1/admin/audit-logs.
    all_logs_resp = await async_client.get(
        "/api/v1/admin/audit-logs",
        headers=admin_headers,
        params={"limit": 50, "offset": 0},
    )
    assert all_logs_resp.status_code == 200
    logs_payload = all_logs_resp.json()
    actions_present = {item["action"] for item in logs_payload["items"]}
    assert {
        "submission.manual_grade",
        "practical.rules_update",
        "user.update",
        "user.reset_password",
        "user.delete",
    }.issubset(actions_present)

    # Перевіряємо деталі події ручного оцінювання.
    manual_grade_resp = await async_client.get(
        "/api/v1/admin/audit-logs",
        headers=admin_headers,
        params={"action": "submission.manual_grade"},
    )
    assert manual_grade_resp.status_code == 200
    mg_items = manual_grade_resp.json()["items"]
    assert len(mg_items) == 1
    mg_details = mg_items[0]["details"]
    assert mg_details["old_final_score"] == 8.0
    assert mg_details["new_final_score"] == 10.0
    assert mg_details["adjustment"] == 2.0
    assert mg_details["lock_resubmission"] is True

    # Запис про видалення користувача зберігся після його фактичного видалення з БД.
    delete_log_resp = await async_client.get(
        "/api/v1/admin/audit-logs",
        headers=admin_headers,
        params={"action": "user.delete", "search": "Тимчасовий Користувач"},
    )
    assert delete_log_resp.status_code == 200
    del_items = delete_log_resp.json()["items"]
    assert len(del_items) == 1
    assert del_items[0]["entity_id"] == temp_user_id
    assert del_items[0]["details"]["email"] == "temp.audit.user@kpefk.lcloud.in.ua"

    # Перевіряємо збереження запису аудиту при видаленні самого актора (actor_id -> NULL).
    ephemeral_admin = User(
        email="ephemeral.admin@kpefk.lcloud.in.ua",
        password_hash=hash_password("Admin123!"),
        full_name="Тимчасовий Адмін",
        role=UserRole.ADMIN,
    )
    db_session.add(ephemeral_admin)
    await db_session.commit()

    eph_headers = make_auth_headers(ephemeral_admin.id, ephemeral_admin.role)
    # Тимчасовий адмін скидає пароль студенту -> створюється аудит-подія від його імені.
    eph_reset_resp = await async_client.post(
        f"/api/v1/admin/users/{student.id}/reset-password",
        headers=eph_headers,
        json={},
    )
    assert eph_reset_resp.status_code == 200

    # Головний адмін видаляє тимчасового адміна.
    del_eph_resp = await async_client.delete(
        f"/api/v1/admin/users/{ephemeral_admin.id}",
        headers=admin_headers,
    )
    assert del_eph_resp.status_code == 204

    # Аудит-запис, зроблений тимчасовим адміном, має зберегтися з actor_id=None та actor_email.
    actor_search_resp = await async_client.get(
        "/api/v1/admin/audit-logs",
        headers=admin_headers,
        params={"search": "ephemeral.admin@kpefk.lcloud.in.ua", "action": "user.reset_password"},
    )
    assert actor_search_resp.status_code == 200
    actor_items = actor_search_resp.json()["items"]
    assert len(actor_items) == 1
    assert actor_items[0]["actor_id"] is None
    assert actor_items[0]["actor_email"] == "ephemeral.admin@kpefk.lcloud.in.ua"
    assert actor_items[0]["actor_role"] == "admin"


async def test_academic_year_preview_export_archive_rollover_and_rbac(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє preview, ZIP-експорт, rollover навчального року (з очищенням файлів) та RBAC."""
    admin = await _get_user_by_email(db_session, "admin@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")

    admin_headers = make_auth_headers(admin.id, admin.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    student_headers = make_auth_headers(student.id, student.role)

    # RBAC: teacher та student отримують 403 на всі 3 ендпоінти навчального року.
    for headers in (teacher_headers, student_headers):
        assert (
            await async_client.get(
                "/api/v1/admin/academic-year/preview",
                headers=headers,
            )
        ).status_code == 403
        assert (
            await async_client.post(
                "/api/v1/admin/academic-year/export-archive",
                headers=headers,
                json={},
            )
        ).status_code == 403
        assert (
            await async_client.post(
                "/api/v1/admin/academic-year/rollover",
                headers=headers,
                json={
                    "confirm_phrase": "ЗАВЕРШИТИ НАВЧАЛЬНИЙ РІК",
                    "cleanup_graduating_files": True,
                },
            )
        ).status_code == 403

    # Створюємо групи 1, 2, 4 курсів (у сиді вже є група 3-го курсу КН-31) + вже архівну групу.
    g1 = AcademicGroup(code="КН-11", specialty="Комп'ютерні науки", course_year=1)
    g2 = AcademicGroup(code="КН-21", specialty="Комп'ютерні науки", course_year=2)
    g4 = AcademicGroup(code="КН-41", specialty="Комп'ютерні науки", course_year=4)
    g_old_arch = AcademicGroup(
        code="КН-00",
        specialty="Комп'ютерні науки",
        course_year=4,
        is_archived=True,
        archived_at=datetime.now(UTC) - timedelta(days=365),
    )
    db_session.add_all([g1, g2, g4, g_old_arch])
    await db_session.flush()

    word_course, _word_mod, word_practical = await _get_course_with_practical(
        db_session, CourseSlug.WORD
    )
    db_session.add(GroupCourseAssignment(group_id=g4.id, course_id=word_course.id))

    grad_student = User(
        email="grad41@kpefk.lcloud.in.ua",
        password_hash=hash_password("Student123!"),
        full_name="Випускник Четвертокурсник Іванович",
        role=UserRole.STUDENT,
        group_id=g4.id,
        list_number=1,
    )
    freshman_student = User(
        email="fresh11@kpefk.lcloud.in.ua",
        password_hash=hash_password("Student123!"),
        full_name="Першокурсник Активний Петрович",
        role=UserRole.STUDENT,
        group_id=g1.id,
        list_number=1,
    )
    db_session.add_all([grad_student, freshman_student])
    await db_session.flush()

    # Створюємо реальні .docx файли в UPLOADS_DIR для випускника (має видалитися)
    # і для першокурсника (має залишитися недоторканим).
    grad_dir = settings.UPLOADS_DIR / str(word_practical.id) / str(grad_student.id)
    grad_dir.mkdir(parents=True, exist_ok=True)
    grad_file_path = grad_dir / "grad_work.docx"
    build_sample_docx(grad_file_path)

    fresh_dir = settings.UPLOADS_DIR / str(word_practical.id) / str(freshman_student.id)
    fresh_dir.mkdir(parents=True, exist_ok=True)
    fresh_file_path = fresh_dir / "fresh_work.docx"
    build_sample_docx(fresh_file_path)

    grad_sub = Submission(
        practical_id=word_practical.id,
        student_id=grad_student.id,
        variant_index=0,
        file_path=grad_file_path.as_posix(),
        raw_code=None,
        file_hash="a" * 64,
        auto_score=Decimal("9.50"),
        final_score=Decimal("11.50"),
        grading_report=_make_grading_report_payload(
            format_type=PracticalFormat.DOCX,
            auto_score=9.5,
        ),
        teacher_comment="Відмінна випускна робота",
    )
    fresh_sub = Submission(
        practical_id=word_practical.id,
        student_id=freshman_student.id,
        variant_index=0,
        file_path=fresh_file_path.as_posix(),
        raw_code=None,
        file_hash="b" * 64,
        auto_score=Decimal("8.00"),
        final_score=Decimal("8.00"),
        grading_report=_make_grading_report_payload(
            format_type=PracticalFormat.DOCX,
            auto_score=8.0,
        ),
    )
    db_session.add_all([grad_sub, fresh_sub])
    await db_session.commit()

    assert grad_file_path.is_file()
    assert fresh_file_path.is_file()

    # 1) GET /admin/academic-year/preview
    preview_resp = await async_client.get(
        "/api/v1/admin/academic-year/preview",
        headers=admin_headers,
    )
    assert preview_resp.status_code == 200
    preview_data = preview_resp.json()
    assert preview_data["archived_groups_count"] == 1
    assert len(preview_data["graduating_groups"]) == 1
    grad_preview = preview_data["graduating_groups"][0]
    assert grad_preview["name"] == "КН-41"
    assert grad_preview["course_year"] == 4
    assert grad_preview["student_count"] == 1
    assert grad_preview["submissions_count"] == 1
    assert grad_preview["files_count"] == 1

    promoting_by_name = {
        item["name"]: item for item in preview_data["promoting_groups"]
    }
    assert promoting_by_name["КН-11"]["current_course_year"] == 1
    assert promoting_by_name["КН-11"]["next_course_year"] == 2
    assert promoting_by_name["КН-21"]["current_course_year"] == 2
    assert promoting_by_name["КН-21"]["next_course_year"] == 3
    assert promoting_by_name["КН-31"]["current_course_year"] == 3
    assert promoting_by_name["КН-31"]["next_course_year"] == 4

    # 2) POST /admin/academic-year/export-archive -> валідний ZIP з .xlsx та .pdf
    export_resp = await async_client.post(
        "/api/v1/admin/academic-year/export-archive",
        headers=admin_headers,
        json={},
    )
    assert export_resp.status_code == 200
    assert export_resp.headers["content-type"] == "application/zip"
    assert "academic_year_graduating_journals_" in export_resp.headers["content-disposition"]
    with zipfile.ZipFile(io.BytesIO(export_resp.content), mode="r") as zf:
        names = set(zf.namelist())
        assert any(name.endswith("_journal.xlsx") for name in names)
        assert any(name.endswith("_journal.pdf") for name in names)
        for member_name in names:
            assert len(zf.read(member_name)) > 100

    # 3) POST /admin/academic-year/rollover з невірною фразою -> 422
    bad_phrase_resp = await async_client.post(
        "/api/v1/admin/academic-year/rollover",
        headers=admin_headers,
        json={
            "confirm_phrase": "НЕВІРНА ФРАЗА",
            "cleanup_graduating_files": True,
        },
    )
    assert bad_phrase_resp.status_code == 422

    # 4) POST /admin/academic-year/rollover з коректною фразою -> 200
    rollover_resp = await async_client.post(
        "/api/v1/admin/academic-year/rollover",
        headers=admin_headers,
        json={
            "confirm_phrase": "ЗАВЕРШИТИ НАВЧАЛЬНИЙ РІК",
            "cleanup_graduating_files": True,
        },
    )
    assert rollover_resp.status_code == 200
    rollover_data = rollover_resp.json()
    assert rollover_data["archived_groups_count"] == 1
    assert rollover_data["archived_group_names"] == ["КН-41"]
    assert rollover_data["promoted_groups_count"] == 3
    assert set(rollover_data["promoted_group_names"]) == {"КН-11", "КН-21", "КН-31"}
    assert rollover_data["cleaned_files_count"] == 1

    # Перевіряємо стан БД і диска:
    # - 4-й курс архівовано; 1->2, 2->3, 3->4;
    # - файл випускника видалено з диска та file_path=None, але оцінка й хеш збережені;
    # - файл першокурсника залишився на диску.
    await db_session.refresh(g1)
    await db_session.refresh(g2)
    await db_session.refresh(g4)
    g3 = (
        await db_session.execute(
            select(AcademicGroup).where(AcademicGroup.code == "КН-31")
        )
    ).scalar_one()
    assert isinstance(g3, AcademicGroup)
    assert g4.is_archived is True
    assert g4.archived_at is not None
    assert g1.course_year == 2
    assert g2.course_year == 3
    assert g3.course_year == 4

    await db_session.refresh(grad_sub)
    await db_session.refresh(fresh_sub)
    assert grad_sub.file_path is None
    assert grad_sub.raw_code is None
    assert grad_sub.final_score == Decimal("11.50")
    assert grad_sub.auto_score == Decimal("9.50")
    assert grad_sub.file_hash == "a" * 64
    assert grad_sub.teacher_comment == "Відмінна випускна робота"
    assert not grad_file_path.exists()

    assert fresh_sub.file_path == fresh_file_path.as_posix()
    assert fresh_file_path.is_file()

    # Запис academic_year.rollover потрапив у audit_logs.
    audit_rollover_resp = await async_client.get(
        "/api/v1/admin/audit-logs",
        headers=admin_headers,
        params={"action": "academic_year.rollover"},
    )
    assert audit_rollover_resp.status_code == 200
    rollover_logs = audit_rollover_resp.json()["items"]
    assert len(rollover_logs) == 1
    assert rollover_logs[0]["details"]["archived_group_names"] == ["КН-41"]

    # GET /admin/groups?include_archived=false не повертає архівні групи.
    active_groups_resp = await async_client.get(
        "/api/v1/admin/groups",
        headers=admin_headers,
        params={"include_archived": "false"},
    )
    assert active_groups_resp.status_code == 200
    active_codes = {item["code"] for item in active_groups_resp.json()}
    assert "КН-41" not in active_codes
    assert "КН-00" not in active_codes
    assert {"КН-11", "КН-21", "КН-31"}.issubset(active_codes)


async def test_alembic_0009_revision_length_and_orm_metadata() -> None:
    """Перевіряє ревізію Alembic 0009 (<= 32 символи) та ORM-індекси нових таблиць/колонок."""
    migration_path = (
        Path(__file__).resolve().parents[1]
        / "alembic"
        / "versions"
        / "0009_audit_and_group_archive.py"
    )
    assert migration_path.is_file()
    spec = importlib.util.spec_from_file_location("migration_0009", migration_path)
    assert spec is not None and spec.loader is not None
    migration_module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(migration_module)

    assert migration_module.revision == "0009_audit_and_group_archive"
    assert len(migration_module.revision) <= 32
    assert migration_module.down_revision == "0008_group_courses_deadlines"

    group_indexes = {
        idx.name for idx in Base.metadata.tables[AcademicGroup.__tablename__].indexes
    }
    assert "ix_groups_is_archived" in group_indexes

    audit_indexes = {
        idx.name for idx in Base.metadata.tables[AuditLog.__tablename__].indexes
    }
    assert {
        "ix_audit_logs_actor_id",
        "ix_audit_logs_action",
        "ix_audit_logs_entity_type",
        "ix_audit_logs_created_at",
    }.issubset(audit_indexes)
    assert "reviewed_at" in Base.metadata.tables[Submission.__tablename__].columns
