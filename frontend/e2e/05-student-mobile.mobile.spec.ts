import { expect, test, type Page } from "@playwright/test";
import { E2E_CREDENTIALS, apiLogin, loginAs } from "./helpers/auth";
import {
  buildValidHtmlModule1,
  createIsolatedE2EStudent,
  getHtmlModule1Context,
  passModuleQuizViaApi,
  submitHtmlPracticalViaApi,
} from "./helpers/fixtures";

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Виявлено горизонтальне переповнення: scrollWidth=${metrics.scrollWidth}, clientWidth=${metrics.clientWidth}`
  ).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

test.describe("05. Мобільна адаптація кабінету студента (390×844)", () => {
  test("перевіряє мобільне меню-drawer, відсутність горизонтального скролу, лекцію, критерії та заліковку", async ({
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
      prefix: "mobile",
      courseSlugs: ["html"],
    });

    try {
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
      await submitHtmlPracticalViaApi(
        request,
        studentTokens.access_token,
        htmlModule1.practicalId,
        buildValidHtmlModule1(isolatedStudent.runTag)
      );

      // 1. Вхід студента на мобільному екрані (390×844)
      await loginAs(
        page,
        isolatedStudent.email,
        isolatedStudent.password,
        /\/student\/courses$/
      );
      await expect(page.getByTestId("courses-list")).toBeVisible();
      await expectNoHorizontalOverflow(page);

      // 2. Відкриття та закриття мобільного меню-drawer
      const menuButton = page.getByTestId("mobile-menu-button");
      const sidebar = page.getByTestId("app-sidebar");
      await expect(menuButton).toBeVisible();
      await expect(sidebar).toHaveClass(/-translate-x-full/);

      await menuButton.click();
      await expect(page.getByTestId("sidebar-overlay")).toBeVisible();
      await expect(sidebar).toHaveClass(/translate-x-0/);

      await page.getByTestId("sidebar-close-button").click();
      await expect(page.getByTestId("sidebar-overlay")).toHaveCount(0);
      await expect(sidebar).toHaveClass(/-translate-x-full/);

      // 3. Перехід у модуль курсу: лекція, критерії автоперевірки та мобільні вкладки пісочниці
      await page
        .getByTestId(`module-open-link-${htmlModule1.module.id}`)
        .click();
      await expect(page).toHaveURL(
        new RegExp(`/student/modules/${htmlModule1.module.id}$`)
      );

      const lectureSection = page.getByTestId("module-lecture-section");
      await expect(lectureSection).toBeVisible();
      await expect(lectureSection).toContainText("HTML5");
      await expectNoHorizontalOverflow(page);

      await page.getByTestId("module-tab-practical").click();
      const criteriaCard = page.getByTestId("practical-criteria-card");
      await expect(criteriaCard).toBeVisible();
      await expect(criteriaCard).toContainText("Критерії автоперевірки");
      await expect(criteriaCard).toContainText("12 б.");

      // Перевірка мобільних вкладок HtmlSandbox («Код» / «Результат»)
      const htmlSandbox = page.getByTestId("html-sandbox");
      await expect(htmlSandbox).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("html-sandbox-tab-editor")).toBeVisible();
      const previewTab = page.getByTestId("html-sandbox-tab-preview");
      await expect(previewTab).toBeVisible();
      await previewTab.click();
      await expect(previewTab).toHaveAttribute("aria-selected", "true");
      await expectNoHorizontalOverflow(page);

      // 4. Перехід у залікову книжку через мобільний drawer
      await menuButton.click();
      await expect(page.getByTestId("sidebar-overlay")).toBeVisible();
      await sidebar.getByRole("link", { name: /Залікова книжка/i }).click();

      await expect(page).toHaveURL(/\/student\/gradebook$/);
      await expect(page.getByTestId("sidebar-overlay")).toHaveCount(0);
      await expect(page.getByTestId("submission-history-list")).toBeVisible();
      await expect(
        page.getByTestId("gradebook-curriculum-section")
      ).toBeVisible();
      await expectNoHorizontalOverflow(page);
    } finally {
      await isolatedStudent.cleanup();
    }
  });
});
