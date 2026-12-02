import { expect, type APIRequestContext, type Page } from "@playwright/test";
import type { TokenResponse, UserRead } from "../../src/types/api";

export const ACCESS_TOKEN_STORAGE_KEY = "edu_auto_grader_access_token";
export const REFRESH_TOKEN_STORAGE_KEY = "edu_auto_grader_refresh_token";

export interface RoleCredentials {
  readonly email: string;
  readonly password: string;
}

function readEnvOrDefault(envKey: string, fallback: string): string {
  const raw = process.env[envKey];
  if (typeof raw === "string" && raw.trim().length > 0) {
    return raw.trim();
  }
  return fallback;
}

export const E2E_CREDENTIALS: Readonly<
  Record<"admin" | "teacher" | "student", RoleCredentials>
> = {
  admin: {
    email: readEnvOrDefault("E2E_ADMIN_EMAIL", "admin@kpefk.lcloud.in.ua"),
    password: readEnvOrDefault("E2E_ADMIN_PASSWORD", "Admin123!"),
  },
  teacher: {
    email: readEnvOrDefault("E2E_TEACHER_EMAIL", "teacher@kpefk.lcloud.in.ua"),
    password: readEnvOrDefault("E2E_TEACHER_PASSWORD", "Teacher123!"),
  },
  student: {
    email: readEnvOrDefault("E2E_STUDENT_EMAIL", "student1@kpefk.lcloud.in.ua"),
    password: readEnvOrDefault("E2E_STUDENT_PASSWORD", "Student123!"),
  },
};

export function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const customApiBase = process.env.E2E_API_BASE_URL?.trim();
  if (customApiBase !== undefined && customApiBase.length > 0) {
    return `${customApiBase.replace(/\/+$/, "")}${normalizedPath}`;
  }
  return `/api/v1${normalizedPath}`;
}

export function authHeaders(accessToken: string): Record<string, string> {
  return {
    Authorization: `Bearer ${accessToken}`,
  };
}

export async function apiLogin(
  request: APIRequestContext,
  email: string,
  password: string
): Promise<TokenResponse> {
  const response = await request.post(resolveApiUrl("/auth/login"), {
    data: { email, password },
  });
  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `API login failed for '${email}' (${response.status()}): ${bodyText}`
    );
  }
  return (await response.json()) as TokenResponse;
}

export async function apiGetMe(
  request: APIRequestContext,
  accessToken: string
): Promise<UserRead> {
  const response = await request.get(resolveApiUrl("/auth/me"), {
    headers: authHeaders(accessToken),
  });
  if (!response.ok()) {
    const bodyText = await response.text();
    throw new Error(
      `GET /auth/me failed (${response.status()}): ${bodyText}`
    );
  }
  return (await response.json()) as UserRead;
}

export async function loginAs(
  page: Page,
  email: string,
  password: string,
  expectedUrlPattern?: RegExp
): Promise<void> {
  await page.goto("/login");
  await expect(page.getByTestId("login-form")).toBeVisible();
  await page.getByTestId("login-email-input").fill(email);
  await page.getByTestId("login-password-input").fill(password);
  await page.getByTestId("login-submit-button").click();

  if (expectedUrlPattern !== undefined) {
    await expect(page).toHaveURL(expectedUrlPattern);
  } else {
    await expect(page).not.toHaveURL(/\/login$/);
  }
}

export async function logout(page: Page): Promise<void> {
  await page.getByTestId("logout-button").click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByTestId("login-form")).toBeVisible();
}
