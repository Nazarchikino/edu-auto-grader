import { expect, test } from "@playwright/test";
import { E2E_CREDENTIALS, loginAs } from "./helpers/auth";
import { ensureManualGradeAuditLogExists } from "./helpers/fixtures";

test.describe("04. Адміністратор: групи, курси, журнал аудиту і навчальний рік", () => {
  test("перевіряє керування групами, модалку курсів, аудит submission.manual_grade і прев'ю навчального року", async ({
    page,
    request,
  }) => {
    await ensureManualGradeAuditLogExists(request);

    await loginAs(
      page,
      E2E_CREDENTIALS.admin.email,
      E2E_CREDENTIALS.admin.password,
      /\/admin\/users$/
    );

    // 1. Користувачі та перемикання на вкладку академічних груп
    await expect(page.getByTestId("admin-users-tab-panel")).toBeVisible();
    await expect(page.getByTestId("admin-users-table")).toBeVisible();

    await page.getByTestId("admin-tab-groups").click();
    await expect(page.getByTestId("admin-groups-tab-panel")).toBeVisible();
    const groupsGrid = page.getByTestId("admin-groups-grid");
    await expect(groupsGrid).toBeVisible();

    const firstAssignButton = groupsGrid
      .locator('[data-testid^="admin-group-assign-courses-button-"]')
      .first();
    await expect(firstAssignButton).toBeVisible();
    await firstAssignButton.click();

    const assignModal = page.getByTestId("admin-assign-courses-modal");
    await expect(assignModal).toBeVisible();
    await expect(
      assignModal.getByTestId("admin-assign-course-checkbox-word")
    ).toBeVisible();
    await expect(
      assignModal.getByTestId("admin-assign-course-checkbox-excel")
    ).toBeVisible();
    await expect(
      assignModal.getByTestId("admin-assign-course-checkbox-access")
    ).toBeVisible();
    await expect(
      assignModal.getByTestId("admin-assign-course-checkbox-html")
    ).toBeVisible();

    // Закриваємо модалку без зміни даних робочих груп
    await assignModal.getByRole("button", { name: "Скасувати" }).click();
    await expect(assignModal).toHaveCount(0);

    // 2. Журнал аудиту: наявність реального запису submission.manual_grade
    await page
      .getByTestId("app-sidebar")
      .getByRole("link", { name: /Журнал аудиту/i })
      .click();
    await expect(page).toHaveURL(/\/admin\/audit-logs$/);
    await expect(page.getByTestId("audit-logs-filters")).toBeVisible();

    await page
      .locator("#audit-action-filter")
      .selectOption("submission.manual_grade");

    const auditTable = page.getByTestId("audit-logs-table");
    await expect(auditTable).toBeVisible();
    await expect(auditTable).toContainText("submission.manual_grade");
    await expect(auditTable).toContainText("Ручне оцінювання здачі");

    await auditTable
      .getByRole("button", { name: "Деталі" })
      .first()
      .click();
    await expect(auditTable.locator("pre").first()).toBeVisible();

    // 3. Навчальний рік: перевірка прев'ю та валідації фрази (БЕЗ запуску rollover!)
    await page
      .getByTestId("app-sidebar")
      .getByRole("link", { name: /Навчальний рік/i })
      .click();
    await expect(page).toHaveURL(/\/admin\/academic-year$/);

    const previewSection = page.getByTestId("academic-year-preview-section");
    await expect(previewSection).toBeVisible();
    await expect(previewSection).toContainText("Випускні групи 4-го курсу");
    await expect(previewSection).toContainText("Активні групи 1–3 курсів");

    const rolloverSection = page.getByTestId("academic-year-rollover-section");
    await expect(rolloverSection).toBeVisible();

    const confirmInput = page.getByTestId("academic-year-confirm-input");
    const submitRolloverBtn = page.getByTestId(
      "academic-year-rollover-submit-button"
    );

    await expect(submitRolloverBtn).toBeDisabled();
    await confirmInput.fill("НЕВІРНА ФРАЗА");
    await expect(submitRolloverBtn).toBeDisabled();

    // Перевіряємо точну фразу, але НЕ натискаємо кнопку підтвердження rollover
    await confirmInput.fill("ЗАВЕРШИТИ НАВЧАЛЬНИЙ РІК");
    await expect(submitRolloverBtn).toBeEnabled();
    await confirmInput.fill("");
    await expect(submitRolloverBtn).toBeDisabled();
  });
});
