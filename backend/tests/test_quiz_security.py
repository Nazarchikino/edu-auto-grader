import json
import uuid
from datetime import UTC, datetime, timedelta

import pytest
from httpx import AsyncClient
from pydantic import ValidationError
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from app.core.config import Settings, settings
from app.models.course import Course, CourseSlug, Module, QuizQuestion
from app.models.progress import QuizAttempt
from app.models.user import User
from app.seed import run_seed
from app.services.quiz_service import select_quiz_questions_for_attempt
from tests.conftest import SqliteAsyncSessionAdapter, make_auth_headers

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


async def _get_module_with_questions(
    db_session: SqliteAsyncSessionAdapter,
    slug: CourseSlug,
    order_index: int = 1,
) -> Module:
    """Завантажує модуль курсу за slug і order_index разом із тестовими питаннями."""
    stmt = (
        select(Module)
        .join(Course, Course.id == Module.course_id)
        .options(selectinload(Module.quiz_questions))
        .where(Course.slug == slug, Module.order_index == order_index)
    )
    result = await db_session.execute(stmt)
    module = result.scalar_one()
    assert isinstance(module, Module)
    return module


def _build_answers_for_score(
    questions: list[dict[str, object]],
    *,
    correct_target: int,
) -> list[dict[str, object]]:
    """Формує повний список відповідей із заданою кількістю правильних пунктів."""
    answers: list[dict[str, object]] = []
    for idx, raw_question in enumerate(questions):
        q_id = raw_question["id"]
        correct_idx = raw_question["correct_option_index"]
        options = raw_question["options"]
        assert isinstance(q_id, str)
        assert isinstance(correct_idx, int)
        assert isinstance(options, list)
        selected_idx = (
            correct_idx if idx < correct_target else (correct_idx + 1) % len(options)
        )
        answers.append(
            {
                "question_id": q_id,
                "selected_option_index": selected_idx,
            }
        )
    return answers


