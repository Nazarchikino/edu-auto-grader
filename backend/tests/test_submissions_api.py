import io
import uuid
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any
from urllib.parse import quote

import openpyxl  # type: ignore[import-untyped]
import pytest
from fastapi import HTTPException
from httpx import AsyncClient
from openpyxl.worksheet.worksheet import Worksheet  # type: ignore[import-untyped]
from pydantic import ValidationError
from sqlalchemy import select
from starlette.datastructures import UploadFile as StarletteUploadFile

from app.core.config import Settings, settings
from app.core.security import hash_password
from app.core.upload_utils import read_upload_file_limited
from app.models.course import Course, CourseSlug, Module, Practical
from app.models.progress import QuizAttempt, Submission
from app.models.user import AcademicGroup, User, UserRole
from app.schemas.submission import MAX_HTML_CODE_LENGTH, HtmlSubmissionRequest
from app.services.retention_service import cleanup_expired_submissions
from tests.conftest import (
    SqliteAsyncSessionAdapter,
    build_sample_accdb,
    build_sample_docx,
    make_auth_headers,
    rewrite_openxml_core_metadata,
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
    """Завантажує курс, його перший модуль із практичною та саму практичну роботу."""
    course_res = await db_session.execute(select(Course).where(Course.slug == slug))
    course = course_res.scalar_one()
    assert isinstance(course, Course)

    row_res = await db_session.execute(
        select(Module, Practical)
        .join(Practical, Practical.module_id == Module.id)
        .where(Module.course_id == course.id)
        .order_by(Module.order_index.asc())
        .limit(1)
    )
    module, practical = row_res.one()
    assert isinstance(module, Module)
    assert isinstance(practical, Practical)

    return course, module, practical


async def _grant_quiz_pass(
    db_session: SqliteAsyncSessionAdapter,
    *,
    student_id: uuid.UUID,
    module_id: uuid.UUID,
    score_percent: float = 100.0,
) -> None:
    """Фіксує успішне проходження тесту-допуску для студента у тестовій БД."""
    attempt = QuizAttempt(
        student_id=student_id,
        module_id=module_id,
        score_percent=score_percent,
        passed=True,
    )
    db_session.add(attempt)
    await db_session.commit()


async def test_health_check_and_jwt_login_flow(
    async_client: AsyncClient,
) -> None:
    """Перевіряє health-check, JWT-автентифікацію (/auth/login) та профіль (/auth/me)."""
    health_resp = await async_client.get("/health")
    assert health_resp.status_code == 200
    assert health_resp.json()["status"] == "ok"

    login_resp = await async_client.post(
        "/api/v1/auth/login",
        json={
            "email": "student1@kpefk.lcloud.in.ua",
            "password": "Student123!",
        },
    )
    assert login_resp.status_code == 200
    tokens = login_resp.json()
    assert "access_token" in tokens
    assert "refresh_token" in tokens

    me_resp = await async_client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {tokens['access_token']}"},
    )
    assert me_resp.status_code == 200
    me_data = me_resp.json()
    assert me_data["email"] == "student1@kpefk.lcloud.in.ua"
    assert me_data["role"] == "student"
    assert me_data["list_number"] == 1
    assert me_data["group_code"] == "КН-31"


