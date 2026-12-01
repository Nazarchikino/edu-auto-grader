import importlib.util
import uuid
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from pathlib import Path

import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.database import Base
from app.core.security import hash_password
from app.models.course import (
    Course,
    CourseSlug,
    GroupCourseAssignment,
    GroupPracticalDeadline,
    Module,
    Practical,
)
from app.models.progress import QuizAttempt, Submission
from app.models.user import AcademicGroup, User, UserRole
from tests.conftest import (
    SqliteAsyncSessionAdapter,
    build_sample_docx,
    make_auth_headers,
)

pytestmark = pytest.mark.asyncio


async def _get_user_by_email(
    db_session: SqliteAsyncSessionAdapter,
    email: str,
) -> User:
    """Повертає користувача з тестової БД за його email."""
    result = await db_session.execute(select(User).where(User.email == email))
    user = result.scalar_one()
    assert isinstance(user, User)
    return user


async def _get_course_module_and_practical(
    db_session: SqliteAsyncSessionAdapter,
    slug: CourseSlug,
) -> tuple[Course, Module, Practical]:
    """Повертає курс, перший модуль із практичною та саму практичну роботу."""
    stmt = (
        select(Course)
        .options(
            selectinload(Course.modules).selectinload(Module.practical),
            selectinload(Course.modules).selectinload(Module.quiz_questions),
        )
        .where(Course.slug == slug)
    )
    result = await db_session.execute(stmt)
    course = result.scalar_one()
    assert isinstance(course, Course)
    ordered = sorted(course.modules, key=lambda item: item.order_index)
    for mod in ordered:
        if mod.practical is not None:
            return course, mod, mod.practical
    raise AssertionError(f"У курсі {slug.value} не знайдено практичної роботи.")


async def _grant_quiz_pass(
    db_session: SqliteAsyncSessionAdapter,
    *,
    student_id: uuid.UUID,
    module_id: uuid.UUID,
) -> None:
    """Додає успішну спробу тесту-допуску студента для модуля."""
    db_session.add(
        QuizAttempt(
            student_id=student_id,
            module_id=module_id,
            score_percent=Decimal("100.00"),
            passed=True,
        )
    )
    await db_session.commit()


