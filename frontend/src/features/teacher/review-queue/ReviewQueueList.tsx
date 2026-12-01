import type { ReactElement } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { ReviewQueueItemRead } from "../../../types/api";
import {
  FORMAT_LABELS,
  REVIEW_QUEUE_PAGE_LIMIT,
  formatReviewDateTime,
  formatReviewPoints,
} from "./reviewQueueUtils";

export interface ReviewQueueListProps {
  items: readonly ReviewQueueItemRead[];
  total: number;
  offset: number;
  selectedSubmissionId: string | null;
  onSelectSubmission: (submissionId: string) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export function ReviewQueueList({
  items,
  total,
  offset,
  selectedSubmissionId,
  onSelectSubmission,
  onPrevPage,
  onNextPage,
}: ReviewQueueListProps): ReactElement {
  const canGoPrev = offset > 0;
  const canGoNext = offset + REVIEW_QUEUE_PAGE_LIMIT < total;

  return (
    <aside
      data-testid="review-queue-list"
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]"
    >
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
          const isSelected = selectedSubmissionId === item.submission_id;
          const formatMeta = FORMAT_LABELS[item.format_type];
          return (
            <button
              key={item.submission_id}
              type="button"
              data-testid={`review-queue-item-${item.submission_id}`}
              onClick={() => onSelectSubmission(item.submission_id)}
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
                    {formatReviewPoints(item.final_score)}{" "}
                    <span className="text-[11px] font-normal text-slate-500">
                      / {formatReviewPoints(item.max_score)}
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
                        {formatReviewPoints(item.manual_bonus_max)} б.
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
                  {formatReviewDateTime(item.submitted_at)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {total > REVIEW_QUEUE_PAGE_LIMIT && (
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-3 py-2.5">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={onPrevPage}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Назад
          </button>
          <span className="text-[11px] font-medium text-slate-500">
            Стор. {Math.floor(offset / REVIEW_QUEUE_PAGE_LIMIT) + 1} /{" "}
            {Math.ceil(total / REVIEW_QUEUE_PAGE_LIMIT)}
          </span>
          <button
            type="button"
            disabled={!canGoNext}
            onClick={onNextPage}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            Далі
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </aside>
  );
}