async def test_submission_blocked_without_passed_quiz_and_unlocked_after_70_percent(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє блокування здачі роботи без тесту-допуску (>= 70%) та розрахунок варіанта."""
    student2 = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")
    headers = make_auth_headers(student2.id, student2.role)
    _course, module, practical = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )

    # 1. До складання тесту доступ до практичної та здачі заблоковано (403 QUIZ_NOT_PASSED)
    get_locked_resp = await async_client.get(
        f"/api/v1/practicals/{practical.id}",
        headers=headers,
    )
    assert get_locked_resp.status_code == 403
    assert get_locked_resp.json()["code"] == "QUIZ_NOT_PASSED"

    submit_locked_resp = await async_client.post(
        f"/api/v1/practicals/{practical.id}/submit",
        headers=headers,
        json={"raw_code": "<!DOCTYPE html><header><h1>Тест</h1></header><main></main>"},
    )
    assert submit_locked_resp.status_code == 403
    assert submit_locked_resp.json()["code"] == "QUIZ_NOT_PASSED"

    # 2. Невдала спроба тесту (1 правильна з 6 = 16.67% < 70%) не відкриває практичну роботу
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    questions_resp = await async_client.get(
        f"/api/v1/modules/{module.id}/quiz/questions",
        headers=teacher_headers,
    )
    assert questions_resp.status_code == 200
    questions = questions_resp.json()
    assert len(questions) == 6

    failed_answers = [
        {
            "question_id": q["id"],
            "selected_option_index": (
                q["correct_option_index"]
                if idx == 0
                else (q["correct_option_index"] + 1) % len(q["options"])
            ),
        }
        for idx, q in enumerate(questions)
    ]
    fail_quiz_resp = await async_client.post(
        f"/api/v1/modules/{module.id}/quiz/submit",
        headers=headers,
        json={"answers": failed_answers},
    )
    assert fail_quiz_resp.status_code == 200
    fail_quiz_data = fail_quiz_resp.json()
    assert fail_quiz_data["passed"] is False
    assert fail_quiz_data["score_percent"] == pytest.approx(16.67, abs=0.01)
    assert fail_quiz_data["practical_unlocked"] is False
    assert fail_quiz_data["retry_after_seconds"] == settings.QUIZ_RETRY_COOLDOWN_SECONDS

    still_locked_resp = await async_client.post(
        f"/api/v1/practicals/{practical.id}/submit",
        headers=headers,
        json={"raw_code": "<!DOCTYPE html><header><h1>Тест</h1></header><main></main>"},
    )
    assert still_locked_resp.status_code == 403
    assert still_locked_resp.json()["code"] == "QUIZ_NOT_PASSED"

    # Зсуваємо час невдалої спроби в минуле за межі cooldown перед повторною здачею
    failed_attempt_res = await db_session.execute(
        select(QuizAttempt).where(QuizAttempt.id == uuid.UUID(fail_quiz_data["id"]))
    )
    failed_attempt = failed_attempt_res.scalar_one()
    assert isinstance(failed_attempt, QuizAttempt)
    failed_attempt.attempted_at = datetime.now(UTC) - timedelta(
        seconds=settings.QUIZ_RETRY_COOLDOWN_SECONDS + 5
    )
    await db_session.commit()

    # 3. Успішна спроба тесту (5 правильних з 6 = 83.33% >= 70%) розблоковує практичну роботу
    passed_answers = [
        {
            "question_id": q["id"],
            "selected_option_index": (
                q["correct_option_index"]
                if idx < 5
                else (q["correct_option_index"] + 1) % len(q["options"])
            ),
        }
        for idx, q in enumerate(questions)
    ]
    pass_quiz_resp = await async_client.post(
        f"/api/v1/modules/{module.id}/quiz/submit",
        headers=headers,
        json={"answers": passed_answers},
    )
    assert pass_quiz_resp.status_code == 200
    pass_quiz_data = pass_quiz_resp.json()
    assert pass_quiz_data["passed"] is True
    assert pass_quiz_data["score_percent"] == pytest.approx(83.33, abs=0.01)
    assert pass_quiz_data["practical_unlocked"] is True

    # 4. Перевірка індивідуального варіанта для student2 (list_number=2 -> variant_index=1)
    unlocked_practical_resp = await async_client.get(
        f"/api/v1/practicals/{practical.id}",
        headers=headers,
    )
    assert unlocked_practical_resp.status_code == 200
    practical_data = unlocked_practical_resp.json()
    assert practical_data["variant_index"] == 1
    assert practical_data["variant_number"] == 2


async def test_submit_all_four_practical_formats_via_api(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Інтеграційна перевірка здачі робіт усіх 4 форматів (.docx, .xlsx, .accdb, html)."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    headers = make_auth_headers(student1.id, student1.role)

    # 1. Здача Microsoft Word (.docx) — Модуль 1 із word.json
    _, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=word_mod.id)
    docx_file = build_sample_docx(
        tmp_path / "work1.docx",
        left_mm=20.0,
        right_mm=20.0,
        top_mm=20.0,
        bottom_mm=20.0,
    )

    word_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=headers,
        files={
            "file": (
                "work1.docx",
                docx_file.read_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert word_resp.status_code == 201
    word_sub = word_resp.json()
    assert word_sub["auto_score"] == 10.0
    assert word_sub["final_score"] == 10.0
    assert word_sub["is_plagiarism_flagged"] is False
    assert word_sub["grading_report"]["passed_count"] == 4

    # 2. Здача Microsoft Excel (.xlsx) — Модуль 1 із excel.json
    _, excel_mod, excel_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.EXCEL,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=excel_mod.id)
    xlsx_file = tmp_path / "work2.xlsx"
    wb = openpyxl.Workbook()
    ws_exams = wb.active
    assert isinstance(ws_exams, Worksheet)
    ws_exams.title = "Іспити"
    ws_exams["A1"] = "Прізвище"
    ws_exams["B1"] = "Алгебра"
    ws_budget = wb.create_sheet("Бюджет")
    ws_budget["J3"] = "=SUM(B3:H3)"
    wb.save(str(xlsx_file))
    wb.close()
    rewrite_openxml_core_metadata(
        xlsx_file,
        creator="Student One",
        last_modified_by="Student One",
        created="2026-11-18T11:00:00Z",
        modified="2026-11-18T11:30:00Z",
        revision="1",
    )

    excel_resp = await async_client.post(
        f"/api/v1/practicals/{excel_prac.id}/submit",
        headers=headers,
        files={
            "file": (
                "work2.xlsx",
                xlsx_file.read_bytes(),
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
        },
    )
    assert excel_resp.status_code == 201
    excel_sub = excel_resp.json()
    assert excel_sub["auto_score"] == 10.0
    assert excel_sub["final_score"] == 10.0
    assert excel_sub["is_plagiarism_flagged"] is False
    assert excel_sub["grading_report"]["passed_count"] == 3

    # 3. Здача Microsoft Access (.accdb) — Модуль 3 із access.json (таблиця 'Друзі')
    _, access_mod, access_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.ACCESS,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=access_mod.id)
    accdb_file = build_sample_accdb(
        tmp_path / "work3.accdb",
        tables={
            "Друзі": [
                ("№ п/п", "AUTONUMBER"),
                ("Прізвище", "SHORT TEXT"),
                ("Ім'я", "SHORT TEXT"),
                ("По батькові", "SHORT TEXT"),
                ("Адреса", "SHORT TEXT"),
                ("Індекс", "LONG"),
                ("Телефон", "SHORT TEXT"),
                ("Захоплення", "SHORT TEXT"),
                ("Ел. пошта", "HYPERLINK"),
                ("Дата народження", "DATE/TIME"),
                ("Сімейний стан", "YES/NO"),
            ]
        },
    )

    access_resp = await async_client.post(
        f"/api/v1/practicals/{access_prac.id}/submit",
        headers=headers,
        files={
            "file": (
                "work3.accdb",
                accdb_file.read_bytes(),
                "application/octet-stream",
            )
        },
    )
    assert access_resp.status_code == 201
    access_sub = access_resp.json()
    assert access_sub["auto_score"] == 10.0
    assert access_sub["final_score"] == 10.0
    assert access_sub["is_plagiarism_flagged"] is False
    assert access_sub["grading_report"]["passed_count"] == 17

    # 4. Здача HTML5 (JSON із пісочниці) — Модуль 1 із html.json
    _, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=html_mod.id)
    valid_html = """<!DOCTYPE html>
    <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Візитівка студента КН-31</title>
      </head>
      <body>
        <h1>Профіль студента</h1>
        <h2>Навчання</h2>
        <p>Вивчаю <strong>вебтехнології</strong> та основи HTML5.</p>
        <h2>Інтереси</h2>
        <p>Цікавлюся <em>семантичною версткою</em> та доступністю.</p>
        <p>Регулярно виконую практичні роботи коледжу.</p>
        <blockquote>Якісна розмітка — основа сучасного вебу.</blockquote>
      </body>
    </html>
    """

    html_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=headers,
        json={"raw_code": valid_html},
    )
    assert html_resp.status_code == 201
    html_sub = html_resp.json()
    assert html_sub["auto_score"] == 10.0
    assert html_sub["final_score"] == 10.0
    assert html_sub["is_plagiarism_flagged"] is False
    assert html_sub["grading_report"]["passed_count"] == 9

    # 5. Перевірка заліковки студента (/submissions/me)
    my_subs_resp = await async_client.get("/api/v1/submissions/me", headers=headers)
    assert my_subs_resp.status_code == 200
    assert len(my_subs_resp.json()) == 4


async def test_antiplagiarism_flags_sha256_and_core_xml_matches_across_students(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Перевіряє маркування is_plagiarism_flagged=True при збігу SHA-256 або core.xml."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    student2 = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")
    student3 = await _get_user_by_email(db_session, "student3@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")

    _, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    for st in (student1, student2, student3):
        await _grant_quiz_pass(db_session, student_id=st.id, module_id=word_mod.id)

    # 1. Студент 1 здає оригінальний документ .docx
    original_docx = build_sample_docx(
        tmp_path / "student1.docx",
        creator="Бондаренко Ірина Василівна",
        created_iso="2026-11-18T07:45:00Z",
        modified_iso="2026-11-18T08:30:00Z",
    )
    sub1_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=make_auth_headers(student1.id, student1.role),
        files={
            "file": (
                "student1.docx",
                original_docx.read_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert sub1_resp.status_code == 201
    sub1_data = sub1_resp.json()
    assert sub1_data["is_plagiarism_flagged"] is False
    assert sub1_data["plagiarism_reason"] is None

    # 2. Повторна здача тим самим студентом 1 НЕ маркується як плагіат
    resub1_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=make_auth_headers(student1.id, student1.role),
        files={
            "file": (
                "student1_resubmit.docx",
                original_docx.read_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert resub1_resp.status_code == 201
    assert resub1_resp.json()["is_plagiarism_flagged"] is False

    # 3. Студент 2 завантажує той самий файл (збіг SHA-256)
    sub2_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=make_auth_headers(student2.id, student2.role),
        files={
            "file": (
                "student2_copy.docx",
                original_docx.read_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert sub2_resp.status_code == 201
    sub2_data = sub2_resp.json()
    assert sub2_data["is_plagiarism_flagged"] is True
    assert sub2_data["plagiarism_reason"] is not None
    assert "SHA-256" in sub2_data["plagiarism_reason"]

    # 4. Студент 3 змінює таблицю у файлі студента 1 (інший SHA-256), але зберігає
    # оригінальні creator та created у docProps/core.xml (як робить MS Word при редагуванні копії)
    modified_content_docx = build_sample_docx(
        tmp_path / "student3_meta_clone.docx",
        table_rows=6,
        table_cols=4,
        creator="Бондаренко Ірина Василівна",
        created_iso="2026-11-18T07:45:00Z",
        modified_iso="2026-11-18T16:15:00Z",
    )
    rewrite_openxml_core_metadata(
        modified_content_docx,
        creator="Бондаренко Ірина Василівна",
        last_modified_by="Шевченко Максим",
        created="2026-11-18T07:45:00Z",
        modified="2026-11-18T16:15:00Z",
        revision="2",
    )
    sub3_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=make_auth_headers(student3.id, student3.role),
        files={
            "file": (
                "student3_meta_clone.docx",
                modified_content_docx.read_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert sub3_resp.status_code == 201
    sub3_data = sub3_resp.json()
    assert sub3_data["file_hash"] != sub1_data["file_hash"]
    assert sub3_data["is_plagiarism_flagged"] is True
    assert sub3_data["plagiarism_reason"] is not None
    assert "docProps/core.xml" in sub3_data["plagiarism_reason"]

    # 5. Викладач отримує відфільтрований список робіт із підозрою на плагіат
    flagged_list_resp = await async_client.get(
        "/api/v1/submissions?plagiarism_only=true",
        headers=make_auth_headers(teacher.id, teacher.role),
    )
    assert flagged_list_resp.status_code == 200
    flagged_items = flagged_list_resp.json()
    assert len(flagged_items) == 2
    assert all(item["is_plagiarism_flagged"] is True for item in flagged_items)


async def test_teacher_update_rules_manual_grade_and_group_export(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє оновлення правил, ручне оцінювання та експорт відомостей (.xlsx/.pdf)."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student_headers = make_auth_headers(student1.id, student1.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)

    _, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=html_mod.id)

    # 1. Студент не має права змінювати правила автоперевірки (403 FORBIDDEN)
    new_rules_payload = {
        "grading_rules": [
            {
                "id": "custom_html_1",
                "type": "html_tag_exists",
                "target": "header > h1",
                "expected": "true",
                "points": 5.0,
                "description": "Наявний заголовок у шапці",
            },
            {
                "id": "custom_html_2",
                "type": "html_tag_exists",
                "target": "main",
                "expected": "true",
                "points": 5.0,
                "description": "Наявний блок main",
            },
        ]
    }
    forbidden_rules_resp = await async_client.put(
        f"/api/v1/practicals/{html_prac.id}/rules",
        headers=student_headers,
        json=new_rules_payload,
    )
    assert forbidden_rules_resp.status_code == 403

    # 2. Викладач оновлює правила автоперевірки
    update_rules_resp = await async_client.put(
        f"/api/v1/practicals/{html_prac.id}/rules",
        headers=teacher_headers,
        json=new_rules_payload,
    )
    assert update_rules_resp.status_code == 200
    updated_prac = update_rules_resp.json()
    assert updated_prac["max_score"] == 10.0
    assert len(updated_prac["grading_rules"]) == 2

    # 3. Студент здає HTML-код, який виконує лише перше правило (5.0 з 10.0 балів)
    sub_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=student_headers,
        json={"raw_code": "<!DOCTYPE html><header><h1>Робота</h1></header>"},
    )
    assert sub_resp.status_code == 201
    sub_data = sub_resp.json()
    assert sub_data["auto_score"] == 5.0
    assert sub_data["final_score"] == 5.0

    # 4. Викладач вручну коригує оцінку та залишає коментар (PATCH /submissions/{id}/grade)
    grade_resp = await async_client.patch(
        f"/api/v1/submissions/{sub_data['id']}/grade",
        headers=teacher_headers,
        json={
            "final_score": 8.5,
            "teacher_comment": "Зараховано додаткові бали після захисту роботи.",
        },
    )
    assert grade_resp.status_code == 200
    graded_data = grade_resp.json()
    assert graded_data["auto_score"] == 5.0
    assert graded_data["final_score"] == 8.5
    assert (
        graded_data["teacher_comment"]
        == "Зараховано додаткові бали після захисту роботи."
    )

    # 5. Перевірка журналу групи та експорту у форматах .xlsx і .pdf
    group_res = await db_session.execute(
        select(AcademicGroup).where(AcademicGroup.code == "КН-31")
    )
    group = group_res.scalar_one()
    assert isinstance(group, AcademicGroup)

    journal_resp = await async_client.get(
        f"/api/v1/analytics/groups/{group.id}/journal",
        headers=teacher_headers,
    )
    assert journal_resp.status_code == 200
    journal_data = journal_resp.json()
    assert journal_data["group_code"] == "КН-31"
    assert len(journal_data["rows"]) == 3
    assert len(journal_data["error_stats"]) >= 1

    xlsx_export_resp = await async_client.get(
        f"/api/v1/analytics/groups/{group.id}/export?format=xlsx",
        headers=teacher_headers,
    )
    assert xlsx_export_resp.status_code == 200
    assert (
        xlsx_export_resp.headers["content-type"]
        == "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
    assert xlsx_export_resp.content.startswith(b"PK")

    pdf_export_resp = await async_client.get(
        f"/api/v1/analytics/groups/{group.id}/export?format=pdf",
        headers=teacher_headers,
    )
    assert pdf_export_resp.status_code == 200
    assert pdf_export_resp.headers["content-type"] == "application/pdf"
    assert pdf_export_resp.content.startswith(b"%PDF-")


async def test_download_submissions_by_course_teacher_and_admin_with_headers_and_content(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Перевіряє завантаження .docx/.xlsx/.html викладачем курсу та адміном (200 OK)."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    admin = await _get_user_by_email(db_session, "admin@kpefk.lcloud.in.ua")

    student_headers = make_auth_headers(student1.id, student1.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    admin_headers = make_auth_headers(admin.id, admin.role)

    # 1. Здача Word (.docx)
    _, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=word_mod.id)
    docx_bytes = build_sample_docx(
        tmp_path / "download_test.docx",
        left_mm=20.0,
        right_mm=20.0,
        top_mm=20.0,
        bottom_mm=20.0,
    ).read_bytes()

    word_submit = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=student_headers,
        files={
            "file": (
                "download_test.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert word_submit.status_code == 201
    word_sub = word_submit.json()
    assert word_sub["is_file_available"] is True
    assert word_sub["file_expires_at"] is not None
    submitted_dt = datetime.fromisoformat(word_sub["submitted_at"])
    expires_dt = datetime.fromisoformat(word_sub["file_expires_at"])
    assert expires_dt - submitted_dt == timedelta(
        days=settings.SUBMISSION_FILE_RETENTION_DAYS
    )

    # 2. Здача Excel (.xlsx)
    _, excel_mod, excel_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.EXCEL,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=excel_mod.id)
    xlsx_path = tmp_path / "download_test.xlsx"
    wb = openpyxl.Workbook()
    ws = wb.active
    assert isinstance(ws, Worksheet)
    ws.title = "Іспити"
    ws["A1"] = "Прізвище"
    ws_budget = wb.create_sheet("Бюджет")
    ws_budget["J3"] = "=SUM(B3:H3)"
    wb.save(str(xlsx_path))
    wb.close()
    xlsx_bytes = xlsx_path.read_bytes()

    excel_submit = await async_client.post(
        f"/api/v1/practicals/{excel_prac.id}/submit",
        headers=student_headers,
        files={
            "file": (
                "download_test.xlsx",
                xlsx_bytes,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
        },
    )
    assert excel_submit.status_code == 201
    excel_sub = excel_submit.json()
    assert excel_sub["is_file_available"] is True
    assert excel_sub["file_expires_at"] is not None

    # 3. Здача HTML5 (raw_code)
    _, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=html_mod.id)
    raw_html = "<!DOCTYPE html><html lang='uk'><body><h1>Звіт студента</h1></body></html>"
    html_submit = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=student_headers,
        json={"raw_code": raw_html},
    )
    assert html_submit.status_code == 201
    html_sub = html_submit.json()
    assert html_sub["is_file_available"] is True
    assert html_sub["file_expires_at"] is not None

    # 4. Викладач курсу завантажує .docx, .xlsx та .html
    for sub_id, expected_bytes, expected_mime, expected_utf8_name, expected_ascii_name in (
        (
            word_sub["id"],
            docx_bytes,
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "КН-31_Бондаренко_word_v1.docx",
            "KN-31_Bondarenko_word_v1.docx",
        ),
        (
            excel_sub["id"],
            xlsx_bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "КН-31_Бондаренко_excel_v1.xlsx",
            "KN-31_Bondarenko_excel_v1.xlsx",
        ),
        (
            html_sub["id"],
            raw_html.encode("utf-8"),
            "text/html; charset=utf-8",
            "КН-31_Бондаренко_html_v1.html",
            "KN-31_Bondarenko_html_v1.html",
        ),
    ):
        teacher_dl = await async_client.get(
            f"/api/v1/submissions/{sub_id}/download",
            headers=teacher_headers,
        )
        assert teacher_dl.status_code == 200
        assert teacher_dl.headers["content-type"] == expected_mime
        disposition = teacher_dl.headers["content-disposition"]
        assert f'filename="{expected_ascii_name}"' in disposition
        assert f"filename*=UTF-8''{quote(expected_utf8_name, safe='')}" in disposition
        assert teacher_dl.content == expected_bytes

        # Адміністратор має доступ до завантаження будь-якого курсу
        admin_dl = await async_client.get(
            f"/api/v1/submissions/{sub_id}/download",
            headers=admin_headers,
        )
        assert admin_dl.status_code == 200
        assert admin_dl.content == expected_bytes

    # 5. Безпечний fallback імені файлу, якщо у студента не вказана академічна група
    student1.group_id = None
    await db_session.commit()
    no_group_dl = await async_client.get(
        f"/api/v1/submissions/{word_sub['id']}/download",
        headers=teacher_headers,
    )
    assert no_group_dl.status_code == 200
    assert 'filename="no_group_Bondarenko_word_v1.docx"' in no_group_dl.headers[
        "content-disposition"
    ]


async def test_download_submission_forbidden_for_other_teacher_and_students(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Перевіряє заборону завантаження (403) чужому викладачу та студентам."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    student2 = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")

    other_teacher = User(
        email="other.teacher@kpefk.lcloud.in.ua",
        password_hash=hash_password("Teacher123!"),
        full_name="Інший Викладач Петрович",
        role=UserRole.TEACHER,
    )
    db_session.add(other_teacher)
    await db_session.commit()

    _, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=word_mod.id)
    docx_bytes = build_sample_docx(tmp_path / "rbac_test.docx").read_bytes()

    submit_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=make_auth_headers(student1.id, student1.role),
        files={
            "file": (
                "rbac_test.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert submit_resp.status_code == 201
    submission_id = submit_resp.json()["id"]

    # Чужий викладач (не власник курсу) -> 403 FORBIDDEN_SUBMISSION_DOWNLOAD
    other_teacher_resp = await async_client.get(
        f"/api/v1/submissions/{submission_id}/download",
        headers=make_auth_headers(other_teacher.id, other_teacher.role),
    )
    assert other_teacher_resp.status_code == 403
    assert other_teacher_resp.json()["code"] == "FORBIDDEN_SUBMISSION_DOWNLOAD"

    # Студент-автор та інший студент -> 403 FORBIDDEN
    for student in (student1, student2):
        student_resp = await async_client.get(
            f"/api/v1/submissions/{submission_id}/download",
            headers=make_auth_headers(student.id, student.role),
        )
        assert student_resp.status_code == 403
        assert student_resp.json()["code"] == "FORBIDDEN"


async def test_retention_cleanup_purges_expired_files_keeps_grades_and_ignores_fresh(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Перевіряє 90-денне автоочищення, збереження оцінок/звітів/хешів і недоторканість свіжих."""
    with pytest.raises(ValidationError):
        Settings(SUBMISSION_FILE_RETENTION_DAYS=0)

    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    student2 = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")

    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    st1_headers = make_auth_headers(student1.id, student1.role)
    st2_headers = make_auth_headers(student2.id, student2.role)

    _, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    _, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    for st in (student1, student2):
        await _grant_quiz_pass(db_session, student_id=st.id, module_id=word_mod.id)
        await _grant_quiz_pass(db_session, student_id=st.id, module_id=html_mod.id)

    # 1. Створюємо здачі, які стануть простроченими (91 день) — .docx та .html
    expired_docx_bytes = build_sample_docx(
        tmp_path / "expired.docx",
        creator="Expired Author",
        created_iso="2026-08-01T10:00:00Z",
    ).read_bytes()
    exp_docx_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=st1_headers,
        files={
            "file": (
                "expired.docx",
                expired_docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert exp_docx_resp.status_code == 201
    exp_docx_data = exp_docx_resp.json()
    exp_docx_id = uuid.UUID(exp_docx_data["id"])
    exp_docx_disk_path = Path(exp_docx_data["file_path"])
    assert exp_docx_disk_path.is_file()

    # Викладач додає ручну оцінку та коментар, щоб переконатися у їх збереженні
    grade_patch = await async_client.patch(
        f"/api/v1/submissions/{exp_docx_id}/grade",
        headers=teacher_headers,
        json={"final_score": 9.5, "teacher_comment": "Оцінка має зберегтися після 90 днів"},
    )
    assert grade_patch.status_code == 200
    expected_docx_hash = exp_docx_data["file_hash"]
    expected_docx_report = exp_docx_data["grading_report"]

    exp_html_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=st1_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Стара HTML-робота</h1></body>"},
    )
    assert exp_html_resp.status_code == 201
    exp_html_data = exp_html_resp.json()
    exp_html_id = uuid.UUID(exp_html_data["id"])
    expected_html_hash = exp_html_data["file_hash"]

    # 2. Створюємо свіжі здачі (10 днів тому) — .docx та .html
    fresh_docx_bytes = build_sample_docx(
        tmp_path / "fresh.docx",
        creator="Fresh Author",
        created_iso="2026-11-10T10:00:00Z",
    ).read_bytes()
    fresh_docx_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=st2_headers,
        files={
            "file": (
                "fresh.docx",
                fresh_docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert fresh_docx_resp.status_code == 201
    fresh_docx_data = fresh_docx_resp.json()
    fresh_docx_id = uuid.UUID(fresh_docx_data["id"])
    fresh_docx_disk_path = Path(fresh_docx_data["file_path"])
    assert fresh_docx_disk_path.is_file()

    fresh_html_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=st2_headers,
        json={"raw_code": "<!DOCTYPE html><body><h1>Свіжа HTML-робота</h1></body>"},
    )
    assert fresh_html_resp.status_code == 201
    fresh_html_id = uuid.UUID(fresh_html_resp.json()["id"])

    # Зміщуємо submitted_at: 91 день тому для прострочених, 10 днів тому для свіжих
    now_utc = datetime.now(UTC)
    expired_time = now_utc - timedelta(days=91)
    fresh_time = now_utc - timedelta(days=10)

    for sub_id, target_dt in (
        (exp_docx_id, expired_time),
        (exp_html_id, expired_time),
        (fresh_docx_id, fresh_time),
        (fresh_html_id, fresh_time),
    ):
        sub_obj = (
            await db_session.execute(select(Submission).where(Submission.id == sub_id))
        ).scalar_one()
        assert isinstance(sub_obj, Submission)
        sub_obj.submitted_at = target_dt
    await db_session.commit()

    # justified Any: SqliteAsyncSessionAdapter duck-typing for AsyncSession in tests
    typed_session: Any = db_session

    # 3. Перевіряємо dry_run: нічого не видаляє і не змінює БД
    dry_summary = await cleanup_expired_submissions(
        typed_session,
        retention_days=90,
        upload_dir=settings.UPLOADS_DIR,
        dry_run=True,
        now=now_utc,
    )
    assert dry_summary.dry_run is True
    assert dry_summary.inspected_submissions == 2
    assert dry_summary.cleaned_submissions == 2
    assert dry_summary.deleted_files == 1
    assert dry_summary.cleared_raw_code == 1
    assert exp_docx_disk_path.is_file()

    # 4. Реальний запуск автоочищення (90 днів)
    summary = await cleanup_expired_submissions(
        typed_session,
        retention_days=90,
        upload_dir=settings.UPLOADS_DIR,
        dry_run=False,
        now=now_utc,
    )
    assert summary.dry_run is False
    assert summary.inspected_submissions == 2
    assert summary.cleaned_submissions == 2
    assert summary.deleted_files == 1
    assert summary.missing_files == 0
    assert summary.cleared_raw_code == 1
    assert summary.skipped_unsafe_paths == 0

    # 5. Прострочені здачі: файл і raw_code очищено, але запис, оцінки, звіт і хеш збережені
    assert not exp_docx_disk_path.exists()

    exp_docx_detail = await async_client.get(
        f"/api/v1/submissions/{exp_docx_id}",
        headers=teacher_headers,
    )
    assert exp_docx_detail.status_code == 200
    exp_docx_after = exp_docx_detail.json()
    assert exp_docx_after["file_path"] is None
    assert exp_docx_after["raw_code"] is None
    assert exp_docx_after["is_file_available"] is False
    assert exp_docx_after["file_expires_at"] is None
    assert exp_docx_after["final_score"] == 9.5
    assert exp_docx_after["teacher_comment"] == "Оцінка має зберегтися після 90 днів"
    assert exp_docx_after["file_hash"] == expected_docx_hash
    assert exp_docx_after["grading_report"] == expected_docx_report

    exp_html_detail = await async_client.get(
        f"/api/v1/submissions/{exp_html_id}",
        headers=teacher_headers,
    )
    assert exp_html_detail.status_code == 200
    exp_html_after = exp_html_detail.json()
    assert exp_html_after["raw_code"] is None
    assert exp_html_after["is_file_available"] is False
    assert exp_html_after["file_expires_at"] is None
    assert exp_html_after["file_hash"] == expected_html_hash

    # Завантаження очищених робіт повертає 404 зі зрозумілим українським повідомленням
    for purged_id in (exp_docx_id, exp_html_id):
        purged_dl = await async_client.get(
            f"/api/v1/submissions/{purged_id}/download",
            headers=teacher_headers,
        )
        assert purged_dl.status_code == 404
        assert purged_dl.json()["code"] == "SUBMISSION_FILE_NOT_FOUND"
        assert "видалено за терміном зберігання" in purged_dl.json()["detail"]

    # 6. Свіжі здачі (< 90 днів) залишилися повністю недоторканими
    assert fresh_docx_disk_path.is_file()
    for fresh_id in (fresh_docx_id, fresh_html_id):
        fresh_detail = await async_client.get(
            f"/api/v1/submissions/{fresh_id}",
            headers=teacher_headers,
        )
        assert fresh_detail.status_code == 200
        assert fresh_detail.json()["is_file_available"] is True
        assert fresh_detail.json()["file_expires_at"] is not None

        fresh_dl = await async_client.get(
            f"/api/v1/submissions/{fresh_id}/download",
            headers=teacher_headers,
        )
        assert fresh_dl.status_code == 200


async def test_submission_download_and_retention_block_path_traversal(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Перевіряє захист від Path Traversal при завантаженні та автоочищенні файлів."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")

    _, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=word_mod.id)
    docx_bytes = build_sample_docx(tmp_path / "legit.docx").read_bytes()

    submit_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=make_auth_headers(student1.id, student1.role),
        files={
            "file": (
                "legit.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert submit_resp.status_code == 201
    sub_id = uuid.UUID(submit_resp.json()["id"])

    # Створюємо файл поза UPLOADS_DIR і підміняємо file_path на шлях поза межами
    outside_secret = tmp_path / "secret_outside_uploads.docx"
    outside_secret.write_bytes(b"sensitive-data")

    sub_row = (
        await db_session.execute(select(Submission).where(Submission.id == sub_id))
    ).scalar_one()
    assert isinstance(sub_row, Submission)
    sub_row.file_path = str(outside_secret)
    sub_row.submitted_at = datetime.now(UTC) - timedelta(days=95)
    await db_session.commit()

    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    detail_resp = await async_client.get(
        f"/api/v1/submissions/{sub_id}",
        headers=teacher_headers,
    )
    assert detail_resp.status_code == 200
    assert detail_resp.json()["is_file_available"] is False
    assert detail_resp.json()["file_expires_at"] is None

    dl_resp = await async_client.get(
        f"/api/v1/submissions/{sub_id}/download",
        headers=teacher_headers,
    )
    assert dl_resp.status_code == 404
    assert dl_resp.json()["code"] == "SUBMISSION_FILE_NOT_FOUND"

    # Автоочищення обнуляє небезпечний file_path у БД, але НЕ видаляє сторонній файл
    typed_session: Any = db_session
    cleanup_summary = await cleanup_expired_submissions(
        typed_session,
        retention_days=90,
        upload_dir=settings.UPLOADS_DIR,
    )
    assert cleanup_summary.skipped_unsafe_paths == 1
    assert outside_secret.is_file()


async def test_lifespan_starts_and_cancels_retention_background_task(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Перевіряє коректний старт і зупинку фонової задачі автоочищення у lifespan."""
    import asyncio

    from app import main as main_module

    started_event = asyncio.Event()
    cancelled_flag = False

    async def _fake_periodic_cleanup() -> None:
        nonlocal cancelled_flag
        started_event.set()
        try:
            await asyncio.sleep(60)
        except asyncio.CancelledError:
            cancelled_flag = True
            raise

    monkeypatch.setattr(settings, "ENABLE_RETENTION_CLEANUP_TASK", True)
    monkeypatch.setattr(
        main_module,
        "run_periodic_retention_cleanup",
        _fake_periodic_cleanup,
    )

    async with main_module.lifespan(main_module.app):
        await asyncio.wait_for(started_event.wait(), timeout=2.0)

    assert cancelled_flag is True


async def test_read_upload_file_limited_stops_reading_chunks_early() -> None:
    """Перевіряє, що read_upload_file_limited читає чанками та зупиняється при перевищенні."""

    class _CountingUploadFile(StarletteUploadFile):
        def __init__(self, payload: bytes) -> None:
            super().__init__(file=io.BytesIO(payload), filename="large.docx")
            self.read_calls = 0

        async def read(self, size: int = -1) -> bytes:
            self.read_calls += 1
            return await super().read(size)

    payload = b"x" * (512 * 1024)
    upload = _CountingUploadFile(payload)
    try:
        with pytest.raises(HTTPException) as exc_info:
            await read_upload_file_limited(
                upload,
                max_bytes=128 * 1024,
                chunk_size=65_536,
            )
    finally:
        await upload.close()

    assert exc_info.value.status_code == 413
    assert "МБ" in str(exc_info.value.detail)
    # 2 чанки по 64 КБ = 128 КБ (у межах ліміту), 3-й чанк перевищує ліміт -> раннє відсікання
    assert upload.read_calls == 3


async def test_submit_practical_returns_413_when_file_exceeds_size_limit(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Перевіряє HTTP 413 при перевищенні ліміту розміру для Office та Access практичних."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    headers = make_auth_headers(student1.id, student1.role)

    _, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    _, access_mod, access_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.ACCESS,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=word_mod.id)
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=access_mod.id)

    monkeypatch.setattr(settings, "MAX_OFFICE_UPLOAD_BYTES", 1024)
    monkeypatch.setattr(settings, "MAX_ACCDB_UPLOAD_BYTES", 2048)

    oversized_docx = b"A" * 2048
    word_resp = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=headers,
        files={
            "file": (
                "too_big.docx",
                oversized_docx,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert word_resp.status_code == 413
    assert "МБ" in word_resp.json()["detail"]

    # .accdb використовує окремий ліміт MAX_ACCDB_UPLOAD_BYTES (2048 > 1024)
    oversized_accdb = b"B" * 3072
    accdb_too_big_resp = await async_client.post(
        f"/api/v1/practicals/{access_prac.id}/submit",
        headers=headers,
        files={
            "file": (
                "too_big.accdb",
                oversized_accdb,
                "application/octet-stream",
            )
        },
    )
    assert accdb_too_big_resp.status_code == 413
    assert "МБ" in accdb_too_big_resp.json()["detail"]

    # Валідний .accdb розміром > MAX_OFFICE_UPLOAD_BYTES, але <= MAX_ACCDB_UPLOAD_BYTES приймається
    sample_accdb = build_sample_accdb(tmp_path / "valid_limit.accdb").read_bytes()
    monkeypatch.setattr(settings, "MAX_OFFICE_UPLOAD_BYTES", 1024)
    monkeypatch.setattr(settings, "MAX_ACCDB_UPLOAD_BYTES", len(sample_accdb) + 512)
    accdb_ok_resp = await async_client.post(
        f"/api/v1/practicals/{access_prac.id}/submit",
        headers=headers,
        files={
            "file": (
                "valid_limit.accdb",
                sample_accdb,
                "application/octet-stream",
            )
        },
    )
    assert accdb_ok_resp.status_code == 201


async def test_submit_html_returns_422_when_raw_code_exceeds_max_length(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє HTTP 422 при відправці HTML-коду довжиною понад 250 000 символів."""
    oversized_html = "a" * (MAX_HTML_CODE_LENGTH + 1)

    with pytest.raises(ValidationError):
        HtmlSubmissionRequest(raw_code=oversized_html)

    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    headers = make_auth_headers(student1.id, student1.role)
    _, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=html_mod.id)

    json_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=headers,
        json={"raw_code": oversized_html},
    )
    assert json_resp.status_code == 422
    assert json_resp.json()["code"] == "RAW_CODE_TOO_LONG"

    form_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=headers,
        data={"raw_code": oversized_html},
    )
    assert form_resp.status_code == 422
    assert form_resp.json()["code"] == "RAW_CODE_TOO_LONG"


async def test_best_score_unified_across_student_progress_and_group_journal_export(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє єдиний вибір найкращої спроби (BEST) у прогресі студента, журналі та експорті."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student_headers = make_auth_headers(student1.id, student1.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)

    html_course, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=html_mod.id)

    # 1. Сильна здача на 10.0 балів + ручне коригування викладачем до 8.5 із коментарем
    strong_html = """<!DOCTYPE html>
    <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Візитівка ІТ-відділення</title>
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
    high_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=student_headers,
        json={"raw_code": strong_html},
    )
    assert high_resp.status_code == 201
    high_sub = high_resp.json()
    assert high_sub["auto_score"] == 10.0
    assert high_sub["final_score"] == 10.0
    high_sub_id = high_sub["id"]

    adjust_resp = await async_client.patch(
        f"/api/v1/submissions/{high_sub_id}/grade",
        headers=teacher_headers,
        json={
            "final_score": 8.5,
            "teacher_comment": "Зараховано основну версію після захисту.",
            "lock_resubmission": False,
        },
    )
    assert adjust_resp.status_code == 200
    assert adjust_resp.json()["final_score"] == 8.5

    # 2. Пізніша слабка чернетка на 2.5 бали (html[lang]=1.0 + body h1=1.5)
    weak_draft_html = (
        '<!DOCTYPE html><html lang="uk"><body><h1>Чернетка студента</h1></body></html>'
    )
    weak_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=student_headers,
        json={"raw_code": weak_draft_html},
    )
    assert weak_resp.status_code == 201
    weak_sub = weak_resp.json()
    assert weak_sub["final_score"] == 2.5
    weak_sub_id = weak_sub["id"]

    # Фіксуємо чіткий хронологічний порядок submitted_at (слабка здача новіша за сильну)
    base_time = datetime(2026, 11, 20, 10, 0, tzinfo=UTC)
    high_row = (
        await db_session.execute(
            select(Submission).where(Submission.id == uuid.UUID(high_sub_id))
        )
    ).scalar_one()
    weak_row = (
        await db_session.execute(
            select(Submission).where(Submission.id == uuid.UUID(weak_sub_id))
        )
    ).scalar_one()
    assert isinstance(high_row, Submission)
    assert isinstance(weak_row, Submission)
    high_row.submitted_at = base_time
    weak_row.submitted_at = base_time + timedelta(minutes=5)
    await db_session.commit()

    # 3. Прогрес студента у курсі та деталях модуля показує 8.5
    course_resp = await async_client.get(
        f"/api/v1/courses/{html_course.id}",
        headers=student_headers,
    )
    assert course_resp.status_code == 200
    course_modules = course_resp.json()["modules"]
    target_module_summary = next(
        mod for mod in course_modules if mod["id"] == str(html_mod.id)
    )
    assert target_module_summary["practical_score"] == 8.5

    module_resp = await async_client.get(
        f"/api/v1/modules/{html_mod.id}",
        headers=student_headers,
    )
    assert module_resp.status_code == 200
    assert module_resp.json()["practical"]["best_score"] == 8.5

    # 4. Журнал групи та експорт .xlsx/.pdf показують ту саму найкращу здачу (8.5, high_sub_id)
    group_res = await db_session.execute(
        select(AcademicGroup).where(AcademicGroup.code == "КН-31")
    )
    group = group_res.scalar_one()
    assert isinstance(group, AcademicGroup)

    journal_resp = await async_client.get(
        f"/api/v1/analytics/groups/{group.id}/journal?course_id={html_course.id}",
        headers=teacher_headers,
    )
    assert journal_resp.status_code == 200
    journal_data = journal_resp.json()
    student1_row = next(
        row for row in journal_data["rows"] if row["student_id"] == str(student1.id)
    )
    assert student1_row["total_score"] == 8.5
    target_cell = next(
        cell
        for cell in student1_row["cells"]
        if cell["practical_id"] == str(html_prac.id)
    )
    assert target_cell["submission_id"] == high_sub_id
    assert target_cell["final_score"] == 8.5
    assert target_cell["auto_score"] == 10.0

    # Деталі обраної у журналі здачі містять коментар викладача саме цієї найкращої здачі
    inspected_sub_resp = await async_client.get(
        f"/api/v1/submissions/{target_cell['submission_id']}",
        headers=teacher_headers,
    )
    assert inspected_sub_resp.status_code == 200
    assert (
        inspected_sub_resp.json()["teacher_comment"]
        == "Зараховано основну версію після захисту."
    )

    # Статистика помилок враховує дедупліковані найкращі спроби (0 помилок замість чернетки)
    assert len(journal_data["error_stats"]) == 9
    assert all(stat["total_attempts"] == 1 for stat in journal_data["error_stats"])
    assert all(stat["failure_count"] == 0 for stat in journal_data["error_stats"])

    # Перевірка згенерованої відомості .xlsx: у клітинці та сумі студента стоїть 8.5
    xlsx_resp = await async_client.get(
        f"/api/v1/analytics/groups/{group.id}/export?format=xlsx&course_id={html_course.id}",
        headers=teacher_headers,
    )
    assert xlsx_resp.status_code == 200
    workbook = openpyxl.load_workbook(io.BytesIO(xlsx_resp.content))
    sheet = workbook.active
    assert isinstance(sheet, Worksheet)
    exported_student_row_idx = next(
        row_idx
        for row_idx in range(5, sheet.max_row + 1)
        if sheet.cell(row=row_idx, column=2).value == student1.full_name
    )
    assert sheet.cell(row=exported_student_row_idx, column=3).value == 8.5
    assert sheet.cell(row=exported_student_row_idx, column=sheet.max_column - 1).value == 8.5
    workbook.close()

    pdf_resp = await async_client.get(
        f"/api/v1/analytics/groups/{group.id}/export?format=pdf&course_id={html_course.id}",
        headers=teacher_headers,
    )
    assert pdf_resp.status_code == 200
    assert pdf_resp.content.startswith(b"%PDF-")

    # 5. Tie-break: при рівному final_score (8.5 == 8.5) перемагає новіша за submitted_at здача
    tie_html = """<!DOCTYPE html>
    <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Візитівка ІТ-відділення v2</title>
      </head>
      <body>
        <h1>ІТ-відділення фахового коледжу</h1>
        <h2>Єдиний підрозділ</h2>
        <p><strong>Інженерія програмного забезпечення</strong>.</p>
        <p><em>Практична підготовка</em> студентів.</p>
        <p>Додатковий абзац для перевірки.</p>
        <blockquote>Новіша версія на 8.5 балів.</blockquote>
      </body>
    </html>
    """
    tie_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=student_headers,
        json={"raw_code": tie_html},
    )
    assert tie_resp.status_code == 201
    tie_sub = tie_resp.json()
    assert tie_sub["final_score"] == 8.5
    tie_sub_id = tie_sub["id"]

    tie_row = (
        await db_session.execute(
            select(Submission).where(Submission.id == uuid.UUID(tie_sub_id))
        )
    ).scalar_one()
    assert isinstance(tie_row, Submission)
    tie_row.submitted_at = base_time + timedelta(minutes=10)
    await db_session.commit()

    journal_tie_resp = await async_client.get(
        f"/api/v1/analytics/groups/{group.id}/journal?course_id={html_course.id}",
        headers=teacher_headers,
    )
    assert journal_tie_resp.status_code == 200
    student1_tie_row = next(
        row
        for row in journal_tie_resp.json()["rows"]
        if row["student_id"] == str(student1.id)
    )
    tie_cell = next(
        cell
        for cell in student1_tie_row["cells"]
        if cell["practical_id"] == str(html_prac.id)
    )
    assert tie_cell["final_score"] == 8.5
    assert tie_cell["submission_id"] == tie_sub_id


async def test_submit_html_starter_template_and_empty_body_returns_422(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє відхилення (422) стартового шаблону HtmlSandbox та HTML із порожнім <body>."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    headers = make_auth_headers(student1.id, student1.role)
    _, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=html_mod.id)

    expected_detail = (
        "Тіло HTML-документа (<body>) порожнє. Додайте власну розмітку перед здачею."
    )
    starter_template = """<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Практична робота</title>
</head>
<body>
  <!-- Виконайте завдання тут -->
</body>
</html>"""

    invalid_payloads = (
        starter_template,
        (
            "<!DOCTYPE html><html lang='uk'><head><title>Test</title></head>"
            "<body>   \n\t  </body></html>"
        ),
        "<!DOCTYPE html><html><body><!-- <h1>Закоментований тег</h1> -->   </body></html>",
        (
            "<!DOCTYPE html><html lang='uk'><head><meta charset='UTF-8'>"
            "<title>Only Head</title></head></html>"
        ),
    )

    for raw_code in invalid_payloads:
        resp = await async_client.post(
            f"/api/v1/practicals/{html_prac.id}/submit",
            headers=headers,
            json={"raw_code": raw_code},
        )
        assert resp.status_code == 422
        body = resp.json()
        assert body["code"] == "EMPTY_HTML_BODY"
        assert body["detail"] == expected_detail

    # Завантаження порожнього стартового шаблону як .html-файлу також повертає 422
    file_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=headers,
        files={
            "file": (
                "starter.html",
                starter_template.encode("utf-8"),
                "text/html",
            )
        },
    )
    assert file_resp.status_code == 422
    assert file_resp.json()["code"] == "EMPTY_HTML_BODY"
    assert file_resp.json()["detail"] == expected_detail

    # У журналі та БД не створено жодної сміттєвої здачі
    my_subs_resp = await async_client.get("/api/v1/submissions/me", headers=headers)
    assert my_subs_resp.status_code == 200
    assert my_subs_resp.json() == []


async def test_check_files_exist_batch_handles_existing_missing_and_path_traversal(
    tmp_path: Path,
) -> None:
    """Перевіряє пакетну перевірку файлів: існуючі, відсутні та Path Traversal -> False."""
    from starlette.concurrency import run_in_threadpool

    from app.services.submission_service import _check_files_exist_batch

    uploads_dir = tmp_path / "uploads"
    uploads_dir.mkdir()

    existing_abs_file = uploads_dir / "prac-1" / "student-1" / "sub-1.docx"
    existing_abs_file.parent.mkdir(parents=True)
    existing_abs_file.write_bytes(b"valid-docx-payload")

    existing_rel_file = uploads_dir / "prac-1" / "student-2" / "sub-2.xlsx"
    existing_rel_file.parent.mkdir(parents=True)
    existing_rel_file.write_bytes(b"valid-xlsx-payload")

    outside_secret = tmp_path / "outside_secret.docx"
    outside_secret.write_bytes(b"sensitive-content")

    existing_abs_key = existing_abs_file.as_posix()
    existing_rel_key = "prac-1/student-2/sub-2.xlsx"
    missing_key = (uploads_dir / "prac-1" / "student-1" / "missing.docx").as_posix()
    outside_abs_key = outside_secret.as_posix()
    traversal_rel_key = "../outside_secret.docx"
    subdir_key = (uploads_dir / "prac-1").as_posix()

    input_paths = [
        existing_abs_key,
        existing_abs_key,
        existing_rel_key,
        missing_key,
        outside_abs_key,
        traversal_rel_key,
        subdir_key,
        "",
        "   ",
    ]

    result = await run_in_threadpool(
        _check_files_exist_batch,
        input_paths,
        uploads_dir,
    )

    assert (existing_abs_key in result) is True
    assert (existing_rel_key in result) is True
    assert (missing_key in result) is False
    assert (outside_abs_key in result) is False
    assert (traversal_rel_key in result) is False
    assert (subdir_key in result) is False
    assert result == {existing_abs_key, existing_rel_key}


async def test_update_rules_validation_sync_max_score_and_needs_rules_review(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє серверну валідацію правил (422), sync_max_score та прапорець needs_rules_review."""
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    student_headers = make_auth_headers(student1.id, student1.role)

    # Завантажуємо курси та конкретні практичні (Word M01 false, Word M02 true, Excel/Access/HTML)
    word_course = (
        await db_session.execute(select(Course).where(Course.slug == CourseSlug.WORD))
    ).scalar_one()
    assert isinstance(word_course, Course)

    word_m01, word_m01_prac = (
        await db_session.execute(
            select(Module, Practical)
            .join(Practical, Practical.module_id == Module.id)
            .where(Module.course_id == word_course.id, Module.order_index == 1)
        )
    ).one()
    word_m02, word_m02_prac = (
        await db_session.execute(
            select(Module, Practical)
            .join(Practical, Practical.module_id == Module.id)
            .where(Module.course_id == word_course.id, Module.order_index == 2)
        )
    ).one()
    assert isinstance(word_m01, Module) and isinstance(word_m01_prac, Practical)
    assert isinstance(word_m02, Module) and isinstance(word_m02_prac, Practical)
    assert word_m01_prac.needs_rules_review is False
    assert word_m02_prac.needs_rules_review is True

    _, _, excel_prac = await _get_course_module_and_practical(db_session, CourseSlug.EXCEL)
    _, _, access_prac = await _get_course_module_and_practical(db_session, CourseSlug.ACCESS)
    _, _, html_prac = await _get_course_module_and_practical(db_session, CourseSlug.HTML)

    # 1. Перевіряємо прокидання needs_rules_review у всіх відповідних API-контрактах
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=word_m02.id)

    teacher_prac_resp = await async_client.get(
        f"/api/v1/practicals/{word_m02_prac.id}/teacher",
        headers=teacher_headers,
    )
    assert teacher_prac_resp.status_code == 200
    assert teacher_prac_resp.json()["needs_rules_review"] is True

    student_prac_resp = await async_client.get(
        f"/api/v1/practicals/{word_m02_prac.id}",
        headers=student_headers,
    )
    assert student_prac_resp.status_code == 200
    assert student_prac_resp.json()["needs_rules_review"] is True

    courses_resp = await async_client.get("/api/v1/courses", headers=teacher_headers)
    assert courses_resp.status_code == 200
    word_course_json = next(
        c for c in courses_resp.json() if c["slug"] == CourseSlug.WORD.value
    )
    m01_summary = next(m for m in word_course_json["modules"] if m["order_index"] == 1)
    m02_summary = next(m for m in word_course_json["modules"] if m["order_index"] == 2)
    assert m01_summary["practical_needs_rules_review"] is False
    assert m02_summary["practical_needs_rules_review"] is True

    group = (
        await db_session.execute(select(AcademicGroup).where(AcademicGroup.code == "КН-31"))
    ).scalar_one()
    assert isinstance(group, AcademicGroup)
    journal_resp = await async_client.get(
        f"/api/v1/analytics/groups/{group.id}/journal?course_id={word_course.id}",
        headers=teacher_headers,
    )
    assert journal_resp.status_code == 200
    journal_practicals = journal_resp.json()["practicals"]
    m01_j = next(p for p in journal_practicals if p["practical_id"] == str(word_m01_prac.id))
    m02_j = next(p for p in journal_practicals if p["practical_id"] == str(word_m02_prac.id))
    assert m01_j["needs_rules_review"] is False
    assert m02_j["needs_rules_review"] is True

    # 2. Невалідне правило docx_table_exists із expected="min_rows=4" -> 422 Unprocessable Entity
    bad_docx_resp = await async_client.put(
        f"/api/v1/practicals/{word_m02_prac.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": [
                {
                    "id": "bad_table_rule",
                    "type": "docx_table_exists",
                    "target": "document",
                    "expected": "min_rows=4",
                    "points": 10.0,
                    "description": "Некоректний синтаксис таблиці",
                }
            ]
        },
    )
    assert bad_docx_resp.status_code == 422
    bad_docx_body = bad_docx_resp.json()
    assert bad_docx_body["code"] == "INVALID_RULE_DEFINITION"
    assert "bad_table_rule" in bad_docx_body["detail"]
    assert "3x4" in bad_docx_body["detail"]
    assert "rows>=4" in bad_docx_body["detail"]
    assert bad_docx_body["context"]["rule_id"] == "bad_table_rule"

    # Невалідні правила інших форматів (Excel, Access, HTML) та крос-форматне правило -> 422
    bad_xlsx_resp = await async_client.put(
        f"/api/v1/practicals/{excel_prac.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": [
                {
                    "id": "bad_xlsx_cell",
                    "type": "xlsx_formula",
                    "target": "NOT_A_CELL_COORD",
                    "expected": "SUM",
                    "points": 10.0,
                    "description": "Некоректна координата клітинки",
                }
            ]
        },
    )
    assert bad_xlsx_resp.status_code == 422
    assert bad_xlsx_resp.json()["code"] == "INVALID_RULE_DEFINITION"
    assert bad_xlsx_resp.json()["context"]["rule_id"] == "bad_xlsx_cell"

    bad_accdb_resp = await async_client.put(
        f"/api/v1/practicals/{access_prac.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": [
                {
                    "id": "bad_accdb_rel",
                    "type": "accdb_relationship_exists",
                    "target": "OnlyOneTable",
                    "expected": "true",
                    "points": 10.0,
                    "description": "Зв'язок без другої таблиці",
                }
            ]
        },
    )
    assert bad_accdb_resp.status_code == 422
    assert bad_accdb_resp.json()["code"] == "INVALID_RULE_DEFINITION"
    assert bad_accdb_resp.json()["context"]["rule_id"] == "bad_accdb_rel"

    bad_html_resp = await async_client.put(
        f"/api/v1/practicals/{html_prac.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": [
                {
                    "id": "bad_html_count",
                    "type": "html_tag_count",
                    "target": "table > tr",
                    "expected": "not_a_number",
                    "points": 10.0,
                    "description": "Некоректна числова умова",
                }
            ]
        },
    )
    assert bad_html_resp.status_code == 422
    assert bad_html_resp.json()["code"] == "INVALID_RULE_DEFINITION"
    assert bad_html_resp.json()["context"]["rule_id"] == "bad_html_count"

    cross_format_resp = await async_client.put(
        f"/api/v1/practicals/{word_m02_prac.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": [
                {
                    "id": "wrong_format_rule",
                    "type": "xlsx_formula",
                    "target": "A1",
                    "expected": "SUM",
                    "points": 10.0,
                    "description": "Правило Excel у роботі Word",
                }
            ]
        },
    )
    assert cross_format_resp.status_code == 422
    assert cross_format_resp.json()["code"] == "INVALID_RULE_TYPE_FOR_FORMAT"

    # 3. Збереження з sync_max_score=False залишає max_score=12.0 і скидає needs_rules_review=False
    partial_rules = [
        {
            "id": "m02_font_check",
            "type": "docx_font",
            "target": "all_paragraphs",
            "expected": "Times New Roman:14",
            "points": 4.0,
            "description": "Основний шрифт Times New Roman 14 pt",
        },
        {
            "id": "m02_table_check",
            "type": "docx_table_exists",
            "target": "document",
            "expected": "rows>=4",
            "points": 3.0,
            "description": "Таблиця щонайменше з 4 рядками",
        },
    ]
    keep_max_resp = await async_client.put(
        f"/api/v1/practicals/{word_m02_prac.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": partial_rules,
            "sync_max_score": False,
        },
    )
    assert keep_max_resp.status_code == 200
    keep_max_data = keep_max_resp.json()
    assert keep_max_data["max_score"] == 12.0
    assert keep_max_data["auto_max_score"] == 7.0
    assert keep_max_data["manual_bonus_max"] == 5.0
    assert keep_max_data["needs_rules_review"] is False
    assert len(keep_max_data["grading_rules"]) == 2

    # 4. sync_max_score=True оновлює max_score до суми балів (7.0) і зберігає явний прапорець
    sync_max_resp = await async_client.put(
        f"/api/v1/practicals/{word_m02_prac.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": partial_rules,
            "sync_max_score": True,
            "needs_rules_review": True,
        },
    )
    assert sync_max_resp.status_code == 200
    sync_max_data = sync_max_resp.json()
    assert sync_max_data["max_score"] == 7.0
    assert sync_max_data["needs_rules_review"] is True

    # 5. Збереження без needs_rules_review скидає прапорець у False та приймає формат 3x4
    reset_resp = await async_client.put(
        f"/api/v1/practicals/{word_m02_prac.id}/rules",
        headers=teacher_headers,
        json={
            "grading_rules": [
                {
                    "id": "m02_table_matrix",
                    "type": "docx_table_exists",
                    "target": "document",
                    "expected": "3x4",
                    "points": 10.0,
                    "description": "Таблиця щонайменше 3x4",
                }
            ]
        },
    )
    assert reset_resp.status_code == 200
    assert reset_resp.json()["max_score"] == 10.0
    assert reset_resp.json()["needs_rules_review"] is False


