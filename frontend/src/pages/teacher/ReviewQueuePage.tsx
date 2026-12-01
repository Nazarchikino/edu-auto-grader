import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Code2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Database,
  Loader2,
  Lock,
  MessageSquareQuote,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
  Unlock,
  XCircle,
} from "lucide-react";
import apiClient from "../../api/client";
import { extractApiErrorMessage } from "../../context/AuthContext";
import type {
  AcademicGroupRead,
  ManualGradeUpdateRequest,
  ReviewQueueCountsRead,
  ReviewQueueFilterMode,
  ReviewQueueItemRead,
  ReviewQueueResponse,
  SubmissionRead,
} from "../../types/api";
import type { CourseRead, PracticalFormat } from "../../types/course";

const PAGE_LIMIT = 50;

const COMMENT_TEMPLATES: readonly string[] = [
  "Творче завдання виконано відмінно",
  "Доопрацюйте за зауваженнями автоперевірки",
  "Ознаки списування — потрібен захист",
];

interface FilterTabMeta {
  mode: ReviewQueueFilterMode;
  label: string;
  activeClass: string;
  badgeClass: string;
}

const FILTER_TABS: readonly FilterTabMeta[] = [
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

const FORMAT_LABELS: Record<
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

function formatDateTime(isoString: string | null): string {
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

function formatExpiryDate(isoString: string | null): string | null {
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

function formatPoints(value: number): string {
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

function parseFilenameFromContentDisposition(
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

async function extractBlobApiErrorMessage(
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

async function fetchCourses(): Promise<CourseRead[]> {
  const response = await apiClient.get<CourseRead[]>("/courses");
  return response.data;
}

async function fetchGroups(): Promise<AcademicGroupRead[]> {
  const response = await apiClient.get<AcademicGroupRead[]>("/analytics/groups");
  return response.data;
}

async function fetchReviewQueue(params: {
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

function getFormatIcon(formatType: PracticalFormat): ReactElement {
  switch (formatType) {
    case "docx":
      return <FileText className="h-3.5 w-3.5" />;
    case "xlsx":
      return <FileSpreadsheet className="h-3.5 w-3.5" />;
    case "accdb":
      return <Database className="h-3.5 w-3.5" />;
    case "html":
      return <Code2 className="h-3.5 w-3.5" />;
  }
}

export function ReviewQueuePage(): ReactElement {
  const queryClient = useQueryClient();

  const [filterMode, setFilterMode] =
    useState<ReviewQueueFilterMode>("unreviewed");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");
  const [includeArchived, setIncludeArchived] = useState<boolean>(false);
  const [offset, setOffset] = useState<number>(0);

  const [selectedSubmissionId, setSelectedSubmissionId] = useState<
    string | null
  >(null);
  const [htmlViewTab, setHtmlViewTab] = useState<"preview" | "source">(
    "preview"
  );

  // Поля швидкої форми оцінювання
  const [manualScoreInput, setManualScoreInput] = useState<string>("");
  const [pendingScoreAdjustment, setPendingScoreAdjustment] = useState<
    number | null
  >(null);
  const [teacherCommentInput, setTeacherCommentInput] = useState<string>("");
  const [lockResubmissionInput, setLockResubmissionInput] =
    useState<boolean>(true);
  const [isDownloadingFile, setIsDownloadingFile] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const pendingNextSubmissionIdRef = useRef<string | null>(null);
  const commentTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const { data: courses = [] } = useQuery<CourseRead[]>({
    queryKey: ["courses"],
    queryFn: fetchCourses,
  });

  const { data: allGroups = [] } = useQuery<AcademicGroupRead[]>({
    queryKey: ["academic-groups"],
    queryFn: fetchGroups,
  });

  const visibleGroups = useMemo<AcademicGroupRead[]>(() => {
    if (includeArchived) {
      return allGroups;
    }
    return allGroups.filter((group) => !group.is_archived);
  }, [allGroups, includeArchived]);

  useEffect(() => {
    if (
      selectedGroupId !== "all" &&
      !visibleGroups.some((group) => group.id === selectedGroupId)
    ) {
      setSelectedGroupId("all");
      setOffset(0);
    }
  }, [selectedGroupId, visibleGroups]);

  const {
    data: queueData,
    isLoading: isLoadingQueue,
    isError: isQueueError,
    error: queueError,
    isFetching: isFetchingQueue,
    refetch: refetchQueue,
  } = useQuery<ReviewQueueResponse>({
    queryKey: [
      "review-queue",
      filterMode,
      selectedCourseId,
      selectedGroupId,
      includeArchived,
      offset,
    ],
    queryFn: () =>
      fetchReviewQueue({
        filterMode,
        courseId: selectedCourseId,
        groupId: selectedGroupId,
        includeArchived,
        limit: PAGE_LIMIT,
        offset,
      }),
  });

  const items = useMemo<ReviewQueueItemRead[]>(
    () => queueData?.items ?? [],
    [queueData]
  );

  const counts: ReviewQueueCountsRead = queueData?.counts ?? {
    unreviewed: 0,
    plagiarism: 0,
    needs_manual_review: 0,
    late: 0,
    all: 0,
  };
  const total = queueData?.total ?? 0;

  // Синхронізація активного елемента черги (включно з автопереходом після збереження)
  useEffect(() => {
    if (items.length === 0) {
      setSelectedSubmissionId(null);
      pendingNextSubmissionIdRef.current = null;
      return;
    }

    const pendingNext = pendingNextSubmissionIdRef.current;
    if (pendingNext !== null) {
      pendingNextSubmissionIdRef.current = null;
      const foundNext = items.find(
        (item) => item.submission_id === pendingNext
      );
      if (foundNext !== undefined) {
        setSelectedSubmissionId(foundNext.submission_id);
        return;
      }
      setSelectedSubmissionId(items[0]?.submission_id ?? null);
      return;
    }

    const stillExists = items.some(
      (item) => item.submission_id === selectedSubmissionId
    );
    if (!stillExists) {
      setSelectedSubmissionId(items[0]?.submission_id ?? null);
    }
  }, [items, selectedSubmissionId]);

  const activeItem = useMemo<ReviewQueueItemRead | null>(() => {
    if (selectedSubmissionId === null) {
      return null;
    }
    return (
      items.find((item) => item.submission_id === selectedSubmissionId) ?? null
    );
  }, [items, selectedSubmissionId]);

  // Синхронізація форми оцінювання при зміні обраної здачі
  useEffect(() => {
    setDownloadError(null);
    if (activeItem === null) {
      setManualScoreInput("");
      setPendingScoreAdjustment(null);
      setTeacherCommentInput("");
      setLockResubmissionInput(true);
      return;
    }
    setManualScoreInput(activeItem.final_score.toFixed(1));
    setPendingScoreAdjustment(null);
    setTeacherCommentInput(activeItem.teacher_comment ?? "");
    setLockResubmissionInput(true);
    setHtmlViewTab("preview");
  }, [activeItem]);

  const updateGradeMutation = useMutation<
    SubmissionRead,
    unknown,
    { submissionId: string; payload: ManualGradeUpdateRequest }
  >({
    mutationFn: async ({ submissionId, payload }) => {
      const response = await apiClient.patch<SubmissionRead>(
        `/submissions/${submissionId}/grade`,
        payload
      );
      return response.data;
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["review-queue"] });
      void queryClient.invalidateQueries({ queryKey: ["group-journal"] });
      void queryClient.invalidateQueries({
        queryKey: ["submission-detail", updated.id],
      });
      setFeedbackBanner({
        type: "success",
        text: `Оцінку студента «${updated.student_full_name ?? ""}» збережено: ${updated.final_score.toFixed(1)} б.`,
      });
    },
    onError: (err) => {
      pendingNextSubmissionIdRef.current = null;
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося зберегти оцінку роботи."
        ),
      });
    },
  });

  const handleApplyQuickAdjustment = (bonusPoints: number): void => {
    if (activeItem === null) {
      return;
    }
    const clampedScore = Math.max(
      0,
      Math.min(
        activeItem.max_score,
        Number((activeItem.auto_score + bonusPoints).toFixed(2))
      )
    );
    const effectiveAdjustment = Number(
      (clampedScore - activeItem.auto_score).toFixed(2)
    );
    setManualScoreInput(clampedScore.toFixed(1));
    setPendingScoreAdjustment(effectiveAdjustment);
    commentTextareaRef.current?.focus();
  };

  const handleSelectCommentTemplate = (templateText: string): void => {
    setTeacherCommentInput((prev) => {
      const trimmed = prev.trim();
      if (trimmed.length === 0) {
        return templateText;
      }
      if (trimmed.includes(templateText)) {
        return prev;
      }
      return `${trimmed}. ${templateText}`;
    });
    commentTextareaRef.current?.focus();
  };

  const submitCurrentGrade = useCallback((): void => {
    if (activeItem === null || updateGradeMutation.isPending) {
      return;
    }
    const parsedScore = Number(manualScoreInput);
    if (
      Number.isNaN(parsedScore) ||
      parsedScore < 0 ||
      parsedScore > activeItem.max_score
    ) {
      setFeedbackBanner({
        type: "error",
        text: `Підсумковий бал має бути в межах від 0.0 до ${activeItem.max_score.toFixed(1)}.`,
      });
      return;
    }

    const currentIdx = items.findIndex(
      (item) => item.submission_id === activeItem.submission_id
    );
    const nextCandidate =
      currentIdx >= 0
        ? (items[currentIdx + 1]?.submission_id ??
          items[currentIdx - 1]?.submission_id ??
          null)
        : null;
    pendingNextSubmissionIdRef.current = nextCandidate;

    const normalizedComment =
      teacherCommentInput.trim().length > 0
        ? teacherCommentInput.trim()
        : null;

    const useRelativeAdjustment =
      pendingScoreAdjustment !== null &&
      Math.abs(
        activeItem.auto_score + pendingScoreAdjustment - parsedScore
      ) < 0.01;

    setFeedbackBanner(null);
    updateGradeMutation.mutate({
      submissionId: activeItem.submission_id,
      payload: useRelativeAdjustment
        ? {
            teacher_score_adjustment: pendingScoreAdjustment,
            teacher_comment: normalizedComment,
            lock_resubmission: lockResubmissionInput,
          }
        : {
            final_score: parsedScore,
            teacher_comment: normalizedComment,
            lock_resubmission: lockResubmissionInput,
          },
    });
  }, [
    activeItem,
    items,
    lockResubmissionInput,
    manualScoreInput,
    pendingScoreAdjustment,
    teacherCommentInput,
    updateGradeMutation,
  ]);

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    submitCurrentGrade();
  };

  // Гаряча клавіша Ctrl+Enter / Cmd+Enter — «Зберегти і наступна робота»
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        if (activeItem !== null && !updateGradeMutation.isPending) {
          event.preventDefault();
          submitCurrentGrade();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeItem, submitCurrentGrade, updateGradeMutation.isPending]);

  const handleDownloadSubmission = async (
    item: ReviewQueueItemRead
  ): Promise<void> => {
    setIsDownloadingFile(true);
    setDownloadError(null);
    try {
      const response = await apiClient.get<Blob>(
        `/submissions/${item.submission_id}/download`,
        { responseType: "blob" }
      );
      const fallbackFilename = `submission_${item.submission_id.slice(0, 8)}.${item.format_type}`;
      const filename = parseFilenameFromContentDisposition(
        response.headers["content-disposition"],
        fallbackFilename
      );
      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: unknown) {
      const message = await extractBlobApiErrorMessage(
        err,
        "Не вдалося завантажити файл роботи студента."
      );
      setDownloadError(message);
    } finally {
      setIsDownloadingFile(false);
    }
  };

  const passedCriteriaCount = useMemo<number>(() => {
    if (activeItem === null) {
      return 0;
    }
    return activeItem.grading_report.results.filter((res) => res.passed).length;
  }, [activeItem]);

  const canGoPrev = offset > 0;
  const canGoNext = offset + PAGE_LIMIT < total;

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      {/* Шапка та фільтри черги перевірки */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Робоче місце швидкої перевірки викладача
            </div>
            <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
              Черга здач практичних робіт
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Переглядайте актуальні роботи студентів, додавайте бонуси за
              творчу частину до 12 б., реагуйте на плагіат і переходьте до
              наступної роботи натисканням{" "}
              <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                Ctrl+Enter
              </kbd>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Фільтр за курсом"
              value={selectedCourseId}
              onChange={(event) => {
                setSelectedCourseId(event.target.value);
                setOffset(0);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="all">Усі мої курси</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Фільтр за групою"
              value={selectedGroupId}
              onChange={(event) => {
                setSelectedGroupId(event.target.value);
                setOffset(0);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="all">Усі групи</option>
              {visibleGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.code} ({group.course_year} курс)
                  {group.is_archived ? " — Архів" : ""}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(event) => {
                  setIncludeArchived(event.target.checked);
                  setOffset(0);
                }}
                className="h-3.5 w-3.5 rounded accent-blue-600"
              />
              <Archive className="h-3.5 w-3.5 text-slate-500" />
              <span>Архівні групи</span>
            </label>

            <button
              type="button"
              onClick={() => void refetchQueue()}
              disabled={isFetchingQueue}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetchingQueue ? "animate-spin" : ""}`}
              />
              Оновити
            </button>
          </div>
        </div>

        {/* Вкладки-фільтри із живими лічильниками */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          {FILTER_TABS.map((tab) => {
            const isActive = filterMode === tab.mode;
            const countVal = counts[tab.mode];
            return (
              <button
                key={tab.mode}
                type="button"
                onClick={() => {
                  setFilterMode(tab.mode);
                  setOffset(0);
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? tab.activeClass
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive ? "bg-white/20 text-white" : tab.badgeClass
                  }`}
                >
                  {countVal}
                </span>
              </button>
            );
          })}
        </div>

        {feedbackBanner !== null && (
          <div
            role="status"
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
              feedbackBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedbackBanner.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span>{feedbackBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="underline"
            >
              Закрити
            </button>
          </div>
        )}
      </section>

      {/* Основна робоча зона Split-Screen */}
      {isLoadingQueue ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10">
          <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Завантаження черги здач практичних робіт...
          </p>
        </div>
      ) : isQueueError ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Не вдалося завантажити чергу здач
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {extractApiErrorMessage(
              queueError,
              "Сталася помилка під час отримання списку робіт."
            )}
          </p>
          <button
            type="button"
            onClick={() => void refetchQueue()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            Повторити
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            Черга за обраним фільтром порожня
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {filterMode === "unreviewed"
              ? "Усі актуальні роботи студентів уже перевірені."
              : "Немає здач, що відповідають поточним параметрам фільтрації."}
          </p>
          {filterMode !== "all" && counts.all > 0 && (
            <button
              type="button"
              onClick={() => {
                setFilterMode("all");
                setOffset(0);
              }}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Переглянути всі здачі ({counts.all})
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
          {/* Ліва колонка: список робіт у черзі (~380px) */}
          <aside className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-4 py-3">
              <span className="text-xs font-bold text-slate-700">
                У черзі: {total}
              </span>
              <span className="text-[11px] text-slate-500">
                Показано {offset + 1}–{Math.min(offset + items.length, total)}
              </span>
            </div>

            <div className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto">
              {items.map((item) => {
                const isSelected =
                  activeItem?.submission_id === item.submission_id;
                const formatMeta = FORMAT_LABELS[item.format_type];
                return (
                  <button
                    key={item.submission_id}
                    type="button"
                    onClick={() => setSelectedSubmissionId(item.submission_id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? "border-l-4 border-l-blue-600 bg-blue-50/70"
                        : "border-l-4 border-l-transparent hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {item.student_name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                          {item.group_name !== null && (
                            <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-semibold text-slate-700">
                              {item.group_name}
                            </span>
                          )}
                          <span className="truncate">{item.course_title}</span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="block text-sm font-bold text-slate-900">
                          {formatPoints(item.final_score)}{" "}
                          <span className="text-[11px] font-normal text-slate-500">
                            / {formatPoints(item.max_score)}
                          </span>
                        </span>
                        <span
                          className={`mt-0.5 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${formatMeta.className}`}
                        >
                          {formatMeta.label}
                        </span>
                      </div>
                    </div>

                    <p className="mt-1.5 line-clamp-1 text-xs font-medium text-slate-700">
                      Тема {item.module_order_index}. {item.practical_title}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1">
                        {item.is_plagiarism_flagged && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                            <ShieldAlert className="h-3 w-3" />
                            Плагіат
                          </span>
                        )}
                        {item.is_late && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            <Clock className="h-3 w-3" />
                            Запізнення
                          </span>
                        )}
                        {item.reviewed_at !== null ? (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            Перевірено
                          </span>
                        ) : (
                          item.max_score > item.auto_max_score && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                              <Sparkles className="h-3 w-3" />+
                              {formatPoints(item.manual_bonus_max)} б.
                            </span>
                          )
                        )}
                        {item.is_resubmission_locked && (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            <Lock className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {formatDateTime(item.submitted_at)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {total > PAGE_LIMIT && (
              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-3 py-2.5">
                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_LIMIT))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Назад
                </button>
                <span className="text-[11px] font-medium text-slate-500">
                  Стор. {Math.floor(offset / PAGE_LIMIT) + 1} /{" "}
                  {Math.ceil(total / PAGE_LIMIT)}
                </span>
                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() => setOffset((prev) => prev + PAGE_LIMIT)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  Далі
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </aside>

          {/* Права колонка: детальна інспекція та швидке оцінювання обраної здачі */}
          {activeItem !== null && (
            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              {/* Шапка обраної здачі */}
              <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-start">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">
                      {activeItem.student_name}
                    </h2>
                    {activeItem.group_name !== null && (
                      <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
                        {activeItem.group_name}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${
                        FORMAT_LABELS[activeItem.format_type].className
                      }`}
                    >
                      {getFormatIcon(activeItem.format_type)}
                      {FORMAT_LABELS[activeItem.format_type].label}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-slate-700">
                    {activeItem.course_title} • Тема{" "}
                    {activeItem.module_order_index}:{" "}
                    <span className="font-semibold text-slate-900">
                      {activeItem.practical_title}
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>Здано: {formatDateTime(activeItem.submitted_at)}</span>
                    {activeItem.reviewed_at !== null && (
                      <span className="font-medium text-emerald-700">
                        • Перевірено: {formatDateTime(activeItem.reviewed_at)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Статусні бейджі */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeItem.is_plagiarism_flagged && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-800">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Плагіат
                    </span>
                  )}
                  {activeItem.is_late && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                      <Clock className="h-3.5 w-3.5" />
                      Запізнення
                    </span>
                  )}
                  {activeItem.is_resubmission_locked && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                      <Lock className="h-3.5 w-3.5" />
                      Заблоковано
                    </span>
                  )}
                  {activeItem.needs_rules_review && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Уточнити правила
                    </span>
                  )}
                </div>
              </div>

              {/* Попередження про плагіат */}
              {activeItem.is_plagiarism_flagged && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-bold">Виявлено ознаки плагіату</p>
                    <p className="mt-0.5 text-rose-800">
                      {activeItem.plagiarism_reason ??
                        "Зафіксовано збіг хешу, структури вмісту або метаданих із роботою іншого студента."}
                    </p>
                  </div>
                </div>
              )}

              {/* Вміст роботи: HTML-прев'ю або завантаження файлу */}
              {activeItem.format_type === "html" ? (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setHtmlViewTab("preview")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          htmlViewTab === "preview"
                            ? "bg-blue-600 text-white"
                            : "bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Прев&apos;ю сторінки
                      </button>
                      <button
                        type="button"
                        onClick={() => setHtmlViewTab("source")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          htmlViewTab === "source"
                            ? "bg-blue-600 text-white"
                            : "bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        Вихідний HTML-код
                      </button>
                    </div>

                    {activeItem.is_file_available && (
                      <button
                        type="button"
                        disabled={isDownloadingFile}
                        onClick={() => void handleDownloadSubmission(activeItem)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                      >
                        {isDownloadingFile ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        Завантажити .html
                      </button>
                    )}
                  </div>

                  {activeItem.raw_code !== null &&
                  activeItem.raw_code.trim().length > 0 ? (
                    htmlViewTab === "preview" ? (
                      <iframe
                        title={`Прев'ю HTML-роботи студента ${activeItem.student_name}`}
                        sandbox="allow-scripts"
                        srcDoc={activeItem.raw_code}
                        className="h-72 w-full bg-white"
                      />
                    ) : (
                      <pre className="max-h-72 overflow-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                        <code>{activeItem.raw_code}</code>
                      </pre>
                    )
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Вихідний HTML-код роботи очищено за терміном зберігання
                      або архівацією випуску.
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5">
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Файл практичної роботи (
                      {FORMAT_LABELS[activeItem.format_type].label})
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {activeItem.is_file_available
                        ? activeItem.file_expires_at !== null
                          ? `Зберігається на сервері до ${formatExpiryDate(activeItem.file_expires_at) ?? "—"}`
                          : "Файл доступний для завантаження та ручної інспекції."
                        : "Файл роботи видалено за терміном зберігання або після архівації групи."}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!activeItem.is_file_available || isDownloadingFile}
                    onClick={() => void handleDownloadSubmission(activeItem)}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {isDownloadingFile ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Завантажити роботу
                  </button>
                </div>
              )}

              {downloadError !== null && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>{downloadError}</span>
                </div>
              )}

              {/* Компактний список критеріїв автоперевірки */}
              <div className="rounded-xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Звіт автоперевірки
                  </h3>
                  <span className="text-xs font-semibold text-slate-600">
                    Виконано {passedCriteriaCount} з{" "}
                    {activeItem.grading_report.results.length} критеріїв •{" "}
                    {formatPoints(activeItem.auto_score)} /{" "}
                    {formatPoints(activeItem.auto_max_score)} б.
                  </span>
                </div>

                {activeItem.grading_report.results.length === 0 ? (
                  <p className="px-4 py-4 text-xs text-slate-500">
                    Критерії автоперевірки для цієї роботи відсутні.
                  </p>
                ) : (
                  <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto">
                    {activeItem.grading_report.results.map((criterion) => (
                      <li
                        key={criterion.rule_id}
                        className="flex items-start justify-between gap-3 px-4 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-start gap-2">
                          {criterion.passed ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                          )}
                          <div className="min-w-0">
                            <p
                              className={`font-medium ${
                                criterion.passed
                                  ? "text-slate-800"
                                  : "text-rose-900"
                              }`}
                            >
                              {criterion.description}
                            </p>
                            {criterion.feedback.trim().length > 0 && (
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {criterion.feedback}
                              </p>
                            )}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                            criterion.passed
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {formatPoints(criterion.points_awarded)}/
                          {formatPoints(criterion.max_points)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Форма швидкого оцінювання */}
              <form
                onSubmit={handleFormSubmit}
                className="space-y-4 rounded-xl border border-blue-200/80 bg-blue-50/40 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Швидке оцінювання та затвердження роботи
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Автооцінка{" "}
                      <span className="font-bold text-slate-900">
                        {formatPoints(activeItem.auto_score)} /{" "}
                        {formatPoints(activeItem.auto_max_score)} б.
                      </span>{" "}
                      • Максимум за роботу:{" "}
                      <span className="font-bold text-slate-900">
                        {formatPoints(activeItem.max_score)} б.
                      </span>
                      {activeItem.manual_bonus_max > 0 && (
                        <span>
                          {" "}
                          (творча частина: до +
                          {formatPoints(activeItem.manual_bonus_max)} б.)
                        </span>
                      )}
                    </p>
                  </div>

                  {activeItem.teacher_score_adjustment !== null && (
                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                      Поточне коригування:{" "}
                      {activeItem.teacher_score_adjustment >= 0 ? "+" : ""}
                      {formatPoints(activeItem.teacher_score_adjustment)} б.
                    </span>
                  )}
                </div>

                {/* Швидкі кнопки бонусу / затвердження */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyQuickAdjustment(1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-2xs transition-colors hover:bg-indigo-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    +1 б. за творче
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyQuickAdjustment(2)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-2xs transition-colors hover:bg-emerald-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    +2 б. за творче
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyQuickAdjustment(0)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition-colors hover:bg-slate-100"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-slate-500" />0
                    (затвердити автооцінку)
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
                  <div>
                    <label
                      htmlFor="queue-final-score"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Підсумковий бал (0–{formatPoints(activeItem.max_score)})
                    </label>
                    <input
                      id="queue-final-score"
                      type="number"
                      min={0}
                      max={activeItem.max_score}
                      step="0.1"
                      required
                      value={manualScoreInput}
                      onChange={(event) => {
                        setManualScoreInput(event.target.value);
                        setPendingScoreAdjustment(null);
                      }}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="queue-teacher-comment"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Коментар викладача (опційно)
                    </label>
                    <textarea
                      id="queue-teacher-comment"
                      ref={commentTextareaRef}
                      rows={2}
                      maxLength={2000}
                      value={teacherCommentInput}
                      onChange={(event) =>
                        setTeacherCommentInput(event.target.value)
                      }
                      placeholder="Залиште зворотний зв'язок щодо творчого завдання або зауваження..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                {/* Шаблонні чіпси коментарів */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <MessageSquareQuote className="h-3.5 w-3.5" />
                    Шаблони:
                  </span>
                  {COMMENT_TEMPLATES.map((templateText) => (
                    <button
                      key={templateText}
                      type="button"
                      onClick={() => handleSelectCommentTemplate(templateText)}
                      className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
                    >
                      {templateText}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col justify-between gap-3 border-t border-blue-200/70 pt-3 sm:flex-row sm:items-center">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={lockResubmissionInput}
                      onChange={(event) =>
                        setLockResubmissionInput(event.target.checked)
                      }
                      className="h-4 w-4 rounded accent-blue-600"
                    />
                    {lockResubmissionInput ? (
                      <Lock className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span>Заблокувати повторну здачу після оцінювання</span>
                  </label>

                  <button
                    type="submit"
                    disabled={updateGradeMutation.isPending}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
                  >
                    {updateGradeMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    <span>Зберегти і наступна робота (Ctrl+Enter)</span>
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default ReviewQueuePage;
