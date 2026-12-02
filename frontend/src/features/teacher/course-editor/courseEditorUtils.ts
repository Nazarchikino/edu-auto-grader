import type { ComponentType } from "react";
import axios from "axios";
import { Code2, Database, FileSpreadsheet, FileText } from "lucide-react";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  CourseRead,
  CourseSlug,
  ModuleDetailRead,
  PracticalTeacherRead,
  QuizQuestionTeacherRead,
} from "../../../types/course";
import type { PracticalFormat } from "../../../types/grading";

export type EditorTab = "lecture" | "quiz" | "practical";

export interface FeedbackBanner {
  type: "success" | "error";
  text: string;
}

export interface DisciplineMeta {
  label: string;
  shortLabel: string;
  defaultFormat: PracticalFormat;
  icon: ComponentType<{ className?: string }>;
  badgeClass: string;
}

export const DISCIPLINE_META: Record<CourseSlug, DisciplineMeta> = {
  word: {
    label: "Microsoft Word",
    shortLabel: "Word (.docx)",
    defaultFormat: "docx",
    icon: FileText,
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
  },
  excel: {
    label: "Microsoft Excel",
    shortLabel: "Excel (.xlsx)",
    defaultFormat: "xlsx",
    icon: FileSpreadsheet,
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  access: {
    label: "Microsoft Access",
    shortLabel: "Access (.accdb)",
    defaultFormat: "accdb",
    icon: Database,
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  html: {
    label: "HTML5 & DOM",
    shortLabel: "HTML5",
    defaultFormat: "html",
    icon: Code2,
    badgeClass: "border-violet-200 bg-violet-50 text-violet-700",
  },
};

export const FORMAT_LABELS: Record<PracticalFormat, string> = {
  docx: "Microsoft Word (.docx)",
  xlsx: "Microsoft Excel (.xlsx)",
  accdb: "Microsoft Access (.accdb)",
  html: "HTML5 & DOM (Пісочниця)",
};

export interface VariantDraft {
  variant_number: number;
  title: string;
  task_description: string;
  parametersJson: string;
}

export type CourseDeleteTarget =
  | {
      kind: "module";
      courseId: string;
      moduleId: string;
      orderIndex: number;
      title: string;
      practicalId: string | null;
      hasPractical: boolean;
    }
  | {
      kind: "practical";
      courseId: string;
      moduleId: string;
      practicalId: string;
      title: string;
      moduleTitle: string;
    };

export const ALLOWED_MEDIA_IMAGE_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
] as const;

export const MAX_MEDIA_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_TEMPLATE_FILE_ACCEPT =
  ".docx,.xlsx,.accdb,.zip,.txt,.csv";

export async function fetchEditorCourses(): Promise<CourseRead[]> {
  const response = await apiClient.get<CourseRead[]>("/courses");
  return response.data;
}

export async function fetchModuleDetail(
  moduleId: string
): Promise<ModuleDetailRead> {
  const response = await apiClient.get<ModuleDetailRead>(
    `/modules/${moduleId}`
  );
  return response.data;
}

export async function fetchModuleQuizQuestions(
  moduleId: string
): Promise<QuizQuestionTeacherRead[]> {
  const response = await apiClient.get<QuizQuestionTeacherRead[]>(
    `/modules/${moduleId}/quiz/questions`
  );
  return response.data;
}

export async function fetchPracticalTeacher(
  practicalId: string
): Promise<PracticalTeacherRead> {
  const response = await apiClient.get<PracticalTeacherRead>(
    `/practicals/${practicalId}/teacher`
  );
  return response.data;
}

export async function deleteModuleById(moduleId: string): Promise<void> {
  await apiClient.delete(`/modules/${moduleId}`);
}

export async function deletePracticalById(practicalId: string): Promise<void> {
  await apiClient.delete(`/practicals/${practicalId}`);
}

export function parseOptionalQuizSampleSize(
  rawValue: string
): { valid: true; value: number | null } | { valid: false; error: string } {
  const trimmed = rawValue.trim();
  if (trimmed.length === 0) {
    return { valid: true, value: null };
  }
  if (!/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      error:
        "Кількість питань у вибірці тесту має бути цілим числом ≥ 1 або порожнім полем (усі питання модуля).",
    };
  }
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return {
      valid: false,
      error:
        "Кількість питань у вибірці тесту має бути щонайменше 1 або порожнім полем (усі питання модуля).",
    };
  }
  return { valid: true, value: parsed };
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
        // Тіло помилки не є валідним JSON
      }
    }
  }
  return extractApiErrorMessage(error, fallbackMessage);
}