async def test_group_course_assignments_and_student_access_control(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Перевіряє призначення курсів групам та 403 при доступі студента до непризначеного курсу."""
    admin = await _get_user_by_email(db_session, "admin@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    admin_headers = make_auth_headers(admin.id, admin.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)

    word_course, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    html_course, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )

    # Прикріплюємо шаблон до html_prac, щоб перевірити захист GET /practicals/{id}/template
    tpl_bytes = build_sample_docx(tmp_path / "tpl_guard.docx").read_bytes()
    tpl_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/template",
        headers=teacher_headers,
        files={
            "file": (
                "template.docx",
                tpl_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert tpl_resp.status_code == 200

    # 1. Засіяна група КН-31 має всі 4 призначені курси у GET /admin/groups
    admin_groups_resp = await async_client.get(
        "/api/v1/admin/groups",
        headers=admin_headers,
    )
    assert admin_groups_resp.status_code == 200
    kn31 = next(g for g in admin_groups_resp.json() if g["code"] == "КН-31")
    assert len(kn31["assigned_course_ids"]) == 4

    # 2. Створення нової групи ПЗ-11 із початковим призначенням лише курсу Word
    create_group_resp = await async_client.post(
        "/api/v1/admin/groups",
        headers=admin_headers,
        json={
            "code": "ПЗ-11",
            "specialty": "121 Інженерія програмного забезпечення",
            "course_year": 1,
            "course_ids": [str(word_course.id)],
        },
    )
    assert create_group_resp.status_code == 201
    new_group = create_group_resp.json()
    new_group_id = uuid.UUID(new_group["id"])
    assert new_group["assigned_course_ids"] == [str(word_course.id)]

    # 3. Створюємо студента в групі ПЗ-11 та студента без групи
    grouped_student = User(
        email="pz11.student@kpefk.lcloud.in.ua",
        password_hash=hash_password("Student123!"),
        full_name="Гончар Олена Петрівна",
        role=UserRole.STUDENT,
        group_id=new_group_id,
        list_number=1,
    )
    ungrouped_student = User(
        email="nogroup.student@kpefk.lcloud.in.ua",
        password_hash=hash_password("Student123!"),
        full_name="Безгруповий Студент",
        role=UserRole.STUDENT,
        group_id=None,
        list_number=None,
    )
    db_session.add_all([grouped_student, ungrouped_student])
    await db_session.commit()

    student_headers = make_auth_headers(grouped_student.id, grouped_student.role)
    ungrouped_headers = make_auth_headers(ungrouped_student.id, ungrouped_student.role)

    # Студент без групи отримує порожній список курсів
    nogroup_courses = await async_client.get("/api/v1/courses", headers=ungrouped_headers)
    assert nogroup_courses.status_code == 200
    assert nogroup_courses.json() == []

    # Студент ПЗ-11 бачить лише курс Word
    courses_resp = await async_client.get("/api/v1/courses", headers=student_headers)
    assert courses_resp.status_code == 200
    visible_courses = courses_resp.json()
    assert [c["id"] for c in visible_courses] == [str(word_course.id)]

    # Доступ до призначеного курсу Word дозволено
    word_mods_resp = await async_client.get(
        f"/api/v1/courses/{word_course.id}/modules",
        headers=student_headers,
    )
    assert word_mods_resp.status_code == 200
    assert len(word_mods_resp.json()) == len(word_course.modules)

    word_mod_resp = await async_client.get(
        f"/api/v1/modules/{word_mod.id}",
        headers=student_headers,
    )
    assert word_mod_resp.status_code == 200
    assert word_mod_resp.json()["practical"]["id"] == str(word_prac.id)

    # Доступ до непризначеного курсу HTML заблоковано (403) на всіх ендпоінтах
    forbidden_responses = [
        await async_client.get(
            f"/api/v1/courses/{html_course.id}",
            headers=student_headers,
        ),
        await async_client.get(
            f"/api/v1/courses/{html_course.id}/modules",
            headers=student_headers,
        ),
        await async_client.get(
            f"/api/v1/modules/{html_mod.id}",
            headers=student_headers,
        ),
        await async_client.post(
            f"/api/v1/modules/{html_mod.id}/quiz/submit",
            headers=student_headers,
            json={
                "answers": [
                    {
                        "question_id": str(html_mod.quiz_questions[0].id),
                        "selected_option_index": 0,
                    }
                ]
            },
        ),
        await async_client.get(
            f"/api/v1/practicals/{html_prac.id}",
            headers=student_headers,
        ),
        await async_client.post(
            f"/api/v1/practicals/{html_prac.id}/submit",
            headers=student_headers,
            json={"raw_code": "<!DOCTYPE html><body><h1>Hello</h1></body>"},
        ),
        await async_client.get(
            f"/api/v1/practicals/{html_prac.id}/template",
            headers=student_headers,
        ),
    ]
    for resp in forbidden_responses:
        assert resp.status_code == 403, f"Очікувався 403, отримано {resp.status_code}: {resp.text}"
        assert resp.json()["code"] == "COURSE_NOT_ASSIGNED_TO_GROUP"

    # 4. Неіснуючий course_id у PUT /admin/groups/{id}/courses -> 404
    missing_course_resp = await async_client.put(
        f"/api/v1/admin/groups/{new_group_id}/courses",
        headers=admin_headers,
        json={"course_ids": [str(uuid.uuid4())]},
    )
    assert missing_course_resp.status_code == 404
    assert missing_course_resp.json()["code"] == "COURSE_NOT_FOUND"

    # 5. Адмін додає курс HTML до групи ПЗ-11 -> студент миттєво отримує доступ
    assign_resp = await async_client.put(
        f"/api/v1/admin/groups/{new_group_id}/courses",
        headers=admin_headers,
        json={"course_ids": [str(word_course.id), str(html_course.id)]},
    )
    assert assign_resp.status_code == 200
    assert set(assign_resp.json()["assigned_course_ids"]) == {
        str(word_course.id),
        str(html_course.id),
    }

    updated_courses = await async_client.get("/api/v1/courses", headers=student_headers)
    assert updated_courses.status_code == 200
    assert {c["id"] for c in updated_courses.json()} == {
        str(word_course.id),
        str(html_course.id),
    }

    html_mods_ok = await async_client.get(
        f"/api/v1/courses/{html_course.id}/modules",
        headers=student_headers,
    )
    assert html_mods_ok.status_code == 200

    tpl_ok = await async_client.get(
        f"/api/v1/practicals/{html_prac.id}/template",
        headers=student_headers,
    )
    assert tpl_ok.status_code == 200


async def test_group_practical_deadlines_crud_rbac_and_validation(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє GET/PUT дедлайнів: RBAC, хронологічну валідацію (422) та очищення."""
    admin = await _get_user_by_email(db_session, "admin@kpefk.lcloud.in.ua")
    owner_teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")

    other_teacher = User(
        email="other.teacher.dl@kpefk.lcloud.in.ua",
        password_hash=hash_password("Teacher123!"),
        full_name="Інший Викладач",
        role=UserRole.TEACHER,
    )
    db_session.add(other_teacher)
    await db_session.commit()

    group = (
        await db_session.execute(select(AcademicGroup).where(AcademicGroup.code == "КН-31"))
    ).scalar_one()
    assert isinstance(group, AcademicGroup)

    html_course, _, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    _, _, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )

    admin_headers = make_auth_headers(admin.id, admin.role)
    owner_headers = make_auth_headers(owner_teacher.id, owner_teacher.role)
    other_headers = make_auth_headers(other_teacher.id, other_teacher.role)
    student_headers = make_auth_headers(student.id, student.role)

    url = f"/api/v1/courses/{html_course.id}/groups/{group.id}/deadlines"

    # Чужий викладач та студент отримують 403
    assert (await async_client.get(url, headers=other_headers)).status_code == 403
    other_put = await async_client.put(
        url,
        headers=other_headers,
        json={"deadlines": []},
    )
    assert other_put.status_code == 403
    assert (await async_client.get(url, headers=student_headers)).status_code == 403

    # Власник курсу отримує список практичних курсу, відсортований за module_order_index
    get_resp = await async_client.get(url, headers=owner_headers)
    assert get_resp.status_code == 200
    items = get_resp.json()
    assert len(items) >= 1
    assert [i["module_order_index"] for i in items] == sorted(
        i["module_order_index"] for i in items
    )

    # Невалідний порядок дат (hard_deadline < due_date) -> 422
    now = datetime.now(UTC)
    invalid_order_resp = await async_client.put(
        url,
        headers=owner_headers,
        json={
            "deadlines": [
                {
                    "practical_id": str(html_prac.id),
                    "available_from": (now - timedelta(days=1)).isoformat(),
                    "due_date": (now + timedelta(days=5)).isoformat(),
                    "hard_deadline": (now + timedelta(days=2)).isoformat(),
                    "max_attempts": 3,
                }
            ]
        },
    )
    assert invalid_order_resp.status_code == 422

    # Практична з іншого курсу -> 422 PRACTICAL_NOT_IN_COURSE
    wrong_course_resp = await async_client.put(
        url,
        headers=owner_headers,
        json={
            "deadlines": [
                {
                    "practical_id": str(word_prac.id),
                    "max_attempts": 2,
                }
            ]
        },
    )
    assert wrong_course_resp.status_code == 422
    assert wrong_course_resp.json()["code"] == "PRACTICAL_NOT_IN_COURSE"

    # Валідне збереження власником курсу -> 200
    avail = (now - timedelta(hours=2)).replace(microsecond=0)
    due = (now + timedelta(days=3)).replace(microsecond=0)
    hard = (now + timedelta(days=5)).replace(microsecond=0)
    save_resp = await async_client.put(
        url,
        headers=owner_headers,
        json={
            "deadlines": [
                {
                    "practical_id": str(html_prac.id),
                    "available_from": avail.isoformat(),
                    "due_date": due.isoformat(),
                    "hard_deadline": hard.isoformat(),
                    "max_attempts": 3,
                }
            ]
        },
    )
    assert save_resp.status_code == 200
    saved_item = next(
        item for item in save_resp.json() if item["practical_id"] == str(html_prac.id)
    )
    assert saved_item["max_attempts"] == 3
    assert saved_item["available_from"] is not None
    assert saved_item["due_date"] is not None
    assert saved_item["hard_deadline"] is not None

    # Адмін очищує всі 4 поля -> рядок видаляється з БД
    clear_resp = await async_client.put(
        url,
        headers=admin_headers,
        json={
            "deadlines": [
                {
                    "practical_id": str(html_prac.id),
                    "available_from": None,
                    "due_date": None,
                    "hard_deadline": None,
                    "max_attempts": None,
                }
            ]
        },
    )
    assert clear_resp.status_code == 200
    cleared_item = next(
        item for item in clear_resp.json() if item["practical_id"] == str(html_prac.id)
    )
    assert cleared_item["available_from"] is None
    assert cleared_item["due_date"] is None
    assert cleared_item["hard_deadline"] is None
    assert cleared_item["max_attempts"] is None

    db_row = (
        await db_session.execute(
            select(GroupPracticalDeadline).where(
                GroupPracticalDeadline.group_id == group.id,
                GroupPracticalDeadline.practical_id == html_prac.id,
            )
        )
    ).scalar_one_or_none()
    assert db_row is None


