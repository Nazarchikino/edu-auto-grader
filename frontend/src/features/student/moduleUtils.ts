import axios from "axios";
import apiClient from "../../api/client";
import { extractApiErrorMessage } from "../../context/AuthContext";
import type {
  DryRunGradingResponse,
  ErrorResponse,
  HtmlDryRunRequest,
  HtmlSubmissionRequest,
  SubmissionRead,
} from "../../types/api";
import type {
  ModuleDetailRead,
  PracticalDeadlineStatus,
  PracticalFormat,
  PracticalStudentRead,
  QuizSubmitRequest,
  QuizSubmitResponse,
  StudentDeadlineInfoRead,
} from "../../types/course";

export type ModuleSectionTab = "lecture" | "quiz" | "practical";
export type BinaryPracticalFormat = Exclude<PracticalFormat, "html">;

export interface FileUploadFormatMeta {
  extension: string;
  acceptAttr: string;
  applicationLabel: string;
  hintText: string;
}

export interface ShuffledQuizOption {
  text: string;
  originalIndex: number;
}

export const DEADLINE_STATUS_META: Record<
  PracticalDeadlineStatus,
  { label: string; badgeClass: string; bannerClass: string }
> = {
  open: {
    label: "Прийом відкрито",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    bannerClass: "border-sky-200 bg-sky-50/70 text-sky-950",
  },
  late_allowed: {
    label: "Прострочено (здача дозволена)",
    badgeClass: "border-amber-300 bg-amber-100 text-amber-900",
    bannerClass: "border-amber-300 bg-amber-50 text-amber-950",
  },
  not_opened: {
    label: "Ще не відкрито",
    badgeClass: "border-slate-300 bg-slate-100 text-slate-700",
    bannerClass: "border-slate-300 bg-slate-50 text-slate-900",
  },
  closed: {
    label: "Прийом закрито",
    badgeClass: "border-rose-300 bg-rose-100 text-rose-800",
    bannerClass: "border-rose-200 bg-rose-50 text-rose-950",
  },
  locked_by_teacher: {
    label: "Оцінку затверджено викладачем",
    badgeClass: "border-slate-300 bg-slate-200 text-slate-800",
    bannerClass: "border-slate-300 bg-slate-100/90 text-slate-900",
  },
  attempts_exhausted: {
    label: "Спроби вичерпано",
    badgeClass: "border-rose-300 bg-rose-100 text-rose-800",
    bannerClass: "border-rose-200 bg-rose-50 text-rose-950",
  },
};

export const FORMAT_BADGE_LABELS: Record<PracticalFormat, string> = {
  docx: "Microsoft Word (.docx)",
  xlsx: "Microsoft Excel (.xlsx)",
  accdb: "Microsoft Access (.accdb)",
  html: "HTML5 & DOM (Пісочниця)",
};

export const FILE_UPLOAD_FORMAT_META: Record<
  BinaryPracticalFormat,
  FileUploadFormatMeta
> = {
  docx: {
    extension: ".docx",
    acceptAttr:
      ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    applicationLabel: "Документ Microsoft Word (.docx)",
    hintText:
      "Перевіряються поля сторінки, шрифти, міжрядковий інтервал, вирівнювання абзаців, таблиці, списки та метадані docProps/core.xml.",
  },
  xlsx: {
    extension: ".xlsx",
    acceptAttr:
      ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    applicationLabel: "Книга Microsoft Excel (.xlsx)",
    hintText:
      "Перевіряються формули в цільових комірках (data_only=False), обчислені значення (data_only=True), наявність діаграм та метадані docProps/core.xml.",
  },
  accdb: {
    extension: ".accdb",
    acceptAttr: ".accdb,application/msaccess,application/x-msaccess",
    applicationLabel: "База даних Microsoft Access (.accdb)",
    hintText:
      "Перевіряються наявність таблиць у схемі БД, назви стовпців, їхні типи даних та контрольна сума SHA-256.",
  },
};

export function isPlainRecord(
  value: unknown
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function formatDeadlineDateTime(isoString: string | null): string | null {
  if (isoString === null) {
    return null;
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  const dd = String(parsed.getDate()).padStart(2, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const yyyy = parsed.getFullYear();
  const hh = String(parsed.getHours()).padStart(2, "0");
  const min = String(parsed.getMinutes()).padStart(2, "0");
  return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} Б`;
  }
  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(1)} КБ`;
  }
  const megabytes = kilobytes / 1024;
  return `${megabytes.toFixed(2)} МБ`;
}

export function formatPointsValue(points: number): string {
  const rounded = Math.round(points * 100) / 100;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2).replace(/0$/, "");
}

/**
 * Перемішує варіанти відповідей алгоритмом Фішера–Єйтса зі збереженням
 * оригінального індексу (`originalIndex`) для коректної перевірки на бекенді.
 */
export function shuffleQuizOptions(
  options: readonly string[]
): ShuffledQuizOption[] {
  const items: ShuffledQuizOption[] = options.map((text, index) => ({
    text,
    originalIndex: index,
  }));
  for (let idx = items.length - 1; idx > 0; idx -= 1) {
    const swapIdx = Math.floor(Math.random() * (idx + 1));
    const currentItem = items[idx];
    const targetItem = items[swapIdx];
    if (currentItem !== undefined && targetItem !== undefined) {
      items[idx] = targetItem;
      items[swapIdx] = currentItem;
    }
  }
  return items;
}

