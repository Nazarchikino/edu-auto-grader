import type { FormEvent, ReactElement, RefObject } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Loader2,
  Lock,
  MessageSquareQuote,
  Save,
  ShieldAlert,
  Sparkles,
  Unlock,
  XCircle,
} from "lucide-react";
import type { ReviewQueueItemRead } from "../../../types/api";
import type { PracticalFormat } from "../../../types/course";
import {
  COMMENT_TEMPLATES,
  FORMAT_LABELS,
  formatReviewDateTime,
  formatReviewExpiryDate,
  formatReviewPoints,
} from "./reviewQueueUtils";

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

export interface ReviewInspectionPanelProps {
  activeItem: ReviewQueueItemRead;
  passedCriteriaCount: number;
  htmlViewTab: "preview" | "source";
  manualScoreInput: string;
  teacherCommentInput: string;
  lockResubmissionInput: boolean;
  isDownloadingFile: boolean;
  downloadError: string | null;
  isSavingGrade: boolean;
  commentTextareaRef: RefObject<HTMLTextAreaElement>;
  onHtmlViewTabChange: (tab: "preview" | "source") => void;
  onDownloadSubmission: (item: ReviewQueueItemRead) => void;
  onApplyQuickAdjustment: (bonusPoints: number) => void;
  onManualScoreChange: (value: string) => void;
  onTeacherCommentChange: (value: string) => void;
  onSelectCommentTemplate: (templateText: string) => void;
  onLockResubmissionChange: (checked: boolean) => void;
  onSubmitForm: (event: FormEvent<HTMLFormElement>) => void;
}

export function ReviewInspectionPanel({
  activeItem,
  passedCriteriaCount,
  htmlViewTab,
  manualScoreInput,
  teacherCommentInput,
  lockResubmissionInput,
  isDownloadingFile,
  downloadError,
  isSavingGrade,
  commentTextareaRef,
  onHtmlViewTabChange,
  onDownloadSubmission,
  onApplyQuickAdjustment,
  onManualScoreChange,
  onTeacherCommentChange,
  onSelectCommentTemplate,
  onLockResubmissionChange,
  onSubmitForm,
}: ReviewInspectionPanelProps): ReactElement {
  return (
    <section
      data-testid="review-inspection-panel"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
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
            {activeItem.course_title} • Тема {activeItem.module_order_index}:{" "}
            <span className="font-semibold text-slate-900">
              {activeItem.practical_title}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span>Здано: {formatReviewDateTime(activeItem.submitted_at)}</span>
            {activeItem.reviewed_at !== null && (
              <span className="font-medium text-emerald-700">
                • Перевірено: {formatReviewDateTime(activeItem.reviewed_at)}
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
                onClick={() => onHtmlViewTabChange("preview")}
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
                onClick={() => onHtmlViewTabChange("source")}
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
                onClick={() => onDownloadSubmission(activeItem)}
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
              Вихідний HTML-код роботи очищено за терміном зберігання або
              архівацією випуску.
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
                  ? `Зберігається на сервері до ${formatReviewExpiryDate(activeItem.file_expires_at) ?? "—"}`
                  : "Файл доступний для завантаження та ручної інспекції."
                : "Файл роботи видалено за терміном зберігання або після архівації групи."}
            </p>
          </div>

          <button
            type="button"
            disabled={!activeItem.is_file_available || isDownloadingFile}
            onClick={() => onDownloadSubmission(activeItem)}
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
            {formatReviewPoints(activeItem.auto_score)} /{" "}
            {formatReviewPoints(activeItem.auto_max_score)} б.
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
                        criterion.passed ? "text-slate-800" : "text-rose-900"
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
                  {formatReviewPoints(criterion.points_awarded)}/
                  {formatReviewPoints(criterion.max_points)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Форма швидкого оцінювання */}
      <form
        onSubmit={onSubmitForm}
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
                {formatReviewPoints(activeItem.auto_score)} /{" "}
                {formatReviewPoints(activeItem.auto_max_score)} б.
              </span>{" "}
              • Максимум за роботу:{" "}
              <span className="font-bold text-slate-900">
                {formatReviewPoints(activeItem.max_score)} б.
              </span>
              {activeItem.manual_bonus_max > 0 && (
                <span>
                  {" "}
                  (творча частина: до +
                  {formatReviewPoints(activeItem.manual_bonus_max)} б.)
                </span>
              )}
            </p>
          </div>

          {activeItem.teacher_score_adjustment !== null && (
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
              Поточне коригування:{" "}
              {activeItem.teacher_score_adjustment >= 0 ? "+" : ""}
              {formatReviewPoints(activeItem.teacher_score_adjustment)} б.
            </span>
          )}
        </div>

        {/* Швидкі кнопки бонусу / затвердження */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="review-bonus-1-button"
            onClick={() => onApplyQuickAdjustment(1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-2xs transition-colors hover:bg-indigo-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            +1 б. за творче
          </button>
          <button
            type="button"
            data-testid="review-bonus-2-button"
            onClick={() => onApplyQuickAdjustment(2)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-2xs transition-colors hover:bg-emerald-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            +2 б. за творче
          </button>
          <button
            type="button"
            onClick={() => onApplyQuickAdjustment(0)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition-colors hover:bg-slate-100"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-slate-500" />0 (затвердити
            автооцінку)
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
          <div>
            <label
              htmlFor="queue-final-score"
              className="block text-xs font-semibold text-slate-700"
            >
              Підсумковий бал (0–{formatReviewPoints(activeItem.max_score)})
            </label>
            <input
              id="queue-final-score"
              type="number"
              min={0}
              max={activeItem.max_score}
              step="0.1"
              required
              value={manualScoreInput}
              onChange={(event) => onManualScoreChange(event.target.value)}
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
              onChange={(event) => onTeacherCommentChange(event.target.value)}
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
              onClick={() => onSelectCommentTemplate(templateText)}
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
              data-testid="review-lock-resubmission-checkbox"
              checked={lockResubmissionInput}
              onChange={(event) =>
                onLockResubmissionChange(event.target.checked)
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
            data-testid="review-save-grade-button"
            disabled={isSavingGrade}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {isSavingGrade ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Зберегти і наступна робота (Ctrl+Enter)</span>
          </button>
        </div>
      </form>
    </section>
  );
}
