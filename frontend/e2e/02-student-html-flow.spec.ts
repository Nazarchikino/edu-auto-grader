import { expect, test } from "@playwright/test";
import type { QuizQuestionTeacherRead } from "../src/types/course";
import { E2E_CREDENTIALS, apiLogin, loginAs } from "./helpers/auth";
import {
  buildValidHtmlModule1,
  createIsolatedE2EStudent,
  getHtmlModule1Context,
} from "./helpers/fixtures";

test.describe("02. Повний шлях студента в курсі HTML (тест-допуск → HtmlSandbox → заліковка)", () => {
  test("проходить тест-допуск, перевіряє 12-бальні критерії, локальний Monaco Editor і здачу в заліковці", async ({
    page,
    request,
  }) => {
    const teacherTokens = await apiLogin(
      request,
      E2E_CREDENTIALS.teacher.email,
      E2E_CREDENTIALS.teacher.password
    );
    const htmlModule1 = await getHtmlModule1Context(
      request,
      teacherTokens.access_token
    );
    const isolatedStudent = await createIsolatedE2EStudent(request, {
      prefix: "htmlflow",
      courseSlugs: ["html"],
    });

    const externalCdnRequests: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (
        url.includes("cdn.jsdelivr.net") ||
        url.includes("unpkg.com") ||
        url.includes("cdnjs.cloudflare.com")
      ) {
        externalCdnRequests.push(url);
      }
    });

    try {
      await loginAs(
        page,
        isolatedStudent.email,
        isolatedStudent.password,
        /\/student\/courses$/
      );

      await expect(page.getByTestId("courses-list")).toBeVisible();
      await expect(page.getByTestId("course-card-html")).toBeVisible();

      await page
        .getByTestId(`module-open-link-${htmlModule1.module.id}`)
        .click();
      await expect(page).toHaveURL(
        new RegExp(`/student/modules/${htmlModule1.module.id}$`)
      );
      await expect(page.getByTestId("module-lecture-section")).toBeVisible();

      // Проходження вхідного тесту-допуску через реальну UI-форму
      await page.getByTestId("module-tab-quiz").click();
      const quizForm = page.getByTestId("quiz-form");
      await expect(quizForm).toBeVisible();

      const teacherQuestionMap = new Map<string, QuizQuestionTeacherRead>(
        htmlModule1.teacherQuestions.map((question) => [question.id, question])
      );

      const renderedQuestionFieldsets = quizForm.locator(
        '[data-testid^="quiz-question-"]'
      );
      const renderedCount = await renderedQuestionFieldsets.count();
      expect(renderedCount).toBeGreaterThan(0);

      for (let i = 0; i < renderedCount; i += 1) {
        const fieldset = renderedQuestionFieldsets.nth(i);
        const testId = await fieldset.getAttribute("data-testid");
        expect(testId).toBeTruthy();

        const questionId = (testId ?? "").replace(/^quiz-question-/, "");
        const keyQuestion = teacherQuestionMap.get(questionId);
        expect(keyQuestion).toBeDefined();

        if (keyQuestion !== undefined) {
          const correctIndices =
            keyQuestion.question_type === "multiple" &&
            keyQuestion.correct_option_indices.length > 0
              ? keyQuestion.correct_option_indices
              : [keyQuestion.correct_option_index];

          for (const optionIndex of correctIndices) {
            await page
              .getByTestId(`quiz-option-${questionId}-${optionIndex}`)
              .click();
          }
        }
      }

      const quizSubmitBtn = page.getByTestId("quiz-submit-button");
      await expect(quizSubmitBtn).toBeEnabled();
      await quizSubmitBtn.click();

      const quizResultBanner = page.getByTestId("quiz-result-banner");
      await expect(quizResultBanner).toBeVisible();
      await expect(quizResultBanner).toContainText(
        /Тест-допуск успішно складено/i
      );

      // Перехід до розблокованої практичної роботи
      await page.getByRole("button", { name: "Відкрити практичну роботу" }).click();
      const practicalSection = page.getByTestId("module-practical-section");
      await expect(practicalSection).toBeVisible();

      // Перевірка україномовних критеріїв автоперевірки (10 + 2 = 12 б.)
      const criteriaCard = page.getByTestId("practical-criteria-card");
      await expect(criteriaCard).toBeVisible();
      await expect(criteriaCard).toContainText("Критерії автоперевірки");
      await expect(criteriaCard).toContainText(
        "Максимум: 12 б. (до 10 б. автоперевірка + до 2 б. творче завдання)"
      );
      await expect(criteriaCard).toContainText(
        "Творче завдання / додаткове оформлення"
      );

      // Перевірка локального завантаження HtmlSandbox + Monaco Editor (0 запитів до CDN)
      const htmlSandbox = page.getByTestId("html-sandbox");
      await expect(htmlSandbox).toBeVisible();
      const monacoEditor = htmlSandbox.locator(".monaco-editor");
      await expect(monacoEditor).toBeVisible({ timeout: 20_000 });
      expect(externalCdnRequests).toEqual([]);

      // Введення валідного HTML5-коду у Monaco Editor і перевірка живого прев'ю
      const validHtml = buildValidHtmlModule1(isolatedStudent.runTag);
      await monacoEditor.locator(".view-lines").click();
      const selectAllShortcut =
        process.platform === "darwin" ? "Meta+A" : "Control+A";
      await page.keyboard.press(selectAllShortcut);
      await page.keyboard.press("Backspace");
      await page.keyboard.insertText(validHtml);

      const previewIframe = htmlSandbox.locator('iframe[sandbox=""]');
      await expect(previewIframe).toHaveAttribute(
        "srcdoc",
        new RegExp(isolatedStudent.runTag)
      );
      expect(externalCdnRequests).toEqual([]);

      // Здача роботи на серверну автоперевірку DOM
      const submitHtmlBtn = page.getByTestId("html-sandbox-submit-button");
      await expect(submitHtmlBtn).toBeEnabled();
      await submitHtmlBtn.click();

      const submissionResult = page.getByTestId("practical-submission-result");
      await expect(submissionResult).toBeVisible();
      await expect(submissionResult).toContainText(
        "Результат автоперевірки: 10.0 / 12.0 б."
      );
      await expect(submissionResult).toContainText("Авторство підтверджено");

      // Перевірка запису здачі у заліковій книжці студента
      await page
        .getByTestId("app-sidebar")
        .getByRole("link", { name: /Залікова книжка/i })
        .click();
      await expect(page).toHaveURL(/\/student\/gradebook$/);

      const historyList = page.getByTestId("submission-history-list");
      await expect(historyList).toBeVisible();
      await expect(historyList).toContainText("10.0/12");
      await expect(page.getByTestId("gradebook-curriculum-section")).toBeVisible();
    } finally {
      await isolatedStudent.cleanup();
    }
  });
});