export function formatCountdownMmSs(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function extractRetryAfterSeconds(error: unknown): number | null {
  if (
    !axios.isAxiosError<ErrorResponse>(error) ||
    error.response?.status !== 429
  ) {
    return null;
  }

  const rawHeaders: unknown = error.response.headers;
  if (isPlainRecord(rawHeaders)) {
    const retryHeader = rawHeaders["retry-after"] ?? rawHeaders["Retry-After"];
    if (typeof retryHeader === "string" || typeof retryHeader === "number") {
      const parsedHeader = Number.parseInt(String(retryHeader), 10);
      if (Number.isFinite(parsedHeader) && parsedHeader > 0) {
        return parsedHeader;
      }
    }
  }

  const responseContext = error.response.data?.context;
  if (isPlainRecord(responseContext)) {
    const rawContextSeconds = responseContext["retry_after_seconds"];
    if (
      typeof rawContextSeconds === "number" &&
      Number.isFinite(rawContextSeconds) &&
      rawContextSeconds > 0
    ) {
      return Math.ceil(rawContextSeconds);
    }
  }

  return null;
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

export async function fetchModuleDetail(
  moduleId: string,
  previewVariant?: number
): Promise<ModuleDetailRead> {
  const response = await apiClient.get<ModuleDetailRead>(
    `/modules/${moduleId}`,
    previewVariant !== undefined
      ? { params: { preview_variant: previewVariant } }
      : undefined
  );
  return response.data;
}

export async function fetchStudentPractical(
  practicalId: string
): Promise<PracticalStudentRead> {
  const response = await apiClient.get<PracticalStudentRead>(
    `/practicals/${practicalId}`
  );
  return response.data;
}

export async function fetchPracticalSubmissions(
  practicalId: string
): Promise<SubmissionRead[]> {
  const response = await apiClient.get<SubmissionRead[]>("/submissions/me", {
    params: { practical_id: practicalId },
  });
  return response.data;
}

export async function submitQuizAnswers(
  moduleId: string,
  payload: QuizSubmitRequest
): Promise<QuizSubmitResponse> {
  const response = await apiClient.post<QuizSubmitResponse>(
    `/modules/${moduleId}/quiz/submit`,
    payload
  );
  return response.data;
}

export async function submitHtmlPractical(
  practicalId: string,
  payload: HtmlSubmissionRequest
): Promise<SubmissionRead> {
  const response = await apiClient.post<SubmissionRead>(
    `/practicals/${practicalId}/submit`,
    payload
  );
  return response.data;
}

export async function submitFilePractical(
  practicalId: string,
  file: File
): Promise<SubmissionRead> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiClient.post<SubmissionRead>(
    `/practicals/${practicalId}/submit`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
}

export async function dryRunHtmlPractical(
  practicalId: string,
  payload: HtmlDryRunRequest
): Promise<DryRunGradingResponse> {
  const response = await apiClient.post<DryRunGradingResponse>(
    `/practicals/${practicalId}/dry-run`,
    payload
  );
  return response.data;
}

export function buildPreviewPracticalDetail(
  module: ModuleDetailRead | undefined
): PracticalStudentRead | undefined {
  const summary = module?.practical;
  if (summary === null || summary === undefined) {
    return undefined;
  }
  const variantNum = summary.assigned_variant_number;
  const totalVars = Math.max(1, summary.total_variants);
  const resolvedVariant = summary.variant ?? {
    variant_number: variantNum,
    title: summary.title,
    task_description: summary.instructions ?? "",
    parameters: {},
  };
  return {
    id: summary.id,
    module_id: summary.module_id,
    title: summary.title,
    instructions: summary.instructions ?? "",
    format_type: summary.format_type,
    max_score: summary.max_score,
    auto_max_score: summary.auto_max_score,
    manual_bonus_max: summary.manual_bonus_max,
    needs_rules_review: summary.needs_rules_review,
    has_template_file: summary.has_template_file,
    template_file_name: summary.template_file_name,
    variant_index: Math.max(0, variantNum - 1),
    variant_number: variantNum,
    total_variants: totalVars,
    variant: resolvedVariant,
    grading_criteria: summary.grading_criteria,
    deadline_info: null,
  };
}

export function shouldDisplayDeadlineBanner(
  deadlineInfo: StudentDeadlineInfoRead | null
): boolean {
  if (deadlineInfo === null) {
    return false;
  }
  return (
    !deadlineInfo.can_submit ||
    deadlineInfo.status === "late_allowed" ||
    deadlineInfo.available_from !== null ||
    deadlineInfo.due_date !== null ||
    deadlineInfo.hard_deadline !== null ||
    deadlineInfo.max_attempts !== null
  );
}

export async function dryRunFilePractical(
  practicalId: string,
  file: File,
  variantNumber: number
): Promise<DryRunGradingResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("variant_number", String(variantNumber));
  const response = await apiClient.post<DryRunGradingResponse>(
    `/practicals/${practicalId}/dry-run`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
}