async def test_submission_deadline_lifecycle_windows_late_and_max_attempts(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє цикл дедлайнів: до відкриття, вчасно, прострочено, ліміт спроб і закриття."""
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    assert student.group_id is not None

    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    student_headers = make_auth_headers(student.id, student.role)

    html_course, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    await _grant_quiz_pass(db_session, student_id=student.id, module_id=html_mod.id)

    deadlines_url = (
        f"/api/v1/courses/{html_course.id}/groups/{student.group_id}/deadlines"
    )
    submit_url = f"/api/v1/practicals/{html_prac.id}/submit"
    now = datetime.now(UTC)

    # 1. До available_from -> 403 PRACTICAL_NOT_OPENED
    resp_set_future = await async_client.put(
        deadlines_url,
        headers=teacher_headers,
        json={
            "deadlines": [
                {
                    "practical_id": str(html_prac.id),
                    "available_from": (now + timedelta(hours=2)).isoformat(),
                    "due_date": (now + timedelta(days=2)).isoformat(),
                    "hard_deadline": (now + timedelta(days=4)).isoformat(),
                    "max_attempts": 2,
                }
            ]
        },
    )
    assert resp_set_future.status_code == 200

    mod_not_opened = await async_client.get(
        f"/api/v1/modules/{html_mod.id}",
        headers=student_headers,
    )
    assert mod_not_opened.status_code == 200
    assert mod_not_opened.json()["practical"]["deadline_info"]["status"] == "not_opened"
    assert mod_not_opened.json()["practical"]["deadline_info"]["can_submit"] is False

    early_submit = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Рання спроба</h1></body>"},
    )
    assert early_submit.status_code == 403
    assert early_submit.json()["code"] == "PRACTICAL_NOT_OPENED"

    # 2. Відкрито та до due_date -> 201 із is_late == False (спроба 1 із 2)
    resp_set_open = await async_client.put(
        deadlines_url,
        headers=teacher_headers,
        json={
            "deadlines": [
                {
                    "practical_id": str(html_prac.id),
                    "available_from": (now - timedelta(hours=2)).isoformat(),
                    "due_date": (now + timedelta(days=1)).isoformat(),
                    "hard_deadline": (now + timedelta(days=3)).isoformat(),
                    "max_attempts": 2,
                }
            ]
        },
    )
    assert resp_set_open.status_code == 200

    on_time_submit = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Вчасна чернетка</h1></body>"},
    )
    assert on_time_submit.status_code == 201
    assert on_time_submit.json()["is_late"] is False
    assert on_time_submit.json()["is_resubmission_locked"] is False

    # 3. Між due_date та hard_deadline -> 201 із is_late == True (спроба 2 із 2, сильніший бал)
    resp_set_late = await async_client.put(
        deadlines_url,
        headers=teacher_headers,
        json={
            "deadlines": [
                {
                    "practical_id": str(html_prac.id),
                    "available_from": (now - timedelta(days=2)).isoformat(),
                    "due_date": (now - timedelta(hours=1)).isoformat(),
                    "hard_deadline": (now + timedelta(days=1)).isoformat(),
                    "max_attempts": 2,
                }
            ]
        },
    )
    assert resp_set_late.status_code == 200

    prac_late_info = await async_client.get(
        f"/api/v1/practicals/{html_prac.id}",
        headers=student_headers,
    )
    assert prac_late_info.status_code == 200
    assert prac_late_info.json()["deadline_info"]["status"] == "late_allowed"
    assert prac_late_info.json()["deadline_info"]["can_submit"] is True
    assert prac_late_info.json()["deadline_info"]["attempts_used"] == 1

    strong_late_html = """<!DOCTYPE html>
    <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Прострочена повна робота</title>
      </head>
      <body>
        <h1>ІТ-відділення фахового коледжу</h1>
        <h2>Освітні програми</h2>
        <p>Ключова спеціальність — <strong>Інженерія програмного забезпечення</strong>.</p>
        <h2>Навчальні лабораторії</h2>
        <p>Акцент на <em>практичній підготовці</em> студентів.</p>
        <p>Заняття проходять у сучасних аудиторіях.</p>
        <blockquote>Якісна розмітка — основа вебдодатків.</blockquote>
      </body>
    </html>
    """
    late_submit = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": strong_late_html},
    )
    assert late_submit.status_code == 201
    assert late_submit.json()["is_late"] is True

    # Перевіряємо відображення is_late у журналі групи
    journal_resp = await async_client.get(
        f"/api/v1/analytics/groups/{student.group_id}/journal",
        headers=teacher_headers,
        params={"course_id": str(html_course.id)},
    )
    assert journal_resp.status_code == 200
    student_row = next(
        row for row in journal_resp.json()["rows"] if row["student_id"] == str(student.id)
    )
    prac_cell = next(
        cell for cell in student_row["cells"] if cell["practical_id"] == str(html_prac.id)
    )
    assert prac_cell["is_late"] is True

    # 4. Вичерпано ліміт max_attempts = 2 -> 3-тя спроба повертає 403
    mod_exhausted = await async_client.get(
        f"/api/v1/courses/{html_course.id}/modules",
        headers=student_headers,
    )
    assert mod_exhausted.status_code == 200
    mod_summary = next(m for m in mod_exhausted.json() if m["id"] == str(html_mod.id))
    assert mod_summary["deadline_info"]["status"] == "attempts_exhausted"
    assert mod_summary["deadline_info"]["can_submit"] is False
    assert mod_summary["deadline_info"]["attempts_used"] == 2
    assert mod_summary["deadline_info"]["max_attempts"] == 2

    third_submit = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Третя спроба</h1></body>"},
    )
    assert third_submit.status_code == 403
    assert third_submit.json()["code"] == "PRACTICAL_ATTEMPTS_EXHAUSTED"

    # 5. Після hard_deadline (навіть без ліміту спроб) -> 403 PRACTICAL_HARD_DEADLINE_PASSED
    resp_set_closed = await async_client.put(
        deadlines_url,
        headers=teacher_headers,
        json={
            "deadlines": [
                {
                    "practical_id": str(html_prac.id),
                    "available_from": (now - timedelta(days=5)).isoformat(),
                    "due_date": (now - timedelta(days=2)).isoformat(),
                    "hard_deadline": (now - timedelta(minutes=10)).isoformat(),
                    "max_attempts": None,
                }
            ]
        },
    )
    assert resp_set_closed.status_code == 200

    closed_submit = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Після закриття</h1></body>"},
    )
    assert closed_submit.status_code == 403
    assert closed_submit.json()["code"] == "PRACTICAL_HARD_DEADLINE_PASSED"


async def test_teacher_grade_lock_blocks_resubmission_and_unlock_restores_access(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє блокування перездачі після ручної оцінки та розблокування викладачем."""
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")
    assert student.group_id is not None

    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    student_headers = make_auth_headers(student.id, student.role)

    html_course, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    await _grant_quiz_pass(db_session, student_id=student.id, module_id=html_mod.id)

    submit_url = f"/api/v1/practicals/{html_prac.id}/submit"

    # 1. Студент здає роботу №1
    sub1_resp = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Спроба 1</h1></body>"},
    )
    assert sub1_resp.status_code == 201
    sub1_id = sub1_resp.json()["id"]
    assert sub1_resp.json()["is_resubmission_locked"] is False

    # 2. Викладач затверджує оцінку (lock_resubmission=True за замовчуванням)
    lock_resp = await async_client.patch(
        f"/api/v1/submissions/{sub1_id}/grade",
        headers=teacher_headers,
        json={
            "final_score": 11.5,
            "teacher_comment": "Чудова робота, оцінку затверджено.",
        },
    )
    assert lock_resp.status_code == 200
    assert lock_resp.json()["is_resubmission_locked"] is True

    # Журнал групи показує is_resubmission_locked == True
    journal_locked = await async_client.get(
        f"/api/v1/analytics/groups/{student.group_id}/journal",
        headers=teacher_headers,
        params={"course_id": str(html_course.id)},
    )
    assert journal_locked.status_code == 200
    row_locked = next(
        row for row in journal_locked.json()["rows"] if row["student_id"] == str(student.id)
    )
    cell_locked = next(
        cell for cell in row_locked["cells"] if cell["practical_id"] == str(html_prac.id)
    )
    assert cell_locked["is_resubmission_locked"] is True

    # У студента deadline_info.status == "locked_by_teacher" і повторна здача дає 403
    prac_locked = await async_client.get(
        f"/api/v1/practicals/{html_prac.id}",
        headers=student_headers,
    )
    assert prac_locked.status_code == 200
    dl_locked = prac_locked.json()["deadline_info"]
    assert dl_locked["status"] == "locked_by_teacher"
    assert dl_locked["can_submit"] is False
    assert dl_locked["is_resubmission_locked"] is True

    blocked_resubmit = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Заблокована спроба</h1></body>"},
    )
    assert blocked_resubmit.status_code == 403
    assert blocked_resubmit.json()["code"] == "RESUBMISSION_LOCKED_BY_TEACHER"

    # 3. Викладач знімає блокування (lock_resubmission=False) -> студент знову може здавати
    unlock_resp = await async_client.patch(
        f"/api/v1/submissions/{sub1_id}/grade",
        headers=teacher_headers,
        json={
            "final_score": 7.0,
            "teacher_comment": "Повернуто на доопрацювання.",
            "lock_resubmission": False,
        },
    )
    assert unlock_resp.status_code == 200
    assert unlock_resp.json()["is_resubmission_locked"] is False

    sub2_resp = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Доопрацьована спроба 2</h1></body>"},
    )
    assert sub2_resp.status_code == 201
    sub2_id = sub2_resp.json()["id"]

    # 4. Перевіряємо скидання блокування з усіх попередніх здач:
    # блокуємо sub1 напряму, а потім розблоковуємо через sub2 -> sub1 теж стає False
    sub1_orm = (
        await db_session.execute(
            select(Submission).where(Submission.id == uuid.UUID(sub1_id))
        )
    ).scalar_one()
    assert isinstance(sub1_orm, Submission)
    sub1_orm.is_resubmission_locked = True
    await db_session.commit()

    unlock_via_sub2 = await async_client.patch(
        f"/api/v1/submissions/{sub2_id}/grade",
        headers=teacher_headers,
        json={
            "final_score": 8.0,
            "teacher_comment": "Дозволяю ще одну спробу.",
            "lock_resubmission": False,
        },
    )
    assert unlock_via_sub2.status_code == 200

    sub3_resp = await async_client.post(
        submit_url,
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Спроба 3 після розблокування</h1></body>"},
    )
    assert sub3_resp.status_code == 201


async def test_alembic_0008_revision_and_orm_constraints() -> None:
    """Перевіряє ревізію 0008 (<= 32 символи) та ORM-обмеження нових таблиць."""
    migration_path = (
        Path(__file__).resolve().parents[1]
        / "alembic"
        / "versions"
        / "0008_group_courses_deadlines.py"
    )
    assert migration_path.is_file()
    spec = importlib.util.spec_from_file_location("migration_0008", migration_path)
    assert spec is not None and spec.loader is not None
    migration_module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(migration_module)

    assert migration_module.revision == "0008_group_courses_deadlines"
    assert len(migration_module.revision) <= 32
    assert migration_module.down_revision == "0007_quiz_multi_and_sample"

    gca_constraints = {
        c.name for c in Base.metadata.tables[GroupCourseAssignment.__tablename__].constraints
    }
    assert "uq_group_course_assignment" in gca_constraints

    gpd_constraints = {
        c.name for c in Base.metadata.tables[GroupPracticalDeadline.__tablename__].constraints
    }
    assert "uq_group_practical_deadline" in gpd_constraints
    assert "ck_gpd_max_attempts_pos" in gpd_constraints