async def test_quiz_submit_rejects_incomplete_duplicate_foreign_and_invalid_answers(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє відхилення (422) неповної відправки (1 з N), дублікатів і чужих питань."""
    student = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student_headers = make_auth_headers(student.id, student.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)

    html_m1 = await _get_module_with_questions(db_session, CourseSlug.HTML, order_index=1)
    html_m2 = await _get_module_with_questions(db_session, CourseSlug.HTML, order_index=2)

    q_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}/quiz/questions",
        headers=teacher_headers,
    )
    assert q_resp.status_code == 200
    questions: list[dict[str, object]] = q_resp.json()
    assert len(questions) == 6

    # 1. Лише 1 питання з 6 -> 422 INCOMPLETE_QUIZ_SUBMISSION
    single_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={
            "answers": [
                {
                    "question_id": questions[0]["id"],
                    "selected_option_index": questions[0]["correct_option_index"],
                }
            ]
        },
    )
    assert single_resp.status_code == 422
    single_body = single_resp.json()
    assert single_body["code"] == "INCOMPLETE_QUIZ_SUBMISSION"
    assert "1 із 6" in single_body["detail"]

    # 2. N - 1 питань -> 422 INCOMPLETE_QUIZ_SUBMISSION
    partial_answers = _build_answers_for_score(questions, correct_target=5)[:-1]
    partial_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": partial_answers},
    )
    assert partial_resp.status_code == 422
    assert partial_resp.json()["code"] == "INCOMPLETE_QUIZ_SUBMISSION"

    # 3. Дублікат question_id (навіть при довжині == 6) -> 422 DUPLICATE_QUIZ_ANSWER
    dup_answers = _build_answers_for_score(questions, correct_target=6)
    dup_answers[-1] = dict(dup_answers[0])
    dup_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": dup_answers},
    )
    assert dup_resp.status_code == 422
    assert dup_resp.json()["code"] == "DUPLICATE_QUIZ_ANSWER"

    # 4. Чуже question_id з іншого модуля -> 422 INVALID_QUIZ_QUESTION
    foreign_question = html_m2.quiz_questions[0]
    foreign_answers = _build_answers_for_score(questions, correct_target=6)
    foreign_answers[-1] = {
        "question_id": str(foreign_question.id),
        "selected_option_index": 0,
    }
    foreign_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": foreign_answers},
    )
    assert foreign_resp.status_code == 422
    assert foreign_resp.json()["code"] == "INVALID_QUIZ_QUESTION"

    # 5. Індекс відповіді за межами списку варіантів -> 422 INVALID_QUIZ_OPTION_INDEX
    invalid_opt_answers = _build_answers_for_score(questions, correct_target=6)
    invalid_opt_answers[0]["selected_option_index"] = 99
    invalid_opt_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": invalid_opt_answers},
    )
    assert invalid_opt_resp.status_code == 422
    assert invalid_opt_resp.json()["code"] == "INVALID_QUIZ_OPTION_INDEX"

    # Жодної спроби не має бути збережено в БД після відхилених запитів
    attempts_count_res = await db_session.execute(
        select(func.count(QuizAttempt.id)).where(
            QuizAttempt.student_id == student.id,
            QuizAttempt.module_id == html_m1.id,
        )
    )
    assert int(attempts_count_res.scalar_one()) == 0


async def test_quiz_retry_cooldown_blocks_immediate_retry_and_unlocks_after_window(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє cooldown 5 хв: 200 -> 429 + Retry-After -> зсув attempted_at -> 200."""
    student = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student_headers = make_auth_headers(student.id, student.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)

    html_m1 = await _get_module_with_questions(db_session, CourseSlug.HTML, order_index=1)
    q_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}/quiz/questions",
        headers=teacher_headers,
    )
    questions: list[dict[str, object]] = q_resp.json()

    # До першої спроби cooldown == 0
    initial_mod_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}",
        headers=student_headers,
    )
    assert initial_mod_resp.status_code == 200
    assert initial_mod_resp.json()["quiz_cooldown_remaining_seconds"] == 0

    # 1. Перша невдала спроба -> 200 (passed=False, retry_after_seconds > 0)
    failed_answers = _build_answers_for_score(questions, correct_target=1)
    first_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": failed_answers},
    )
    assert first_resp.status_code == 200
    first_data = first_resp.json()
    assert first_data["passed"] is False
    assert first_data["retry_after_seconds"] == settings.QUIZ_RETRY_COOLDOWN_SECONDS
    assert first_data["retry_after_seconds"] > 0

    # ModuleDetailRead одразу показує активний залишок cooldown для таймера на фронтенді
    cooldown_mod_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}",
        headers=student_headers,
    )
    assert cooldown_mod_resp.status_code == 200
    mod_cooldown_remaining = cooldown_mod_resp.json()["quiz_cooldown_remaining_seconds"]
    assert 1 <= mod_cooldown_remaining <= settings.QUIZ_RETRY_COOLDOWN_SECONDS

    # 2. Негайна друга спроба -> 429 Too Many Requests із заголовком Retry-After
    passing_answers = _build_answers_for_score(questions, correct_target=6)
    blocked_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": passing_answers},
    )
    assert blocked_resp.status_code == 429
    assert "Retry-After" in blocked_resp.headers
    retry_after_header = int(blocked_resp.headers["Retry-After"])
    assert 1 <= retry_after_header <= settings.QUIZ_RETRY_COOLDOWN_SECONDS
    blocked_body = blocked_resp.json()
    assert blocked_body["code"] == "QUIZ_RETRY_COOLDOWN"
    assert "Повторна спроба буде доступна через" in blocked_body["detail"]
    assert "Перечитайте конспект лекції." in blocked_body["detail"]

    # 3. Зсуваємо attempted_at у минуле більше ніж на cooldown -> наступна спроба проходить
    attempt_res = await db_session.execute(
        select(QuizAttempt).where(QuizAttempt.id == uuid.UUID(first_data["id"]))
    )
    attempt = attempt_res.scalar_one()
    assert isinstance(attempt, QuizAttempt)
    attempt.attempted_at = datetime.now(UTC) - timedelta(
        seconds=settings.QUIZ_RETRY_COOLDOWN_SECONDS + 10
    )
    await db_session.commit()

    unlocked_mod_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}",
        headers=student_headers,
    )
    assert unlocked_mod_resp.status_code == 200
    assert unlocked_mod_resp.json()["quiz_cooldown_remaining_seconds"] == 0

    pass_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": passing_answers},
    )
    assert pass_resp.status_code == 200
    pass_data = pass_resp.json()
    assert pass_data["passed"] is True
    assert pass_data["practical_unlocked"] is True
    assert pass_data["retry_after_seconds"] == 0

    # 4. Якщо студент уже склав тест раніше, повторні спроби самоперевірки не блокуються cooldown
    retake_fail_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": failed_answers},
    )
    assert retake_fail_resp.status_code == 200
    retake_fail_data = retake_fail_resp.json()
    assert retake_fail_data["passed"] is False
    assert retake_fail_data["practical_unlocked"] is True
    assert retake_fail_data["retry_after_seconds"] == 0

    after_pass_mod_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}",
        headers=student_headers,
    )
    assert after_pass_mod_resp.status_code == 200
    assert after_pass_mod_resp.json()["quiz_cooldown_remaining_seconds"] == 0


