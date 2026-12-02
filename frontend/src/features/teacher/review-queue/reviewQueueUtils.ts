import axios from "axios";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  AcademicGroupRead,
  ReviewQueueFilterMode,
  ReviewQueueResponse,
} from "../../../types/api";
import type { CourseRead, PracticalFormat } from "../../../types/course";

export const REVIEW_QUEUE_PAGE_LIMIT = 50;

export const COMMENT_TEMPLATES: readonly string[] = [
  "Творче завдання виконано відмінно",
  "Доопрацюйте за зауваженнями автоперевірки",
  "Ознаки списування — потрібен захист",
];

export interface FilterTabMeta {
  mode: ReviewQueueFilterMode;
  label: string;
  activeClass: string;
  badgeClass: string;
}

export const FILTER_TABS: readonly FilterTabMeta[] = [
  {
    mode: "unreviewed",
    label: "Неперевірені",
    activeClass: "border-blue-600 bg-blue-600 text-white",
    badgeClass: "bg-blue-100 text-blue-800",
  },
  {
    mode: "plagiarism",
    label: "Плагіат",
    activeClass: "border-rose-600 bg-rose-600 text-white",
    badgeClass: "bg-rose-100 text-rose-800",
  },
  {
    mode: "needs_manual_review",
    label: "Очікують творчої оцінки / перевірки",
    activeClass: "border-indigo-600 bg-indigo-600 text-white",
    badgeClass: "bg-indigo-100 text-indigo-800",
  },
  {
    mode: "late",
    label: "Із запізненням",
    activeClass: "border-amber-600 bg-amber-600 text-white",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  {
    mode: "all",
    label: "Усі",
    activeClass: "border-slate-900 bg-slate-900 text-white",
    badgeClass: "bg-slate-200 text-slate-800",
  },
];

export const FORMAT_LABELS: Record<
  PracticalFormat,
  { label: string; className: string }
> = {
  docx: {
    label: ".DOCX",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  xlsx: {
    label: ".XLSX",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  accdb: {
    label: ".ACCDB",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  html: {
    label: "HTML5",
    className: "border-violet-200 bg-violet-50 text-violet-700",
  },
};

export function formatReviewDateTime(isoString: string | null): string {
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
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatReviewExpiryDate(isoString: string | null): string | null {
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

export function formatReviewPoints(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2).replace(/0$/, "");
}

function sanitizeDownloadFilename(rawName: string): string {
  const trimmed = rawName.trim().replace(/^["']|["']$/g, "");
  const baseName = trimmed.split(/[/\\]/).pop() ?? "";
  return baseName.trim();
}

export function parseReviewFilenameFromDisposition(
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
      // Переходимо до ASCII-імені файлу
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

export async function extractReviewBlobError(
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
        // Невалідний JSON — використовуємо резервний текст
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

export async function fetchReviewQueueCourses(): Promise<CourseRead[]> {
  const response = await apiClient.get<CourseRead[]>("/courses");
  return response.data;
}

export async function fetchReviewQueueGroups(): Promise<AcademicGroupRead[]> {
  const response = await apiClient.get<AcademicGroupRead[]>("/analytics/groups");
  return response.data;
}

export async function fetchReviewQueue(params: {
  filterMode: ReviewQueueFilterMode;
  courseId: string;
  groupId: string;
  includeArchived: boolean;
  limit: number;
  offset: number;
}): Promise<ReviewQueueResponse> {
  const queryParams: Record<string, string | number | boolean> = {
    filter_mode: params.filterMode,
    include_archived: params.includeArchived,
    limit: params.limit,
    offset: params.offset,
  };
  if (params.courseId !== "all") {
    queryParams.course_id = params.courseId;
  }
  if (params.groupId !== "all") {
    queryParams.group_id = params.groupId;
  }

  const response = await apiClient.get<ReviewQueueResponse>(
    "/submissions/review-queue",
    { params: queryParams }
  );
  return response.data;
}
