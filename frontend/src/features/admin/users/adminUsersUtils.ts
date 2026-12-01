import apiClient from "../../../api/client";
import {
  ACADEMIC_COURSE_YEARS,
  type AcademicCourseYear,
  type AcademicGroupRead,
  type StudentImportResponse,
  type UserRead,
  type UserRole,
} from "../../../types/api";
import type { CourseRead, CourseSlug } from "../../../types/course";

export type AdminTab = "users" | "groups";
export type RoleFilter = "all" | UserRole;
export type GroupFilter = "all" | "unassigned" | string;
export type CourseYearFilter = "all" | AcademicCourseYear;

export interface FeedbackBanner {
  type: "success" | "error";
  text: string;
}

export interface UserModalState {
  mode: "create" | "edit";
  targetUser: UserRead | null;
  defaultRole?: UserRole;
}

export interface GroupModalState {
  mode: "create" | "edit";
  targetGroup: AcademicGroupRead | null;
}

export interface DeleteTarget {
  kind: "user" | "group";
  id: string;
  title: string;
  description: string;
  warning?: string;
}

export interface SpecialtySummary {
  specialty: string;
  groupCount: number;
  studentCount: number;
}

export const ROLE_META: Record<
  UserRole,
  { label: string; pluralLabel: string; badgeClass: string }
> = {
  student: {
    label: "Студент",
    pluralLabel: "Студенти",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
  },
  teacher: {
    label: "Викладач",
    pluralLabel: "Викладачі",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  admin: {
    label: "Адміністратор",
    pluralLabel: "Адміністратори",
    badgeClass: "border-purple-200 bg-purple-50 text-purple-700",
  },
};

export const COURSE_YEARS: readonly AcademicCourseYear[] =
  ACADEMIC_COURSE_YEARS;

export const COURSE_SLUG_BADGES: Record<
  CourseSlug,
  { shortLabel: string; badgeClass: string }
> = {
  word: {
    shortLabel: "Word",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
  },
  excel: {
    shortLabel: "Excel",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  access: {
    shortLabel: "Access",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  html: {
    shortLabel: "HTML5",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-700",
  },
};

export const VARIANT_FORMULA_NOTE =
  "Індивідуальний варіант кожної практичної роботи обчислюється автоматично за номером у списку: ((№ - 1) mod K) + 1";

export function isAcademicCourseYear(
  value: number
): value is AcademicCourseYear {
  return (ACADEMIC_COURSE_YEARS as readonly number[]).includes(value);
}

export async function fetchAdminUsers(): Promise<UserRead[]> {
  const response = await apiClient.get<UserRead[]>("/admin/users");
  return response.data;
}

export async function fetchAdminGroups(): Promise<AcademicGroupRead[]> {
  const response = await apiClient.get<AcademicGroupRead[]>("/admin/groups");
  return response.data;
}

export async function fetchAdminCourses(): Promise<CourseRead[]> {
  const response = await apiClient.get<CourseRead[]>("/courses");
  return response.data;
}

export async function importStudentsFile(
  groupId: string,
  file: File
): Promise<StudentImportResponse> {
  const formData = new FormData();
  formData.append("group_id", groupId);
  formData.append("file", file);
  const response = await apiClient.post<StudentImportResponse>(
    "/admin/users/import",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 60000,
    }
  );
  return response.data;
}

export function isSupportedImportFileName(fileName: string): boolean {
  const normalized = fileName.trim().toLowerCase();
  return normalized.endsWith(".docx") || normalized.endsWith(".txt");
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} Б`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} КБ`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
}

export function buildCredentialsReportText(
  report: StudentImportResponse
): string {
  const generatedAt = new Date().toLocaleString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const lines: string[] = [
    "ЗВІТ ОБЛІКОВИХ ДАНИХ СТУДЕНТІВ (Edu Auto Grader)",
    `Академічна група: ${report.group_code}`,
    `Дата імпорту: ${generatedAt}`,
    `Створено студентів: ${report.created_count}`,
    `Пропущено записів: ${report.skipped_count}`,
    `Примітка: ${VARIANT_FORMULA_NOTE}`,
    "========================================================================================",
    "№ у списку | ПІБ | E-mail | Пароль",
    "----------------------------------------------------------------------------------------",
  ];

  if (report.created.length === 0) {
    lines.push("Нових студентів не створено.");
  } else {
    for (const item of report.created) {
      lines.push(
        `${item.list_number} | ${item.full_name} | ${item.email} | ${item.temp_password}`
      );
    }
  }

  if (report.skipped.length > 0) {
    lines.push(
      "",
      "ПРОПУЩЕНІ ЗАПИСИ ТА ПОМИЛКИ:",
      "----------------------------------------------------------------------------------------"
    );
    for (const skipped of report.skipped) {
      const identityParts = [
        skipped.full_name ?? "без ПІБ",
        skipped.email !== null ? `<${skipped.email}>` : null,
      ].filter((part): part is string => part !== null);
      lines.push(
        `Рядок #${skipped.row_number} | ${identityParts.join(" ")} | ${skipped.reason}`
      );
    }
  }

  return `${lines.join("\r\n")}\r\n`;
}

export function downloadCredentialsReportTxt(
  report: StudentImportResponse
): void {
  const reportText = buildCredentialsReportText(report);
  const blob = new Blob([`\uFEFF${reportText}`], {
    type: "text/plain;charset=utf-8",
  });
  const url = window.URL.createObjectURL(blob);
  const safeGroupCode = report.group_code
    .trim()
    .replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ0-9_-]+/g, "_");
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement("a");
  link.href = url;
  link.download = `students_credentials_${safeGroupCode || "group"}_${dateStamp}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function formatRegistrationDate(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return parsed.toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}