async def test_quiz_cooldown_zero_disables_wait_and_negative_config_rejected(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Перевіряє, що QUIZ_RETRY_COOLDOWN_SECONDS=0 вимикає затримку, а <0 відхиляється."""
    with pytest.raises(ValidationError):
        Settings(QUIZ_RETRY_COOLDOWN_SECONDS=-1)

    monkeypatch.setattr(settings, "QUIZ_RETRY_COOLDOWN_SECONDS", 0)

    student = await _get_user_by_email(db_session, "student3@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student_headers = make_auth_headers(student.id, student.role)
    teacher_headers = make_auth_headers(teacher.id, teacher.role)

    html_m1 = await _get_module_with_questions(db_session, CourseSlug.HTML, order_index=1)
    q_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}/quiz/questions",
        headers=teacher_headers,
    )
    questions: list[dict[str, object]] = q_resp.json()

    failed_answers = _build_answers_for_score(questions, correct_target=1)
    first_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": failed_answers},
    )
    assert first_resp.status_code == 200
    assert first_resp.json()["passed"] is False
    assert first_resp.json()["retry_after_seconds"] == 0

    second_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": failed_answers},
    )
    assert second_resp.status_code == 200
    assert second_resp.json()["passed"] is False
    assert second_resp.json()["retry_after_seconds"] == 0


async def test_quiz_pass_threshold_setting_controls_passed_flag(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Перевіряє, що зміна settings.QUIZ_PASS_THRESHOLD_PERCENT впливає на passed."""
    monkeypatch.setattr(settings, "QUIZ_RETRY_COOLDOWN_SECONDS", 0)

    student1 = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    student2 = await _get_user_by_email(db_session, "student2@kpefk.lcloud.in.ua")
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    teacher_headers = make_auth_headers(teacher.id, teacher.role)

    html_m1 = await _get_module_with_questions(db_session, CourseSlug.HTML, order_index=1)
    q_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}/quiz/questions",
        headers=teacher_headers,
    )
    questions: list[dict[str, object]] = q_resp.json()
    assert len(questions) == 6

    # 4/6 = 66.67%: за замовчуванням (< 70%) було б False, але при порозі 60% -> True
    monkeypatch.setattr(settings, "QUIZ_PASS_THRESHOLD_PERCENT", 60.0)
    four_of_six = _build_answers_for_score(questions, correct_target=4)
    low_threshold_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=make_auth_headers(student1.id, student1.role),
        json={"answers": four_of_six},
    )
    assert low_threshold_resp.status_code == 200
    low_data = low_threshold_resp.json()
    assert low_data["score_percent"] == pytest.approx(66.67, abs=0.01)
    assert low_data["passed"] is True
    assert low_data["practical_unlocked"] is True

    # 5/6 = 83.33%: при підвищеному порозі 90% -> False
    monkeypatch.setattr(settings, "QUIZ_PASS_THRESHOLD_PERCENT", 90.0)
    five_of_six = _build_answers_for_score(questions, correct_target=5)
    high_threshold_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=make_auth_headers(student2.id, student2.role),
        json={"answers": five_of_six},
    )
    assert high_threshold_resp.status_code == 200
    high_data = high_threshold_resp.json()
    assert high_data["score_percent"] == pytest.approx(83.33, abs=0.01)
    assert high_data["passed"] is False
    assert high_data["practical_unlocked"] is False

    # Знижуємо поріг до 80% -> ті самі 5/6 (83.33%) тепер проходять
    monkeypatch.setattr(settings, "QUIZ_PASS_THRESHOLD_PERCENT", 80.0)
    passed_after_adjust_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=make_auth_headers(student2.id, student2.role),
        json={"answers": five_of_six},
    )
    assert passed_after_adjust_resp.status_code == 200
    assert passed_after_adjust_resp.json()["passed"] is True
    assert passed_after_adjust_resp.json()["practical_unlocked"] is True


