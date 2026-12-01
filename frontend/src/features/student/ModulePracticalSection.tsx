import { Suspense, lazy, type ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  HardDriveUpload,
  Info,
  ListChecks,
  Loader2,
  Lock,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  UploadCloud,
  XCircle,
} from "lucide-react";
import {
  MarkdownRenderer,
  renderInlineMarkdown,
} from "../../components/common/MarkdownRenderer";
import { DryRunResultPanel } from "../../components/grading/DryRunResultPanel";
import { extractApiErrorMessage } from "../../context/AuthContext";
import type { SubmissionRead } from "../../types/api";
import type {
  ModuleDetailRead,
  PracticalStudentRead,
  StudentDeadlineInfoRead,
} from "../../types/course";
import type { AttemptMeta } from "./gradebookUtils";
import {
  DEADLINE_STATUS_META,
  FILE_UPLOAD_FORMAT_META,
  FORMAT_BADGE_LABELS,
  formatDeadlineDateTime,
  formatFileSize,
  formatPointsValue,
  type BinaryPracticalFormat,
} from "./moduleUtils";
import { SubmissionHistoryList } from "./SubmissionHistoryList";
import type { ModulePracticalController } from "./useModulePractical";
import { VariantParametersSection } from "./VariantParametersSection";

const HtmlSandbox = lazy(
  () => import("../../components/sandbox/HtmlSandbox")
);

function renderBinaryFormatIcon(
  formatType: BinaryPracticalFormat
): ReactElement {
  switch (formatType) {
    case "docx":
      return <FileText className="h-6 w-6 text-blue-600" />;
    case "xlsx":
      return <FileSpreadsheet className="h-6 w-6 text-emerald-600" />;
    case "accdb":
      return <HardDriveUpload className="h-6 w-6 text-rose-600" />;
  }
}

export interface ModulePracticalSectionProps {
  module: ModuleDetailRead;
  previewMode: boolean;
  effectivePracticalUnlocked: boolean;
  practicalDetail: PracticalStudentRead | undefined;
  isLoadingPractical: boolean;
  isPracticalError: boolean;
  practicalError: unknown;
  deadlineInfo: StudentDeadlineInfoRead | null;
  isSubmissionBlockedByPolicy: boolean;
  shouldShowDeadlineBanner: boolean;
  userId: string | undefined;
  studentListNumber: number;
  practical: ModulePracticalController;
  previousSubmissions: readonly SubmissionRead[];
  attemptMetaMap: Record<string, AttemptMeta>;
  onGoToQuiz: () => void;
}

