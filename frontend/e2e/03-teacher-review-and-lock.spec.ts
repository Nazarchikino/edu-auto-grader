import { expect, test } from "@playwright/test";
import type { SubmissionRead } from "../src/types/api";
import {
  E2E_CREDENTIALS,
  apiGetMe,
  apiLogin,
  authHeaders,
  loginAs,
  logout,
  resolveApiUrl,
} from "./helpers/auth";
import {
  type IsolatedStudentFixture,
  buildValidHtmlModule1,
  createIsolatedE2EStudent,
  getHtmlModule1Context,
  passModuleQuizViaApi,
  submitHtmlPracticalViaApi,
  updateCourseTeacherViaApi,
} from "./helpers/fixtures";

test.describe("03. Викладач: «Очима студента», Dry-Run тестер та черга перевірки (10+2=12 і lock)", () => {
  test("перевіряє preview-режим, Dry-Run без запису в БД, бонус +2 б. і блокування повторної здачі", async ({
    page,
    request,
  }) => {
    const adminTokens = await apiLogin(
      request,
      E2E_CREDENTIALS.admin.email,
      E2E_CREDENTIALS.admin.password
    );
    const teacherTokens = await apiLogin(
      request,
      E2E_CREDENTIALS.teacher.email,
      E2E_CREDENTIALS.teacher.password
    );
    const teacherUser = await apiGetMe(request, teacherTokens.access_token);
    const htmlModule1 = await getHtmlModule1Context(
      request,
      adminTokens.access_token
    );
    const originalTeacherId = htmlModule1.teacherId;

    let reassignedCourseOwner = false;
    let isolatedStudentForCleanup: IsolatedStudentFixture | null = null;

    try {
      if (originalTeacherId !== teacherUser.id) {
        await updateCourseTeacherViaApi(
          request,
          adminTokens.access_token,
          htmlModule1.course.id,
          teacherUser.id
        );
        reassignedCourseOwner = true;
      }

      const isolatedStudent = await createIsolatedE2EStudent(request, {
        prefix: "review",
        courseSlugs: ["html"],
      });
      isolatedStudentForCleanup = isolatedStudent;
      // Підготовка свіжої здачі ізольованого студента через API
      const studentTokens = await apiLogin(
        request,
        isolatedStudent.email,
        isolatedStudent.password
      );
      await passModuleQuizViaApi(
        request,
        studentTokens.access_token,
        htmlModule1.module.id,
        htmlModule1.teacherQuestions
      );
      const submission = await submitHtmlPracticalViaApi(
        request,
        studentTokens.access_token,
        htmlModule1.practicalId,
        buildValidHtmlModule1(isolatedStudent.runTag)
      );
      expect(submission.auto_score).toBe(10);

      // 1. Вхід викладача у конструктор курсів і перехід у режим «Очима студента» (T6.17)
      await loginAs(
        page,
        E2E_CREDENTIALS.teacher.email,
        E2E_CREDENTIALS.teacher.password,
        /\/teacher\/courses$/
      );

      await page.getByRole("tab", { name: /HTML5/i }).click();
      await expect(page.getByTestId("course-modules-sidebar")).toBeVisible();
      const previewLink = page.getByTestId("course-editor-preview-link");
      await expect(previewLink).toHaveAttribute(
        "href",
        new RegExp(`/teacher/courses/${htmlModule1.course.id}/modules/.+/preview$`)
      );
      await previewLink.click();

      await expect(page).toHaveURL(
        /\/teacher\/courses\/.+\/modules\/.+\/preview$/
      );
      await expect(page.getByTestId("student-preview-banner")).toBeVisible();

      await page.locator("#preview-variant-select").selectOption("2");
      await page.getByTestId("module-tab-practical").click();
      await expect(page.getByTestId("module-practical-section")).toContainText(
        "Індивідуальний варіант №2"
      );

      // 2. Dry-Run перевірка HTML-коду у RuleBuilderPage без запису в журнал
      await page.goto(
        `/teacher/rules?practicalId=${htmlModule1.practicalId}`
      );
      await expect(page.getByTestId("rule-list-editor")).toBeVisible();
      const dryRunPanel = page.getByTestId("rule-dry-run-panel");
      await expect(dryRunPanel).toBeVisible();

      await page
        .getByTestId("rule-dry-run-html-textarea")
        .fill(buildValidHtmlModule1(`dryrun-${isolatedStudent.runTag}`));
      await page.getByTestId("rule-dry-run-run-button").click();

      const dryRunResult = page.getByLabel(
        "Результат тестової перевірки Dry-Run"
      );
      await expect(dryRunResult).toBeVisible();
      await expect(dryRunResult).toContainText("Dry-Run (без запису в БД)");
      await expect(dryRunResult).toContainText("Автооцінка: 10 / 10 б.");

      // Переконуємося через API, що Dry-Run не створив додаткових здач
      const submissionsAfterDryRunResp = await request.get(
        resolveApiUrl(
          `/submissions?practical_id=${htmlModule1.practicalId}&student_id=${isolatedStudent.student.id}`
        ),
        { headers: authHeaders(teacherTokens.access_token) }
      );
      expect(submissionsAfterDryRunResp.ok()).toBeTruthy();
      const submissionsAfterDryRun =
        (await submissionsAfterDryRunResp.json()) as SubmissionRead[];
      expect(submissionsAfterDryRun).toHaveLength(1);

      // 3. Черга здач: нарахування +2 б. за творче, коментар та lock_resubmission
      await page.goto("/teacher/review-queue");
      await expect(page.getByTestId("review-queue-filters")).toBeVisible();

      await page
        .getByLabel("Фільтр за групою")
        .selectOption(isolatedStudent.group.id);

      const queueItem = page.getByTestId(
        `review-queue-item-${submission.id}`
      );
      await expect(queueItem).toBeVisible();
      await queueItem.click();

      const inspectionPanel = page.getByTestId("review-inspection-panel");
      await expect(inspectionPanel).toBeVisible();
      await expect(inspectionPanel).toContainText(
        isolatedStudent.student.full_name
      );

      await page.getByTestId("review-bonus-2-button").click();
      await expect(page.locator("#queue-final-score")).toHaveValue("12.0");

      const teacherComment = `Чудове творче оформлення (${isolatedStudent.runTag})`;
      await page.locator("#queue-teacher-comment").fill(teacherComment);

      const lockCheckbox = page.getByTestId(
        "review-lock-resubmission-checkbox"
      );
      await expect(lockCheckbox).toBeChecked();

      await page.getByTestId("review-save-grade-button").click();

      await expect(page.getByTestId("review-queue-filters")).toContainText(
        "12.0 б."
      );

      // Перевірка збереження оцінки 12.0 і прапорця блокування на сервері
      const gradedResp = await request.get(
        resolveApiUrl(`/submissions/${submission.id}`),
        { headers: authHeaders(teacherTokens.access_token) }
      );
      expect(gradedResp.ok()).toBeTruthy();
      const gradedSubmission = (await gradedResp.json()) as SubmissionRead;
      expect(gradedSubmission.final_score).toBe(12);
      expect(gradedSubmission.is_resubmission_locked).toBe(true);
      expect(gradedSubmission.teacher_comment).toBe(teacherComment);

      // 4. Студент бачить підсумковий бал 12.0 і заблоковану повторну здачу
      await logout(page);
      await loginAs(
        page,
        isolatedStudent.email,
        isolatedStudent.password,
        /\/student\/courses$/
      );

      const moduleCard = page.getByTestId(
        `module-card-${htmlModule1.module.id}`
      );
      await expect(moduleCard).toContainText("12.0 / 12 б.");
      await expect(moduleCard).toContainText("Оцінку затверджено");

      await page.goto(`/student/modules/${htmlModule1.module.id}`);
      await page.getByTestId("module-tab-practical").click();

      await expect(page.getByTestId("module-practical-section")).toContainText(
        "Ваш найкращий бал: 12.0 / 12.0"
      );
      const deadlineBanner = page.getByTestId("practical-deadline-banner");
      await expect(deadlineBanner).toBeVisible();
      await expect(deadlineBanner).toContainText(
        "Оцінку затверджено викладачем"
      );

      const submissionZone = page.getByTestId("practical-submission-zone");
      await expect(submissionZone).toContainText(
        "Оцінку затверджено викладачем"
      );
      await expect(page.getByTestId("html-sandbox")).toHaveCount(0);
    } finally {
      try {
        if (isolatedStudentForCleanup !== null) {
          await isolatedStudentForCleanup.cleanup();
        }
      } finally {
        if (reassignedCourseOwner) {
          const freshAdminTokens = await apiLogin(
            request,
            E2E_CREDENTIALS.admin.email,
            E2E_CREDENTIALS.admin.password
          );
          await updateCourseTeacherViaApi(
            request,
            freshAdminTokens.access_token,
            htmlModule1.course.id,
            originalTeacherId
          );
        }
      }
    }
  });
});