async def test_excel_q42_imported_in_module_8_with_media_and_dry_run(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє перенесення Q42 у Модуль 8 та всіх 5 checkbox-питань у excel.json."""
    dry_run_summary = await run_seed(dry_run=True)
    assert dry_run_summary.courses_count == 4
    assert dry_run_summary.modules_count == 40
    assert dry_run_summary.questions_count == 246

    # Перевіряємо, що excel_quiz_incompatible.json тепер порожній після імпорту 5 питань (T6.19)
    incompatible_path = settings.COURSE_CONTENT_DIR / "excel_quiz_incompatible.json"
    incompatible_data = json.loads(incompatible_path.read_text(encoding="utf-8"))
    assert incompatible_data["total_incompatible"] == 0
    assert incompatible_data["questions"] == []

    # Перевіряємо наявність Q42 у Модулі 8 Excel у засіяній БД
    excel_m8 = await _get_module_with_questions(db_session, CourseSlug.EXCEL, order_index=8)
    assert len(excel_m8.quiz_questions) == 7

    q42_matches = [
        question
        for question in excel_m8.quiz_questions
        if "секторну діаграму" in question.question_text.lower()
    ]
    assert len(q42_matches) == 1
    q42 = q42_matches[0]
    assert q42.correct_option_index == 0
    assert len(q42.options) == 4

    expected_media_urls = [
        "/media/courses/excel/test/42answera.png",
        "/media/courses/excel/test/42answerb.png",
        "/media/courses/excel/test/42answerv.png",
        "/media/courses/excel/test/42answerg.png",
    ]
    for option, media_url in zip(q42.options, expected_media_urls, strict=True):
        assert media_url in option
        rel_path = media_url.removeprefix("/media/courses/")
        disk_file = settings.COURSE_MEDIA_DIR / rel_path
        assert disk_file.is_file(), f"Відсутній файл зображення Q42: {disk_file}"

        http_resp = await async_client.get(media_url)
        assert http_resp.status_code == 200
        assert http_resp.headers["content-type"].startswith("image/")
        assert len(http_resp.content) > 0


async def test_quiz_multiple_choice_scoring_and_student_schema_hides_answers(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Перевіряє точне оцінювання multiple (точна/часткова/зайва) і приховування відповідей."""
    monkeypatch.setattr(settings, "QUIZ_RETRY_COOLDOWN_SECONDS", 0)

    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student = await _get_user_by_email(db_session, "student1@kpefk.lcloud.in.ua")
    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    student_headers = make_auth_headers(student.id, student.role)

    html_course = (
        await db_session.execute(select(Course).where(Course.slug == CourseSlug.HTML))
    ).scalar_one()
    assert isinstance(html_course, Course)

    mod_resp = await async_client.post(
        f"/api/v1/courses/{html_course.id}/modules",
        headers=teacher_headers,
        json={
            "order_index": 88,
            "title": "Тестовий модуль множинного вибору",
            "lecture_content": "Конспект лекції для перевірки множинного вибору.",
        },
    )
    assert mod_resp.status_code == 201
    module_id = mod_resp.json()["id"]

    q_single_resp = await async_client.post(
        f"/api/v1/modules/{module_id}/quiz/questions",
        headers=teacher_headers,
        json={
            "question_text": "Питання з однією відповіддю?",
            "question_type": "single",
            "options": ["Ні", "Так", "Можливо"],
            "correct_option_index": 1,
        },
    )
    assert q_single_resp.status_code == 201
    q_single_id = q_single_resp.json()["id"]

    q_multi_resp = await async_client.post(
        f"/api/v1/modules/{module_id}/quiz/questions",
        headers=teacher_headers,
        json={
            "question_text": "Оберіть усі правильні варіанти:",
            "question_type": "multiple",
            "options": ["Варіант 0", "Варіант 1", "Варіант 2", "Варіант 3"],
            "correct_option_indices": [2, 0],
        },
    )
    assert q_multi_resp.status_code == 201
    q_multi_data = q_multi_resp.json()
    assert q_multi_data["question_type"] == "multiple"
    assert q_multi_data["correct_option_indices"] == [0, 2]
    assert q_multi_data["correct_option_index"] == 0
    q_multi_id = q_multi_data["id"]

    # GET /modules/{id} для студента повертає question_type і НЕ розкриває правильні відповіді
    student_mod_resp = await async_client.get(
        f"/api/v1/modules/{module_id}",
        headers=student_headers,
    )
    assert student_mod_resp.status_code == 200
    student_mod = student_mod_resp.json()
    assert student_mod["total_quiz_questions_count"] == 2
    assert student_mod["quiz_sample_size"] is None
    assert len(student_mod["quiz_questions"]) == 2
    by_id = {item["id"]: item for item in student_mod["quiz_questions"]}
    assert by_id[q_single_id]["question_type"] == "single"
    assert by_id[q_multi_id]["question_type"] == "multiple"
    for item in student_mod["quiz_questions"]:
        assert "correct_option_index" not in item
        assert "correct_option_indices" not in item

    # 1. Часткова відповідь [0] замість [0, 2] -> не зараховано (1 з 2 = 50%, passed=False)
    partial_resp = await async_client.post(
        f"/api/v1/modules/{module_id}/quiz/submit",
        headers=student_headers,
        json={
            "answers": [
                {"question_id": q_single_id, "selected_option_index": 1},
                {"question_id": q_multi_id, "selected_option_indices": [0]},
            ]
        },
    )
    assert partial_resp.status_code == 200
    partial_data = partial_resp.json()
    assert partial_data["correct_count"] == 1
    assert partial_data["total_questions"] == 2
    assert partial_data["score_percent"] == pytest.approx(50.0)
    assert partial_data["passed"] is False

    # 2. Зайва відповідь [0, 1, 2] -> не зараховано (1 з 2 = 50%, passed=False)
    extra_resp = await async_client.post(
        f"/api/v1/modules/{module_id}/quiz/submit",
        headers=student_headers,
        json={
            "answers": [
                {"question_id": q_single_id, "selected_option_indices": [1]},
                {"question_id": q_multi_id, "selected_option_indices": [0, 1, 2]},
            ]
        },
    )
    assert extra_resp.status_code == 200
    extra_data = extra_resp.json()
    assert extra_data["correct_count"] == 1
    assert extra_data["passed"] is False

    # 3. Передача кількох індексів у single-питання -> single не зараховано
    multi_for_single_resp = await async_client.post(
        f"/api/v1/modules/{module_id}/quiz/submit",
        headers=student_headers,
        json={
            "answers": [
                {"question_id": q_single_id, "selected_option_indices": [0, 1]},
                {"question_id": q_multi_id, "selected_option_indices": [2, 0]},
            ]
        },
    )
    assert multi_for_single_resp.status_code == 200
    assert multi_for_single_resp.json()["correct_count"] == 1
    assert multi_for_single_resp.json()["passed"] is False

    # 4. Точна комбінація [2, 0] (у довільному порядку) -> зараховано (2 з 2 = 100%, passed=True)
    exact_resp = await async_client.post(
        f"/api/v1/modules/{module_id}/quiz/submit",
        headers=student_headers,
        json={
            "answers": [
                {
                    "question_id": q_single_id,
                    "selected_option_indices": [1],
                    "selected_option_index": 1,
                },
                {
                    "question_id": q_multi_id,
                    "selected_option_indices": [2, 0],
                    "selected_option_index": 2,
                },
            ]
        },
    )
    assert exact_resp.status_code == 200
    exact_data = exact_resp.json()
    assert exact_data["correct_count"] == 2
    assert exact_data["total_questions"] == 2
    assert exact_data["score_percent"] == pytest.approx(100.0)
    assert exact_data["passed"] is True
    assert exact_data["practical_unlocked"] is True


async def test_quiz_random_k_question_sampling_deterministic_f5_and_retry_rotation(
    async_client: AsyncClient,
    db_session: SqliteAsyncSessionAdapter,
) -> None:
    """Перевіряє вибірку K=3 із 6: стабільність на F5, блок чужих питань і ротацію."""
    teacher = await _get_user_by_email(db_session, "teacher@kpefk.lcloud.in.ua")
    student = await _get_user_by_email(db_session, "student3@kpefk.lcloud.in.ua")
    teacher_headers = make_auth_headers(teacher.id, teacher.role)
    student_headers = make_auth_headers(student.id, student.role)

    html_m1 = await _get_module_with_questions(db_session, CourseSlug.HTML, order_index=1)
    assert len(html_m1.quiz_questions) == 6

    # Налаштовуємо вибірку K=3 через PATCH /modules/{id}
    patch_resp = await async_client.patch(
        f"/api/v1/modules/{html_m1.id}",
        headers=teacher_headers,
        json={"quiz_sample_size": 3},
    )
    assert patch_resp.status_code == 200
    patch_body = patch_resp.json()
    assert patch_body["quiz_sample_size"] == 3
    assert patch_body["total_quiz_questions_count"] == 6
    # Режим перегляду викладача бачить реальний обсяг вибірки K=3 (attempt_number=0)
    assert len(patch_body["quiz_questions"]) == 3

    # Завантажуємо повний банк питань із правильними відповідями (для побудови відповідей)
    teacher_q_resp = await async_client.get(
        f"/api/v1/modules/{html_m1.id}/quiz/questions",
        headers=teacher_headers,
    )
    assert teacher_q_resp.status_code == 200
    all_teacher_questions: list[dict[str, object]] = teacher_q_resp.json()
    assert len(all_teacher_questions) == 6
    teacher_by_id = {str(item["id"]): item for item in all_teacher_questions}

    # 1. Перший GET студента повертає рівно 3 питання + метадані банку
    first_get = await async_client.get(
        f"/api/v1/modules/{html_m1.id}",
        headers=student_headers,
    )
    assert first_get.status_code == 200
    first_mod = first_get.json()
    assert first_mod["quiz_sample_size"] == 3
    assert first_mod["total_quiz_questions_count"] == 6
    sample_0_ids = [item["id"] for item in first_mod["quiz_questions"]]
    assert len(sample_0_ids) == 3
    assert len(set(sample_0_ids)) == 3

    # 2. Повторний GET до здачі (оновлення сторінки F5) повертає ТІ САМІ 3 питання
    refresh_get = await async_client.get(
        f"/api/v1/modules/{html_m1.id}",
        headers=student_headers,
    )
    assert refresh_get.status_code == 200
    assert [item["id"] for item in refresh_get.json()["quiz_questions"]] == sample_0_ids

    # 3. Спроба здати 3 ІНШІ питання з того ж модуля (не з поточної вибірки) -> 422
    unassigned_questions = [
        item for item in all_teacher_questions if str(item["id"]) not in set(sample_0_ids)
    ]
    assert len(unassigned_questions) == 3
    wrong_set_answers = _build_answers_for_score(unassigned_questions, correct_target=3)
    wrong_set_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": wrong_set_answers},
    )
    assert wrong_set_resp.status_code == 422
    assert wrong_set_resp.json()["code"] == "INVALID_QUIZ_QUESTION"

    # 4. Невдала спроба рівно по виданих 3 питаннях -> 200 (passed=False, total_questions=3)
    sample_0_teacher_objs = [teacher_by_id[q_id] for q_id in sample_0_ids]
    failed_sample_0 = _build_answers_for_score(sample_0_teacher_objs, correct_target=1)
    fail_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": failed_sample_0},
    )
    assert fail_resp.status_code == 200
    fail_data = fail_resp.json()
    assert fail_data["passed"] is False
    assert fail_data["correct_count"] == 1
    assert fail_data["total_questions"] == 3
    assert fail_data["score_percent"] == pytest.approx(33.33, abs=0.01)

    # 5. Зсуваємо attempted_at за cooldown -> наступний GET бере attempt_number=1
    attempt_row = (
        await db_session.execute(
            select(QuizAttempt).where(QuizAttempt.id == uuid.UUID(fail_data["id"]))
        )
    ).scalar_one()
    assert isinstance(attempt_row, QuizAttempt)
    attempt_row.attempted_at = datetime.now(UTC) - timedelta(
        seconds=settings.QUIZ_RETRY_COOLDOWN_SECONDS + 10
    )
    await db_session.commit()

    db_questions = list(
        (
            await db_session.execute(
                select(QuizQuestion)
                .where(QuizQuestion.module_id == html_m1.id)
                .order_by(QuizQuestion.order_index.asc(), QuizQuestion.id.asc())
            )
        )
        .scalars()
        .all()
    )
    expected_attempt_1_ids = [
        str(q.id)
        for q in select_quiz_questions_for_attempt(
            db_questions,
            sample_size=3,
            student_id=student.id,
            module_id=html_m1.id,
            attempt_number=1,
        )
    ]

    second_get = await async_client.get(
        f"/api/v1/modules/{html_m1.id}",
        headers=student_headers,
    )
    assert second_get.status_code == 200
    sample_1_ids = [item["id"] for item in second_get.json()["quiz_questions"]]
    assert len(sample_1_ids) == 3
    assert sample_1_ids == expected_attempt_1_ids

    # Успішна здача нової вибірки (attempt_number=1) -> 200, passed=True
    sample_1_teacher_objs = [teacher_by_id[q_id] for q_id in sample_1_ids]
    pass_answers = _build_answers_for_score(sample_1_teacher_objs, correct_target=3)
    pass_resp = await async_client.post(
        f"/api/v1/modules/{html_m1.id}/quiz/submit",
        headers=student_headers,
        json={"answers": pass_answers},
    )
    assert pass_resp.status_code == 200
    pass_data = pass_resp.json()
    assert pass_data["passed"] is True
    assert pass_data["correct_count"] == 3
    assert pass_data["total_questions"] == 3
    assert pass_data["practical_unlocked"] is True

    # 6. Якщо quiz_sample_size >= кількості питань або None -> видаються всі 6 питань у порядку
    clear_resp = await async_client.patch(
        f"/api/v1/modules/{html_m1.id}",
        headers=teacher_headers,
        json={"quiz_sample_size": None},
    )
    assert clear_resp.status_code == 200
    assert clear_resp.json()["quiz_sample_size"] is None
    assert len(clear_resp.json()["quiz_questions"]) == 6
