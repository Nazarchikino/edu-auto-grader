import { expect, test } from "@playwright/test";
import {
  ACCESS_TOKEN_STORAGE_KEY,
  E2E_CREDENTIALS,
  REFRESH_TOKEN_STORAGE_KEY,
  loginAs,
  logout,
} from "./helpers/auth";

test.describe("01. Автентифікація, JWT silent refresh та RBAC", () => {
  test("показує україномовну помилку при невірному паролі без падіння сторінки", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/login");
    await expect(page.getByTestId("login-form")).toBeVisible();

    await page
      .getByTestId("login-email-input")
      .fill(E2E_CREDENTIALS.student.email);
    await page
      .getByTestId("login-password-input")
      .fill("InvalidPassword999!");
    await page.getByTestId("login-submit-button").click();

    const errorAlert = page.getByTestId("login-error-alert");
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText(
      /Невірн|помилк|обліков|парол|спроб/i
    );
    await expect(page).toHaveURL(/\/login$/);
    expect(pageErrors).toEqual([]);
  });

  test("коректно перенаправляє адміністратора, викладача і студента після входу", async ({
    page,
  }) => {
    await loginAs(
      page,
      E2E_CREDENTIALS.admin.email,
      E2E_CREDENTIALS.admin.password,
      /\/admin\/users$/
    );
    await expect(page.getByTestId("admin-users-table")).toBeVisible();
    await logout(page);

    await loginAs(
      page,
      E2E_CREDENTIALS.teacher.email,
      E2E_CREDENTIALS.teacher.password,
      /\/teacher\/courses$/
    );
    await expect(page.getByTestId("course-modules-sidebar")).toBeVisible();
    await logout(page);

    await loginAs(
      page,
      E2E_CREDENTIALS.student.email,
      E2E_CREDENTIALS.student.password,
      /\/student\/courses$/
    );
    await expect(page.getByTestId("courses-list")).toBeVisible();
    await logout(page);
  });

  test("автоматично оновлює access JWT через silent refresh при простроченому токені", async ({
    page,
  }) => {
    await loginAs(
      page,
      E2E_CREDENTIALS.student.email,
      E2E_CREDENTIALS.student.password,
      /\/student\/courses$/
    );
    await expect(page.getByTestId("courses-list")).toBeVisible();

    const initialTokens = await page.evaluate(
      ([accessKey, refreshKey]) => ({
        access: window.localStorage.getItem(accessKey),
        refresh: window.localStorage.getItem(refreshKey),
      }),
      [ACCESS_TOKEN_STORAGE_KEY, REFRESH_TOKEN_STORAGE_KEY] as const
    );
    expect(initialTokens.access).toBeTruthy();
    expect(initialTokens.refresh).toBeTruthy();

    await page.evaluate(
      ([accessKey]) => {
        window.localStorage.setItem(accessKey, "expired.invalid.jwt");
      },
      [ACCESS_TOKEN_STORAGE_KEY] as const
    );

    const refreshResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/v1/auth/refresh") &&
        response.request().method() === "POST"
    );

    await page.reload();
    const refreshResponse = await refreshResponsePromise;
    expect(refreshResponse.status()).toBe(200);

    await expect(page).toHaveURL(/\/student\/courses$/);
    await expect(page.getByTestId("courses-list")).toBeVisible();

    const refreshedAccessToken = await page.evaluate(
      ([accessKey]) => window.localStorage.getItem(accessKey),
      [ACCESS_TOKEN_STORAGE_KEY] as const
    );
    expect(refreshedAccessToken).toBeTruthy();
    expect(refreshedAccessToken).not.toBe("expired.invalid.jwt");
  });

  test("блокує студенту доступ до /admin/users та /teacher/review-queue і очищує сесію при виході", async ({
    page,
  }) => {
    await loginAs(
      page,
      E2E_CREDENTIALS.student.email,
      E2E_CREDENTIALS.student.password,
      /\/student\/courses$/
    );
    await expect(page.getByTestId("courses-list")).toBeVisible();

    await page.goto("/admin/users");
    await expect(page.getByTestId("admin-users-table")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Доступ обмежено" })).toBeVisible();
    await page.getByRole("link", { name: "Перейти до робочого кабінету" }).click();
    await expect(page).toHaveURL(/\/student\/courses$/);

    await page.goto("/teacher/review-queue");
    await expect(page.getByTestId("review-queue-filters")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Доступ обмежено" })).toBeVisible();
    await page.getByRole("link", { name: "Перейти до робочого кабінету" }).click();
    await expect(page).toHaveURL(/\/student\/courses$/);

    await logout(page);

    const tokensAfterLogout = await page.evaluate(
      ([accessKey, refreshKey]) => ({
        access: window.localStorage.getItem(accessKey),
        refresh: window.localStorage.getItem(refreshKey),
      }),
      [ACCESS_TOKEN_STORAGE_KEY, REFRESH_TOKEN_STORAGE_KEY] as const
    );
    expect(tokensAfterLogout.access).toBeNull();
    expect(tokensAfterLogout.refresh).toBeNull();

    await page.goto("/student/courses");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByTestId("login-form")).toBeVisible();
  });
});