async def test_antiplagiarism_api_html_structural_match_and_classroom_template_clean(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Перевіряє через API детекцію HTML-плагіату з коментарем/класами та чистий шаблон Word."""
    import docx as python_docx

    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    student2 = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")

    # 1. HTML-практична: копія з коментарем <!-- my work --> та іншими CSS-класами
    _, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )
    for st in (student1, student2):
        await _grant_quiz_pass(db_session, student_id=st.id, module_id=html_mod.id)

    html_orig = """<!DOCTYPE html>
    <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Візитівка</title>
        <style>.box-a { color: #111; padding: 12px; }</style>
      </head>
      <body>
        <main class="box-a">
          <h1>Профіль студента</h1>
          <h2>Навчання</h2>
          <p>Вивчаю <strong>вебтехнології</strong> та сучасні стандарти HTML5 у коледжі.</p>
          <h2>Інтереси</h2>
          <p>Цікавлюся <em>семантичною версткою</em>, доступністю та чистою структурою коду.</p>
          <p>Регулярно виконую лабораторні та практичні завдання курсу.</p>
          <blockquote>Якісна розмітка є фундаментом надійного вебінтерфейсу.</blockquote>
        </main>
      </body>
    </html>
    """
    html_copy = """<!DOCTYPE html>
    <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Моя робота</title>
        <style>.student-card { padding: 12px; color: #111; }</style>
      </head>
      <body>
        <!-- my work -->
        <main class="student-card">
          <h1>Профіль студента</h1>
          <h2>Навчання</h2>
          <p>Вивчаю <strong>вебтехнології</strong> та сучасні стандарти HTML5 у коледжі.</p>
          <h2>Інтереси</h2>
          <p>Цікавлюся <em>семантичною версткою</em>, доступністю та чистою структурою коду.</p>
          <p>Регулярно виконую лабораторні та практичні завдання курсу.</p>
          <blockquote>Якісна розмітка є фундаментом надійного вебінтерфейсу.</blockquote>
        </main>
      </body>
    </html>
    """

    html_r1 = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=make_auth_headers(student1.id, student1.role),
        json={"raw_code": html_orig},
    )
    assert html_r1.status_code == 201
    html_d1 = html_r1.json()
    assert html_d1["is_plagiarism_flagged"] is False
    assert html_d1["extracted_metadata"]["content_fingerprint"] is not None

    html_r2 = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=make_auth_headers(student2.id, student2.role),
        json={"raw_code": html_copy},
    )
    assert html_r2.status_code == 201
    html_d2 = html_r2.json()
    assert html_d2["file_hash"] != html_d1["file_hash"]
    assert html_d2["is_plagiarism_flagged"] is True
    assert html_d2["plagiarism_reason"] is not None
    assert "Збіг структурного вмісту" in html_d2["plagiarism_reason"]

    # 2. Word-практична: два студенти на спільному шаблоні (creator="User", однаковий created)
    _, word_mod, word_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.WORD,
    )
    for st in (student1, student2):
        await _grant_quiz_pass(db_session, student_id=st.id, module_id=word_mod.id)

    def _make_template_docx(path: Path, paragraphs: list[str], modified_iso: str) -> Path:
        doc = python_docx.Document()
        for line in paragraphs:
            doc.add_paragraph(line)
        doc.save(str(path))
        rewrite_openxml_core_metadata(
            path,
            creator="User",
            last_modified_by="User",
            created="2026-09-01T08:00:00Z",
            modified=modified_iso,
            revision="1",
        )
        return path

    word_a = _make_template_docx(
        tmp_path / "api_tmpl_a.docx",
        [
            "Індивідуальний звіт першого студента про налаштування мережевої інфраструктури.",
            "Наведено таблицю маршрутизації, опис топології локальної мережі та висновки.",
        ],
        "2026-11-25T10:05:00Z",
    )
    word_b = _make_template_docx(
        tmp_path / "api_tmpl_b.docx",
        [
            "Самостійна робота другого студента з моделювання обліку бібліотечного фонду.",
            "Створено схему сутностей, правила валідації записів і підсумковий аналіз даних.",
        ],
        "2026-11-25T10:18:00Z",
    )

    w_r1 = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=make_auth_headers(student1.id, student1.role),
        files={
            "file": (
                "work_a.docx",
                word_a.read_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert w_r1.status_code == 201
    assert w_r1.json()["is_plagiarism_flagged"] is False

    w_r2 = await async_client.post(
        f"/api/v1/practicals/{word_prac.id}/submit",
        headers=make_auth_headers(student2.id, student2.role),
        files={
            "file": (
                "work_b.docx",
                word_b.read_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert w_r2.status_code == 201
    assert w_r2.json()["is_plagiarism_flagged"] is False
    assert w_r2.json()["plagiarism_reason"] is None


async def test_student_module_and_practical_endpoints_return_formatted_grading_criteria(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    tmp_path: Path,
) -> None:
    """Інтеграційна перевірка T6.16a: прозорі україномовні критерії без expected/target."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    student2 = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")
    headers_s1 = make_auth_headers(student1.id, student1.role)
    headers_s2 = make_auth_headers(student2.id, student2.role)

    async def _get_module_and_practical_by_order(
        slug: CourseSlug,
        order_index: int,
    ) -> tuple[Module, Practical]:
        row = (
            await db_session.execute(
                select(Module, Practical)
                .join(Course, Module.course_id == Course.id)
                .join(Practical, Practical.module_id == Module.id)
                .where(Course.slug == slug, Module.order_index == order_index)
            )
        ).one()
        mod, prac = row
        assert isinstance(mod, Module)
        assert isinstance(prac, Practical)
        return mod, prac

    def _assert_safe_criteria_list(
        criteria: list[dict[str, Any]],
        *,
        expected_count: int,
    ) -> None:
        assert len(criteria) == expected_count
        total_weight = 0.0
        for item in criteria:
            assert set(item.keys()) == {"id", "description", "weight_points"}
            assert "expected" not in item
            assert "target" not in item
            desc = item["description"]
            assert isinstance(desc, str) and desc.strip() != ""
            assert "{" not in desc and "}" not in desc
            for forbidden in ("justify", "center", "left", "right", "docx_", "accdb_"):
                assert forbidden not in desc.lower()
            total_weight += float(item["weight_points"])
        assert total_weight == pytest.approx(10.0)

    # 1. Word M01: студент 1 (Варіант 1 -> Times New Roman) vs студент 2 (Варіант 2 -> Calibri)
    word_m01, word_m01_prac = await _get_module_and_practical_by_order(
        CourseSlug.WORD,
        1,
    )
    mod_s1_resp = await async_client.get(
        f"/api/v1/modules/{word_m01.id}",
        headers=headers_s1,
    )
    assert mod_s1_resp.status_code == 200
    mod_s1_prac = mod_s1_resp.json()["practical"]
    assert mod_s1_prac is not None
    assert mod_s1_prac["needs_rules_review"] is False
    s1_criteria = mod_s1_prac["grading_criteria"]
    _assert_safe_criteria_list(s1_criteria, expected_count=4)
    s1_joined = " | ".join(item["description"] for item in s1_criteria)
    assert "Times New Roman" in s1_joined
    assert "по ширині" in s1_joined
    assert "1,5" in s1_joined
    assert "2 см" in s1_joined

    mod_s2_resp = await async_client.get(
        f"/api/v1/modules/{word_m01.id}",
        headers=headers_s2,
    )
    assert mod_s2_resp.status_code == 200
    s2_criteria = mod_s2_resp.json()["practical"]["grading_criteria"]
    _assert_safe_criteria_list(s2_criteria, expected_count=4)
    s2_joined = " | ".join(item["description"] for item in s2_criteria)
    assert "Calibri" in s2_joined
    assert "по ширині" in s2_joined
    assert s1_joined != s2_joined

    # 2. Після проходження тесту GET /api/v1/practicals/{id} повертає ті самі безпечні критерії
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=word_m01.id)
    prac_s1_resp = await async_client.get(
        f"/api/v1/practicals/{word_m01_prac.id}",
        headers=headers_s1,
    )
    assert prac_s1_resp.status_code == 200
    prac_s1_data = prac_s1_resp.json()
    assert prac_s1_data["grading_criteria"] == s1_criteria

    # Перевіряємо також, що GradingReport містить підставлений опис без {body_font}
    docx_file = build_sample_docx(
        tmp_path / "criteria_check.docx",
        left_mm=20.0,
        right_mm=20.0,
        top_mm=20.0,
        bottom_mm=20.0,
    )
    submit_resp = await async_client.post(
        f"/api/v1/practicals/{word_m01_prac.id}/submit",
        headers=headers_s1,
        files={
            "file": (
                "criteria_check.docx",
                docx_file.read_bytes(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert submit_resp.status_code == 201
    report_descs = " | ".join(
        item["description"] for item in submit_resp.json()["grading_report"]["results"]
    )
    assert "Times New Roman" in report_descs
    assert "по ширині" in report_descs
    assert "{" not in report_descs

    # 3. Word M02: прапорець needs_rules_review=True та відсутність прихованих правил шрифту
    word_m02, _ = await _get_module_and_practical_by_order(CourseSlug.WORD, 2)
    m02_resp = await async_client.get(
        f"/api/v1/modules/{word_m02.id}",
        headers=headers_s1,
    )
    assert m02_resp.status_code == 200
    m02_prac_data = m02_resp.json()["practical"]
    assert m02_prac_data["needs_rules_review"] is True
    m02_criteria = m02_prac_data["grading_criteria"]
    _assert_safe_criteria_list(m02_criteria, expected_count=2)
    m02_joined = " | ".join(item["description"] for item in m02_criteria).lower()
    assert "шрифт" not in m02_joined
    assert "2 см" in m02_joined
    assert "1,5" in m02_joined

    # 4. Access M09: назви таблиць і первинного ключа підставляються індивідуально
    access_m09, _ = await _get_module_and_practical_by_order(CourseSlug.ACCESS, 9)
    acc_s1_resp = await async_client.get(
        f"/api/v1/modules/{access_m09.id}",
        headers=headers_s1,
    )
    acc_s2_resp = await async_client.get(
        f"/api/v1/modules/{access_m09.id}",
        headers=headers_s2,
    )
    assert acc_s1_resp.status_code == 200
    assert acc_s2_resp.status_code == 200
    acc_s1_criteria = acc_s1_resp.json()["practical"]["grading_criteria"]
    acc_s2_criteria = acc_s2_resp.json()["practical"]["grading_criteria"]
    _assert_safe_criteria_list(acc_s1_criteria, expected_count=8)
    _assert_safe_criteria_list(acc_s2_criteria, expected_count=8)
    acc_s1_text = " | ".join(item["description"] for item in acc_s1_criteria)
    acc_s2_text = " | ".join(item["description"] for item in acc_s2_criteria)
    assert acc_s1_text != acc_s2_text


async def test_twelve_point_grading_scale_auto_plus_teacher_creative_bonus(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Інтеграційна перевірка T6.16b: 12-бальна шкала (10 б. авто + до 2 б. творче)."""
    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student_headers = make_auth_headers(student1.id, student1.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)

    _html_course, html_mod, html_prac = await _get_course_module_and_practical(
        db_session,
        CourseSlug.HTML,
    )

    # 1. GET /api/v1/modules/{id} повертає max_score=12.0, auto_max_score=10.0, manual_bonus_max=2.0
    mod_resp = await async_client.get(
        f"/api/v1/modules/{html_mod.id}",
        headers=student_headers,
    )
    assert mod_resp.status_code == 200
    mod_prac = mod_resp.json()["practical"]
    assert mod_prac is not None
    assert mod_prac["max_score"] == 12.0
    assert mod_prac["auto_max_score"] == 10.0
    assert mod_prac["manual_bonus_max"] == 2.0

    # Перевіряємо також /practicals/{id} (студент) та /practicals/{id}/teacher (викладач)
    await _grant_quiz_pass(db_session, student_id=student1.id, module_id=html_mod.id)

    student_prac_resp = await async_client.get(
        f"/api/v1/practicals/{html_prac.id}",
        headers=student_headers,
    )
    assert student_prac_resp.status_code == 200
    student_prac_data = student_prac_resp.json()
    assert student_prac_data["max_score"] == 12.0
    assert student_prac_data["auto_max_score"] == 10.0
    assert student_prac_data["manual_bonus_max"] == 2.0

    teacher_prac_resp = await async_client.get(
        f"/api/v1/practicals/{html_prac.id}/teacher",
        headers=teacher_headers,
    )
    assert teacher_prac_resp.status_code == 200
    teacher_prac_data = teacher_prac_resp.json()
    assert teacher_prac_data["max_score"] == 12.0
    assert teacher_prac_data["auto_max_score"] == 10.0
    assert teacher_prac_data["manual_bonus_max"] == 2.0

    # 2. Студент виконує всі критерії автоперевірки -> auto_score=10.0, final_score=10.0 з 12.0
    full_html = """<!DOCTYPE html>
    <html lang="uk">
      <head>
        <meta charset="UTF-8">
        <title>Портфоліо студента</title>
      </head>
      <body>
        <h1>Профіль студента</h1>
        <h2>Освіта</h2>
        <p>Вивчаю <strong>вебтехнології</strong> та семантичний HTML5.</p>
        <h2>Проєкти</h2>
        <p>Цікавлюся <em>адаптивною версткою</em> та доступністю.</p>
        <p>Виконую практичні завдання коледжу.</p>
        <blockquote>Якісна розмітка — основа сучасного вебу.</blockquote>
      </body>
    </html>
    """
    submit_resp = await async_client.post(
        f"/api/v1/practicals/{html_prac.id}/submit",
        headers=student_headers,
        json={"raw_code": full_html},
    )
    assert submit_resp.status_code == 201
    sub_data = submit_resp.json()
    assert sub_data["auto_score"] == 10.0
    assert sub_data["final_score"] == 10.0
    assert sub_data["max_score"] == 12.0
    assert sub_data["auto_max_score"] == 10.0
    assert sub_data["manual_bonus_max"] == 2.0
    submission_id = sub_data["id"]

    # 3. Викладач додає teacher_score_adjustment=2.0 -> final_score=12.0
    bonus_resp = await async_client.patch(
        f"/api/v1/submissions/{submission_id}/grade",
        headers=teacher_headers,
        json={
            "teacher_score_adjustment": 2.0,
            "teacher_comment": "Чудове творче оформлення сторінки (+2 б.).",
        },
    )
    assert bonus_resp.status_code == 200
    bonus_data = bonus_resp.json()
    assert bonus_data["auto_score"] == 10.0
    assert bonus_data["final_score"] == 12.0
    assert bonus_data["max_score"] == 12.0
    assert bonus_data["teacher_comment"] == "Чудове творче оформлення сторінки (+2 б.)."

    # 4. Спроба додати teacher_score_adjustment=5.0 -> 422 SCORE_EXCEEDS_MAX (не вище 12.0)
    excess_resp = await async_client.patch(
        f"/api/v1/submissions/{submission_id}/grade",
        headers=teacher_headers,
        json={"teacher_score_adjustment": 5.0},
    )
    assert excess_resp.status_code == 422
    assert excess_resp.json()["code"] == "SCORE_EXCEEDS_MAX"

    # Переконуємося, що збережений final_score не перевищив 12.0
    detail_resp = await async_client.get(
        f"/api/v1/submissions/{submission_id}",
        headers=teacher_headers,
    )
    assert detail_resp.status_code == 200
    assert detail_resp.json()["final_score"] == 12.0

    # 5. Надмірне від'ємне коригування (< 0) -> 422 SCORE_BELOW_ZERO, пряме final_score=11.0 -> 200
    below_zero_resp = await async_client.patch(
        f"/api/v1/submissions/{submission_id}/grade",
        headers=teacher_headers,
        json={"teacher_score_adjustment": -15.0},
    )
    assert below_zero_resp.status_code == 422
    assert below_zero_resp.json()["code"] == "SCORE_BELOW_ZERO"

    direct_score_resp = await async_client.patch(
        f"/api/v1/submissions/{submission_id}/grade",
        headers=teacher_headers,
        json={
            "final_score": 11.0,
            "teacher_comment": "Додано +1 б. за творчу частину.",
        },
    )
    assert direct_score_resp.status_code == 200
    assert direct_score_resp.json()["final_score"] == 11.0
