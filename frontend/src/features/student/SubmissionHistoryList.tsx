import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  History,
  Lock,
  MessageSquareQuote,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { SubmissionRead } from "../../types/api";
import {
  COURSE_BADGE_META,
  formatCompactScore,
  formatShortDateTime,
  getScoreBadgeClasses,
  type AttemptMeta,
  type PracticalModuleContext,
} from "./gradebookUtils";

export interface SubmissionHistoryListProps {
  submissions: readonly SubmissionRead[];
  attemptMetaMap: Record<string, AttemptMeta>;
  practicalContextMap?: Record<string, PracticalModuleContext>;
  selectedSubmissionId?: string | null;
  onSelectSubmission?: (submissionId: string) => void;
  title?: string;
  subtitle?: string;
  mode?: "gradebook" | "embedded";
}

export function SubmissionHistoryList({
  submissions,
  attemptMetaMap,
  practicalContextMap = {},
  selectedSubmissionId = null,
  onSelectSubmission,
  title,
  subtitle,
  mode = "gradebook",
}: SubmissionHistoryListProps): ReactElement | null {
  if (submissions.length === 0) {
    return null;
  }

  if (mode === "embedded") {
    return (
      <div
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
        data-testid="submission-history-list"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 shrink-0 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              {title ?? `Історія ваших здач (${submissions.length})`}
            </h3>
          </div>
          <Link
            to="/student/gradebook"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            <span>Повні протоколи в заліковці</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-3 space-y-2.5">
          {submissions.map((item) => {
            const attemptMeta = attemptMetaMap[item.id];
            const hasFailedCriteria = item.grading_report.failed_count > 0;
            return (
              <div
                key={item.id}
                data-testid={`submission-history-item-${item.id}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {attemptMeta !== undefined && (
                      <span className="rounded-md bg-white px-2 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-200">
                        Спроба №{attemptMeta.attemptNumber}
                        {attemptMeta.isBestAttempt ? " • найкраща" : ""}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Clock className="h-3 w-3" />
                      {formatShortDateTime(item.submitted_at)}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center rounded-lg px-2.5 py-0.5 font-mono text-xs font-bold ${getScoreBadgeClasses(
                      item.final_score,
                      item.max_score
                    )}`}
                  >
                    {item.final_score.toFixed(1)}/
                    {formatCompactScore(item.max_score)} б.
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-0.5 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3 w-3" />
                    {item.grading_report.passed_count} вик.
                  </span>

                  {hasFailedCriteria && (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-800">
                      <XCircle className="h-3 w-3" />
                      {item.grading_report.failed_count} пом.
                    </span>
                  )}

                  {item.is_late && (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800">
                      <Clock className="h-3 w-3" />
                      Із запізненням
                    </span>
                  )}

                  {item.is_resubmission_locked && (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">
                      <Lock className="h-3 w-3" />
                      Затверджено
                    </span>
                  )}

                  {item.is_plagiarism_flagged ? (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-rose-300 bg-rose-100 px-1.5 py-0.5 font-bold text-rose-900">
                      <ShieldAlert className="h-3 w-3" />
                      Плагіат
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-medium text-slate-600">
                      <ShieldCheck className="h-3 w-3 text-emerald-600" />
                      Авторство ок
                    </span>
                  )}
                </div>

                {item.teacher_comment !== null &&
                  item.teacher_comment.trim().length > 0 && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-[11px] text-blue-900">
                      <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                      <span className="min-w-0 break-words">
                        {item.teacher_comment}
                      </span>
                    </p>
                  )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <aside
      className="flex flex-col gap-3 lg:sticky lg:top-20 lg:col-span-4 lg:max-h-[calc(100vh-6rem)] lg:self-start"
      aria-label="Історія здач практичних робіт"
      data-testid="submission-history-list"
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-1">
        <h2 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <History className="h-3.5 w-3.5" />
          <span>{title ?? `Історія перевірок (${submissions.length})`}</span>
        </h2>
        <span className="text-[11px] text-slate-400">
          {subtitle ?? "Оберіть запис для розбору"}
        </span>
      </div>

      <div className="max-h-[55vh] min-h-0 space-y-2.5 overflow-y-auto p-0.5 pr-1 lg:max-h-none">
        {submissions.map((item) => {
          const isSelected = selectedSubmissionId === item.id;
          const context = practicalContextMap[item.practical_id];
          const resolvedSlug =
            item.course_slug ?? context?.courseSlug ?? "word";
          const courseMeta = COURSE_BADGE_META[resolvedSlug];
          const attemptMeta = attemptMetaMap[item.id];
          const hasFailedCriteria = item.grading_report.failed_count > 0;

          return (
            <button
              key={item.id}
              type="button"
              data-testid={`submission-history-item-${item.id}`}
              onClick={() => onSelectSubmission?.(item.id)}
              className={`w-full rounded-2xl border p-3.5 text-left transition-all sm:p-4 ${
                isSelected
                  ? "border-blue-600 bg-blue-50/50 shadow-xs ring-1 ring-blue-600"
                  : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/70"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${courseMeta.pillClass}`}
                >
                  {courseMeta.shortLabel}
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  {attemptMeta !== undefined && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      Спроба №{attemptMeta.attemptNumber}
                      {attemptMeta.isLatestAttempt ? " • акт." : ""}
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-xs font-bold ${getScoreBadgeClasses(
                      item.final_score,
                      item.max_score
                    )}`}
                  >
                    {item.final_score.toFixed(1)}/
                    {formatCompactScore(item.max_score)}
                  </span>
                </div>
              </div>

              <h3 className="mt-2 line-clamp-2 text-sm font-bold text-slate-900">
                {item.practical_title ??
                  context?.moduleTitle ??
                  "Практична робота"}
              </h3>

              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-0.5 rounded-md border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 font-semibold text-indigo-800">
                  <Sparkles className="h-3 w-3" />В №{item.variant_number}
                </span>

                <span className="inline-flex items-center gap-0.5 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3 w-3" />
                  {item.grading_report.passed_count}
                </span>

                {hasFailedCriteria && (
                  <span className="inline-flex items-center gap-0.5 rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-800">
                    <XCircle className="h-3 w-3" />
                    {item.grading_report.failed_count} пом.
                  </span>
                )}

                {item.is_late && (
                  <span className="inline-flex items-center gap-0.5 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800">
                    <Clock className="h-3 w-3" />
                    Пізно
                  </span>
                )}

                {item.is_plagiarism_flagged ? (
                  <span className="inline-flex items-center gap-0.5 rounded-md border border-rose-300 bg-rose-100 px-1.5 py-0.5 font-bold text-rose-900">
                    <ShieldAlert className="h-3 w-3" />
                    Плагіат
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-medium text-slate-600">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" />
                    Ок
                  </span>
                )}

                {item.teacher_comment !== null &&
                  item.teacher_comment.trim().length > 0 && (
                    <span
                      className="inline-flex items-center gap-0.5 rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-semibold text-blue-800"
                      title="Є коментар викладача"
                    >
                      <MessageSquareQuote className="h-3 w-3" />
                      Відгук
                    </span>
                  )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatShortDateTime(item.submitted_at)}
                </span>
                <span className="font-semibold text-blue-600">
                  {isSelected ? "Відкрито →" : "Детальніше"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

export default SubmissionHistoryList;
