import axios from "axios";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  AcademicGroupRead,
  GroupJournalRead,
  GroupPracticalDeadlineItemRead,
  SubmissionRead,
} from "../../../types/api";
import type {
  CourseRead,
  CourseSlug,
  PracticalFormat,
} from "../../../types/course";

export interface PracticalColumnMeta {
  practicalId: string;
  courseId: string;
  courseTitle: string;
  courseSlug: CourseSlug;
  moduleOrderIndex: number;
  moduleTitle: string;
  formatType: PracticalFormat | null;
  maxScore: number;
  needsRulesReview: boolean;
}

export interface DeadlineDraftRow {
  practical_id: string;
  module_order_index: number;
  module_title: string;
  practical_title: string;
  available_from: string;
  due_date: string;
  hard_deadline: string;
  max_attempts: string;
}

export interface JournalStats {
  totalStudents: number;
  totalCells: number;
  submittedCells: number;
  completionPercent: number;
  flaggedCells: number;
  avgStudentScore: number;
}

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

export function isoUtcToDateTimeLocal(isoString: string | null): string {
  if (isoString === null) {
    return "";
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  const yyyy = String(parsed.getFullYear());
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const dd = String(parsed.getDate()).padStart(2, "0");
  const hh = String(parsed.getHours()).padStart(2, "0");
  const min = String(parsed.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

export function dateTimeLocalToIsoUtc(localValue: string): string | null {
  const trimmed = localValue.trim();
  if (trimmed.length === 0) {
    return null;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

export function formatCompactPoints(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2).replace(/0$/, "");
}

export function getJournalCellScoreClasses(
  score: number,
  maxScore: number
): { scoreTextClass: string; cellAccentClass: string } {
  const ratioPercent = maxScore > 0 ? (score / maxScore) * 100 : 0;
  if (ratioPercent >= 80) {
    return {
      scoreTextClass: "text-emerald-700",
      cellAccentClass:
        "border-emerald-200 bg-emerald-50/40 hover:border-emerald-300 hover:bg-emerald-50/80",
    };
  }
  if (ratioPercent >= 60) {
    return {
      scoreTextClass: "text-blue-700",
      cellAccentClass:
        "border-blue-200 bg-blue-50/30 hover:border-blue-300 hover:bg-blue-50/70",
    };
  }
  if (ratioPercent >= 40) {
    return {
      scoreTextClass: "text-amber-700",
      cellAccentClass:
        "border-amber-200 bg-amber-50/40 hover:border-amber-300 hover:bg-amber-50/80",
    };
  }
  return {
    scoreTextClass: "text-rose-700",
    cellAccentClass:
      "border-rose-200 bg-rose-50/30 hover:border-rose-300 hover:bg-rose-50/70",
  };
}

export async function fetchAcademicGroups(): Promise<AcademicGroupRead[]> {
  const response = await apiClient.get<AcademicGroupRead[]>("/analytics/groups");
  return response.data;
}

export async function fetchJournalCourses(): Promise<CourseRead[]> {
  const response = await apiClient.get<CourseRead[]>("/courses");
  return response.data;
}

export async function fetchGroupJournal(
  groupId: string,
  courseId: string | null
): Promise<GroupJournalRead> {
  const params: Record<string, string> = {};
  if (courseId !== null && courseId !== "all") {
    params.course_id = courseId;
  }
  const response = await apiClient.get<GroupJournalRead>(
    `/analytics/groups/${groupId}/journal`,
    { params }
  );
  return response.data;
}

export async function fetchSubmissionDetail(
  submissionId: string
): Promise<SubmissionRead> {
  const response = await apiClient.get<SubmissionRead>(
    `/submissions/${submissionId}`
  );
  return response.data;
}

export async function fetchCourseGroupDeadlines(
  courseId: string,
  groupId: string
): Promise<GroupPracticalDeadlineItemRead[]> {
  const response = await apiClient.get<GroupPracticalDeadlineItemRead[]>(
    `/courses/${courseId}/groups/${groupId}/deadlines`
  );
  return response.data;
}

export function formatShortDate(isoString: string | null): string {
  if (isoString === null) {
    return "—";
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return parsed.toLocaleString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatExpiryDate(isoString: string | null): string | null {
  if (isoString === null) {
    return null;
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = parsed.getFullYear();
  return `${day}.${month}.${year}`;
}

function sanitizeDownloadFilename(rawName: string): string {
  const trimmed = rawName.trim().replace(/^["']|["']$/g, "");
  const baseName = trimmed.split(/[/\\]/).pop() ?? "";
  return baseName.trim();
}

export function parseFilenameFromContentDisposition(
  headerValue: unknown,
  fallbackFilename: string
): string {
  if (typeof headerValue !== "string" || headerValue.trim().length === 0) {
    return fallbackFilename;
  }

  const utf8Match = /filename\*\s*=\s*UTF-8''([^;\r\n]+)/i.exec(headerValue);
  if (utf8Match?.[1] !== undefined) {
    try {
      const decoded = sanitizeDownloadFilename(
        decodeURIComponent(utf8Match[1].trim())
      );
      if (decoded.length > 0) {
        return decoded;
      }
    } catch {
      // Якщо UTF-8 послідовність пошкоджена — переходимо до ASCII filename
    }
  }

  const asciiMatch = /filename\s*=\s*(?:"([^"]+)"|([^;\r\n]+))/i.exec(
    headerValue
  );
  const rawAscii = asciiMatch?.[1] ?? asciiMatch?.[2];
  if (rawAscii !== undefined) {
    const cleaned = sanitizeDownloadFilename(rawAscii);
    if (cleaned.length > 0) {
      return cleaned;
    }
  }

  return fallbackFilename;
}

function hasStringDetail(value: unknown): value is { detail: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "detail" in value &&
    typeof (value as Record<string, unknown>).detail === "string"
  );
}

export async function extractBlobApiErrorMessage(
  error: unknown,
  fallbackMessage: string
): Promise<string> {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data;
    if (responseData instanceof Blob) {
      try {
        const rawText = await responseData.text();
        const parsed: unknown = JSON.parse(rawText);
        if (hasStringDetail(parsed) && parsed.detail.trim().length > 0) {
          return parsed.detail.trim();
        }
      } catch {
        // Тіло помилки не є валідним JSON — використовуємо резервний текст
      }
    }
    if (error.response?.status === 403) {
      return "Недостатньо прав для завантаження цієї роботи студента.";
    }
    if (error.response?.status === 404) {
      return "Файл роботи видалено за терміном зберігання або відсутній на сервері.";
    }
  }
  return extractApiErrorMessage(error, fallbackMessage);
}