export function ModulePracticalSection({
  module,
  previewMode,
  effectivePracticalUnlocked,
  practicalDetail,
  isLoadingPractical,
  isPracticalError,
  practicalError,
  deadlineInfo,
  isSubmissionBlockedByPolicy,
  shouldShowDeadlineBanner,
  userId,
  studentListNumber,
  practical,
  previousSubmissions,
  attemptMetaMap,
  onGoToQuiz,
}: ModulePracticalSectionProps): ReactElement {
  const {
    fileInputRef,
    selectedFile,
    isDragActive,
    submissionError,
    lastSubmissionResult,
    lastDryRunResult,
    copiedRawText,
    isDownloadingTemplate,
    templateDownloadError,
    isSubmittingPractical,
    clearDryRunResult,
    handleCopyRawText,
    handleFileInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleRemoveSelectedFile,
    handleDownloadPracticalTemplate,
    handleFileFormSubmit,
    handleHtmlSandboxSubmit,
  } = practical;

  if (module.practical === null) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:p-8">
        <div className="mx-auto max-w-lg py-6 text-center sm:py-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 text-indigo-600">
            <BookOpen className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Теоретичний модуль без практичної роботи
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            До цього навчального модуля не прикріплено практичну роботу.
            Опрацюйте лекційний матеріал та пройдіть тест самоперевірки.
          </p>
          <button
            type="button"
            onClick={onGoToQuiz}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>Перейти до тесту самоперевірки</span>
          </button>
        </div>
      </section>
    );
  }

  if (!effectivePracticalUnlocked) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:p-8">
        <div className="mx-auto max-w-lg py-6 text-center sm:py-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-600">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Доступ до практичної роботи заблоковано
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Згідно з вимогами навчального практикуму, індивідуальний варіант та
            форма здачі роботи відкриваються автоматично після успішного
            складання тесту-допуску (мінімум{" "}
            <span className="font-semibold text-slate-900">70%</span> правильних
            відповідей).
          </p>
          <button
            type="button"
            onClick={onGoToQuiz}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>Перейти до складання тесту-допуску</span>
          </button>
        </div>
      </section>
    );
  }

  const studentCriteria =
    practicalDetail !== undefined && practicalDetail.grading_criteria.length > 0
      ? practicalDetail.grading_criteria
      : module.practical.grading_criteria;

  return (
    <section
      className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:p-8"
      data-testid="module-practical-section"
    >
      <div className="space-y-5 sm:space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:pb-5">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <Unlock className="h-3.5 w-3.5 shrink-0" />
                Допуск отримано
              </span>
              <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                {FORMAT_BADGE_LABELS[module.practical.format_type]}
              </span>
            </div>
            <h2 className="break-words text-lg font-bold text-slate-900 sm:text-xl">
              {module.practical.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
              <span className="text-slate-500">Макс. бал: </span>
              <span className="font-bold text-slate-900">
                {module.practical.max_score.toFixed(1)} б.
              </span>
            </div>
            {module.practical.best_score !== null && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
                <Award className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Ваш найкращий бал: {module.practical.best_score.toFixed(1)} /{" "}
                  {module.practical.max_score.toFixed(1)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Інформаційна плашка групових дедлайнів, ліміту спроб і блокування */}
        {shouldShowDeadlineBanner && deadlineInfo !== null && (
          <div
            className={`rounded-2xl border p-4 text-xs shadow-2xs ${DEADLINE_STATUS_META[deadlineInfo.status].bannerClass}`}
            role="status"
            data-testid="practical-deadline-banner"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${DEADLINE_STATUS_META[deadlineInfo.status].badgeClass}`}
                >
                  {deadlineInfo.can_submit ? (
                    <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{DEADLINE_STATUS_META[deadlineInfo.status].label}</span>
                </span>

                {deadlineInfo.max_attempts !== null && (
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    Спроб використано: {deadlineInfo.attempts_used} /{" "}
                    {deadlineInfo.max_attempts}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium">
                {formatDeadlineDateTime(deadlineInfo.available_from) !==
                  null && (
                  <span>
                    Відкриття:{" "}
                    <strong className="font-mono">
                      {formatDeadlineDateTime(deadlineInfo.available_from)}
                    </strong>
                  </span>
                )}
                {formatDeadlineDateTime(deadlineInfo.due_date) !== null && (
                  <span>
                    М&apos;який дедлайн:{" "}
                    <strong className="font-mono">
                      {formatDeadlineDateTime(deadlineInfo.due_date)}
                    </strong>
                  </span>
                )}
                {formatDeadlineDateTime(deadlineInfo.hard_deadline) !==
                  null && (
                  <span>
                    Жорстке закриття:{" "}
                    <strong className="font-mono">
                      {formatDeadlineDateTime(deadlineInfo.hard_deadline)}
                    </strong>
                  </span>
                )}
              </div>
            </div>

            {deadlineInfo.status_message !== null && (
              <p className="mt-2 font-medium leading-relaxed">
                {deadlineInfo.status_message}
              </p>
            )}
          </div>
        )}

        {isLoadingPractical ? (
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 sm:p-5">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-blue-600" />
            <span>
              Завантаження вашого індивідуального варіанта практичної роботи...
            </span>
          </div>
        ) : isPracticalError ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
            {extractApiErrorMessage(
              practicalError,
              "Не вдалося завантажити деталі індивідуального варіанта."
            )}
          </div>
        ) : practicalDetail !== undefined ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Методичні вказівки до виконання
              </h3>
              <div className="mt-2.5">
                <MarkdownRenderer
                  content={practicalDetail.instructions}
                  emptyFallback="Методичні вказівки для цієї практичної роботи ще не додано."
                />
              </div>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-100/80 px-3 py-1 text-xs font-bold text-indigo-800">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  Індивідуальний варіант №{practicalDetail.variant_number}
                </span>
                <span className="text-xs text-indigo-700">
                  {previewMode
                    ? `Перегляд варіанта №${practicalDetail.variant_number} із ${practicalDetail.total_variants}`
                    : `Призначено за списком групи (№${studentListNumber})`}
                </span>
              </div>

              <h3 className="mt-3 break-words text-base font-bold text-slate-900">
                {renderInlineMarkdown(practicalDetail.variant.title)}
              </h3>
              <div className="mt-2.5">
                <MarkdownRenderer
                  content={practicalDetail.variant.task_description}
                  compact
                />
              </div>

              <VariantParametersSection
                parameters={practicalDetail.variant.parameters}
                copiedRawText={copiedRawText}
                onCopyRawText={handleCopyRawText}
              />
            </div>

            {/* Картка прозорих україномовних критеріїв автоперевірки (10 + 2 = 12 б.) */}
            {studentCriteria.length > 0 && (
              <div
                className="rounded-2xl border border-emerald-200/90 bg-emerald-50/40 p-4 shadow-xs sm:p-5"
                aria-label="Критерії автоперевірки"
                data-testid="practical-criteria-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/70 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <ListChecks className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                        Критерії автоперевірки
                      </h3>
                      <p className="text-xs text-slate-600">
                        Перелік вимог, за якими система автоматично нарахує бали
                        для вашого варіанта
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex max-w-full items-center rounded-full border border-emerald-300 bg-white px-3 py-1 text-xs font-bold text-emerald-800 shadow-2xs">
                    {practicalDetail.manual_bonus_max > 0
                      ? `Максимум: ${formatPointsValue(practicalDetail.max_score)} б. (до ${formatPointsValue(practicalDetail.auto_max_score)} б. автоперевірка + до ${formatPointsValue(practicalDetail.manual_bonus_max)} б. творче завдання)`
                      : `Максимум: ${formatPointsValue(practicalDetail.max_score)} б.`}
                  </span>
                </div>

                <ol className="mt-4 space-y-2">
                  {studentCriteria.map((criterion, index) => (
                    <li
                      key={criterion.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-emerald-100 bg-white px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:text-sm"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800">
                          {index + 1}
                        </span>
                        <span className="min-w-0 break-words leading-relaxed text-slate-800">
                          {criterion.description}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center self-start rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800 sm:self-center">
                        +{formatPointsValue(criterion.weight_points)} б.
                      </span>
                    </li>
                  ))}

                  {practicalDetail.manual_bonus_max > 0 && (
                    <li className="flex flex-col justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:text-sm">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                          <Sparkles className="h-3 w-3" />
                        </span>
                        <span className="min-w-0 font-semibold leading-relaxed text-indigo-950">
                          Творче завдання / додаткове оформлення (перевіряє
                          викладач вручну)
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center self-start rounded-lg border border-indigo-200 bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-800 sm:self-center">
                        +{formatPointsValue(practicalDetail.manual_bonus_max)}{" "}
                        б.
                      </span>
                    </li>
                  )}
                </ol>

                {practicalDetail.needs_rules_review && (
                  <div className="mt-3.5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      Візуальне оформлення, формули або творчу частину цієї
                      практичної роботи додатково може оцінити викладач.
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Кнопка скачування файлу-заготовки */}
            {practicalDetail.has_template_file && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                      <FileDown className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900">
                        Файл-заготовка для практичної роботи
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Завантажте вхідний шаблон викладача, виконайте завдання
                        свого варіанта та здайте збережений результат нижче.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="practical-template-download-button"
                    disabled={isDownloadingTemplate}
                    onClick={() =>
                      void handleDownloadPracticalTemplate(
                        practicalDetail.id,
                        practicalDetail.template_file_name
                      )
                    }
                    className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
                  >
                    {isDownloadingTemplate ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4 shrink-0" />
                    )}
                    <span className="truncate">
                      Завантажити файл-заготовку (
                      {practicalDetail.template_file_name ?? "шаблон"})
                    </span>
                  </button>
                </div>

                {templateDownloadError !== null && (
                  <div
                    className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
                    role="alert"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span>{templateDownloadError}</span>
                  </div>
                )}
              </div>
            )}

            {/* Повідомлення про помилку здачі роботи */}
            {submissionError !== null && (
              <div
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{submissionError}</span>
              </div>
            )}

            {/* Зона здачі роботи: блокування / лінивий HtmlSandbox / бінарний файл */}
            <div data-testid="practical-submission-zone">
              {isSubmissionBlockedByPolicy && deadlineInfo !== null ? (
                <div
                  className="rounded-2xl border-2 border-slate-200 bg-slate-50/90 p-5 text-center shadow-xs sm:p-6"
                  role="alert"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-2xs">
                    {deadlineInfo.status === "not_opened" ? (
                      <CalendarClock className="h-6 w-6 text-slate-600" />
                    ) : (
                      <Lock className="h-6 w-6 text-slate-700" />
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {DEADLINE_STATUS_META[deadlineInfo.status].label}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600">
                    {deadlineInfo.status_message ??
                      "Надсилання нових спроб для цієї практичної роботи наразі недоступне."}
                  </p>
                  {deadlineInfo.max_attempts !== null && (
                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      Використано спроб: {deadlineInfo.attempts_used} із{" "}
                      {deadlineInfo.max_attempts}
                    </p>
                  )}
                </div>
              ) : practicalDetail.format_type === "html" ? (
                <Suspense
                  fallback={
                    <div className="flex h-[420px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 text-center text-sm text-slate-600 shadow-xs sm:h-[540px]">
                      <Loader2 className="mr-2 h-4 w-4 shrink-0 animate-spin text-blue-600" />
                      <span>Завантаження локального редактора Monaco Editor...</span>
                    </div>
                  }
                >
                  <HtmlSandbox
                    practicalId={practicalDetail.id}
                    practicalTitle={practicalDetail.title}
                    variant={practicalDetail.variant}
                    variantNumber={practicalDetail.variant_number}
                    userId={userId}
                    isSubmitting={isSubmittingPractical}
                    onSubmitCode={handleHtmlSandboxSubmit}
                    submitButtonLabel={
                      previewMode
                        ? "Перевірити (Dry-Run без запису)"
                        : undefined
                    }
                    submittingLabel={
                      previewMode
                        ? "Тестова перевірка HTML (Dry-Run)..."
                        : undefined
                    }
                  />
                </Suspense>
              ) : (
                (() => {
                  const binaryFormat: BinaryPracticalFormat =
                    practicalDetail.format_type;
                  const formatMeta = FILE_UPLOAD_FORMAT_META[binaryFormat];

                  return (
                    <form
                      onSubmit={handleFileFormSubmit}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                            {renderBinaryFormatIcon(binaryFormat)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                              Здача файлу практичної роботи (
                              {formatMeta.extension})
                            </h3>
                            <p className="text-xs text-slate-600">
                              {formatMeta.applicationLabel} • Варіант №
                              {practicalDetail.variant_number}
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          Контроль SHA-256 + core.xml
                        </span>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-slate-600">
                        {formatMeta.hintText}
                      </p>

                      <input
                        ref={fileInputRef}
                        id={`file-upload-${practicalDetail.id}`}
                        data-testid="practical-file-input"
                        type="file"
                        accept={formatMeta.acceptAttr}
                        onChange={(event) =>
                          handleFileInputChange(event, binaryFormat)
                        }
                        className="sr-only"
                      />

                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={(event) => handleDrop(event, binaryFormat)}
                        className={`mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-colors sm:p-8 ${
                          isDragActive
                            ? "border-blue-500 bg-blue-50/70"
                            : selectedFile !== null
                              ? "border-emerald-300 bg-emerald-50/40"
                              : "border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-slate-50"
                        }`}
                      >
                        {selectedFile === null ? (
                          <>
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                              <UploadCloud className="h-6 w-6" />
                            </div>
                            <p className="mt-3 text-sm font-bold text-slate-900">
                              Перетягніть виконаний файл{" "}
                              <span className="font-mono text-blue-700">
                                {formatMeta.extension}
                              </span>{" "}
                              сюди
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              або оберіть збережений документ зі свого пристрою
                              для миттєвої автоперевірки
                            </p>
                            <label
                              htmlFor={`file-upload-${practicalDetail.id}`}
                              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs hover:border-blue-400 hover:bg-blue-50"
                            >
                              <UploadCloud className="h-4 w-4 text-blue-600" />
                              <span>Обрати файл {formatMeta.extension}</span>
                            </label>
                          </>
                        ) : (
                          <div className="flex w-full max-w-lg flex-col items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-white p-4 text-left shadow-2xs sm:flex-row">
                            <div className="flex w-full min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                                <FileCheck2 className="h-5 w-5" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-slate-900">
                                  {selectedFile.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  Розмір: {formatFileSize(selectedFile.size)} •
                                  Формат: {formatMeta.extension}
                                </p>
                              </div>
                            </div>

                            <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
                              <label
                                htmlFor={`file-upload-${practicalDetail.id}`}
                                className="inline-flex min-h-[36px] cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Замінити
                              </label>
                              <button
                                type="button"
                                onClick={handleRemoveSelectedFile}
                                disabled={isSubmittingPractical}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                                title="Видалити обраний файл"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Очистити</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex flex-col items-stretch justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                        <p className="text-xs text-slate-500">
                          {previewMode ? (
                            <>
                              Режим Dry-Run: перевірка за{" "}
                              <span className="font-semibold text-slate-700">
                                варіантом №{practicalDetail.variant_number}
                              </span>{" "}
                              без запису в журнал і без збереження файлу на
                              диск.
                            </>
                          ) : (
                            <>
                              Перевірка виконується автоматично за{" "}
                              <span className="font-semibold text-slate-700">
                                варіантом №{practicalDetail.variant_number}
                              </span>{" "}
                              протягом 1–3 секунд.
                            </>
                          )}
                        </p>

                        <button
                          type="submit"
                          data-testid="practical-file-submit-button"
                          disabled={
                            selectedFile === null || isSubmittingPractical
                          }
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isSubmittingPractical ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>
                                {previewMode
                                  ? "Тестова перевірка (Dry-Run)..."
                                  : "Автоперевірка файлу..."}
                              </span>
                            </>
                          ) : previewMode ? (
                            <>
                              <FlaskConical className="h-4 w-4" />
                              <span>
                                Запустити Dry-Run перевірку (без запису)
                              </span>
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4" />
                              <span>Надіслати файл на перевірку</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  );
                })()
              )}
            </div>

            {/* Результат Dry-Run перевірки у режимі попереднього перегляду */}
            {previewMode && lastDryRunResult !== null && (
              <DryRunResultPanel
                result={lastDryRunResult}
                rulesEditorLink={`/teacher/rules?practicalId=${practicalDetail.id}`}
                onClear={clearDryRunResult}
              />
            )}

            {/* Миттєвий звіт результату автоперевірки та контролю авторства */}
            {!previewMode && lastSubmissionResult !== null && (
              <div
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 shadow-xs sm:p-6"
                role="status"
                data-testid="practical-submission-result"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                        <Award className="h-3.5 w-3.5 shrink-0" />
                        Результат автоперевірки:{" "}
                        {lastSubmissionResult.final_score.toFixed(1)} /{" "}
                        {lastSubmissionResult.max_score.toFixed(1)} б.
                      </span>

                      {lastSubmissionResult.is_late && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          Здано із запізненням
                        </span>
                      )}

                      {lastSubmissionResult.is_plagiarism_flagged ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          Підозра на плагіат
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                          Авторство підтверджено
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900">
                      Звіт перевірки за варіантом №
                      {lastSubmissionResult.variant_number}
                    </h3>
                    <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-slate-600">
                      <span>
                        Виконано критеріїв:{" "}
                        <span className="font-bold text-emerald-700">
                          {lastSubmissionResult.grading_report.passed_count}
                        </span>
                      </span>
                      <span>•</span>
                      <span>
                        Провалено:{" "}
                        <span className="font-bold text-rose-700">
                          {lastSubmissionResult.grading_report.failed_count}
                        </span>
                      </span>
                      {lastSubmissionResult.file_hash !== null && (
                        <span className="font-mono text-[11px] text-slate-500">
                          • SHA-256:{" "}
                          {lastSubmissionResult.file_hash.slice(0, 12)}…
                        </span>
                      )}
                    </p>
                  </div>

                  <Link
                    to="/student/gradebook"
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-2xs hover:bg-blue-50"
                  >
                    <span>Відкрити у заліковій книжці</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {lastSubmissionResult.manual_bonus_max > 0 &&
                  lastSubmissionResult.auto_max_score > 0 &&
                  lastSubmissionResult.auto_score >=
                    lastSubmissionResult.auto_max_score - 0.005 && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/80 p-3.5 text-xs text-indigo-950">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      <p className="leading-relaxed">
                        Усі критерії автоперевірки виконано (
                        <span className="font-bold">
                          {formatPointsValue(lastSubmissionResult.auto_score)} з{" "}
                          {formatPointsValue(lastSubmissionResult.max_score)} б.
                        </span>
                        ). Додаткові бали за творче завдання (до +
                        {formatPointsValue(
                          lastSubmissionResult.manual_bonus_max
                        )}{" "}
                        б.) виставляє викладач після перегляду роботи.
                      </p>
                    </div>
                  )}

                {lastSubmissionResult.is_plagiarism_flagged &&
                  lastSubmissionResult.plagiarism_reason !== null && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div>
                        <p className="font-bold">
                          Спрацював модуль академічної доброчесності:
                        </p>
                        <p className="mt-0.5">
                          {lastSubmissionResult.plagiarism_reason}
                        </p>
                      </div>
                    </div>
                  )}

                <div className="mt-4 space-y-2.5">
                  {lastSubmissionResult.grading_report.results.map(
                    (criterion) => (
                      <div
                        key={criterion.rule_id}
                        className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 text-xs sm:flex-row sm:items-center ${
                          criterion.passed
                            ? "border-emerald-200 bg-white"
                            : "border-rose-200 bg-rose-50/60"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          {criterion.passed ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                          )}
                          <div className="min-w-0">
                            <p className="break-words font-bold text-slate-900">
                              {criterion.description}
                            </p>
                            <p className="mt-0.5 break-words text-slate-600">
                              {criterion.feedback}
                            </p>
                            <p className="mt-1 break-all font-mono text-[11px] text-slate-500">
                              Ціль: {criterion.target} • Очікувалось:{" "}
                              {criterion.expected}
                              {criterion.actual !== null
                                ? ` • Фактично: ${criterion.actual}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center self-start rounded-lg px-2.5 py-1 font-mono text-xs font-bold sm:self-center ${
                            criterion.passed
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          +{criterion.points_awarded.toFixed(1)} /{" "}
                          {criterion.max_points.toFixed(1)} б.
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Історія попередніх здач студента за цією практичною */}
            {!previewMode && previousSubmissions.length > 0 && (
              <SubmissionHistoryList
                mode="embedded"
                submissions={previousSubmissions}
                attemptMetaMap={attemptMetaMap}
                title={`Історія попередніх здач (${previousSubmissions.length})`}
              />
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default ModulePracticalSection;
