import type { ReactElement } from "react";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { extractApiErrorMessage } from "../../context/AuthContext";
import { ReviewInspectionPanel } from "../../features/teacher/review-queue/ReviewInspectionPanel";
import { ReviewQueueFilters } from "../../features/teacher/review-queue/ReviewQueueFilters";
import { ReviewQueueList } from "../../features/teacher/review-queue/ReviewQueueList";
import { REVIEW_QUEUE_PAGE_LIMIT } from "../../features/teacher/review-queue/reviewQueueUtils";
import { useReviewQueue } from "../../features/teacher/review-queue/useReviewQueue";

export function ReviewQueuePage(): ReactElement {
  const rq = useReviewQueue();

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <ReviewQueueFilters
        courses={rq.courses}
        visibleGroups={rq.visibleGroups}
        selectedCourseId={rq.selectedCourseId}
        selectedGroupId={rq.selectedGroupId}
        includeArchived={rq.includeArchived}
        filterMode={rq.filterMode}
        counts={rq.counts}
        isFetching={rq.isFetchingQueue}
        feedbackBanner={rq.feedbackBanner}
        onCourseChange={(courseId) => {
          rq.setSelectedCourseId(courseId);
          rq.setOffset(0);
        }}
        onGroupChange={(groupId) => {
          rq.setSelectedGroupId(groupId);
          rq.setOffset(0);
        }}
        onIncludeArchivedChange={(checked) => {
          rq.setIncludeArchived(checked);
          rq.setOffset(0);
        }}
        onFilterModeChange={(mode) => {
          rq.setFilterMode(mode);
          rq.setOffset(0);
        }}
        onRefresh={() => void rq.refetchQueue()}
        onDismissFeedback={() => rq.setFeedbackBanner(null)}
      />

      {rq.isLoadingQueue ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10">
          <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Завантаження черги здач практичних робіт...
          </p>
        </div>
      ) : rq.isQueueError ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Не вдалося завантажити чергу здач
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {extractApiErrorMessage(
              rq.queueError,
              "Сталася помилка під час отримання списку робіт."
            )}
          </p>
          <button
            type="button"
            onClick={() => void rq.refetchQueue()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            Повторити
          </button>
        </div>
      ) : rq.items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            Черга за обраним фільтром порожня
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {rq.filterMode === "unreviewed"
              ? "Усі актуальні роботи студентів уже перевірені."
              : "Немає здач, що відповідають поточним параметрам фільтрації."}
          </p>
          {rq.filterMode !== "all" && rq.counts.all > 0 && (
            <button
              type="button"
              onClick={() => {
                rq.setFilterMode("all");
                rq.setOffset(0);
              }}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Переглянути всі здачі ({rq.counts.all})
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
          <ReviewQueueList
            items={rq.items}
            total={rq.total}
            offset={rq.offset}
            selectedSubmissionId={rq.activeItem?.submission_id ?? null}
            onSelectSubmission={rq.setSelectedSubmissionId}
            onPrevPage={() =>
              rq.setOffset((prev) => Math.max(0, prev - REVIEW_QUEUE_PAGE_LIMIT))
            }
            onNextPage={() =>
              rq.setOffset((prev) => prev + REVIEW_QUEUE_PAGE_LIMIT)
            }
          />

          {rq.activeItem !== null && (
            <ReviewInspectionPanel
              activeItem={rq.activeItem}
              passedCriteriaCount={rq.passedCriteriaCount}
              htmlViewTab={rq.htmlViewTab}
              manualScoreInput={rq.manualScoreInput}
              teacherCommentInput={rq.teacherCommentInput}
              lockResubmissionInput={rq.lockResubmissionInput}
              isDownloadingFile={rq.isDownloadingFile}
              downloadError={rq.downloadError}
              isSavingGrade={rq.isSavingGrade}
              commentTextareaRef={rq.commentTextareaRef}
              onHtmlViewTabChange={rq.setHtmlViewTab}
              onDownloadSubmission={(item) =>
                void rq.handleDownloadSubmission(item)
              }
              onApplyQuickAdjustment={rq.handleApplyQuickAdjustment}
              onManualScoreChange={(value) => {
                rq.setManualScoreInput(value);
                rq.setPendingScoreAdjustment(null);
              }}
              onTeacherCommentChange={rq.setTeacherCommentInput}
              onSelectCommentTemplate={rq.handleSelectCommentTemplate}
              onLockResubmissionChange={rq.setLockResubmissionInput}
              onSubmitForm={rq.handleFormSubmit}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default ReviewQueuePage;
