import type { ReactElement } from "react";
import { AlertCircle, Archive, Loader2, RefreshCw } from "lucide-react";
import { extractApiErrorMessage } from "../../context/AuthContext";
import { GroupDeadlinesModal } from "../../features/teacher/group-journal/GroupDeadlinesModal";
import { JournalControlsBar } from "../../features/teacher/group-journal/JournalControlsBar";
import { JournalErrorAnalyticsPanel } from "../../features/teacher/group-journal/JournalErrorAnalyticsPanel";
import { JournalMatrixTable } from "../../features/teacher/group-journal/JournalMatrixTable";
import { SubmissionInspectionModal } from "../../features/teacher/group-journal/SubmissionInspectionModal";
import { useGroupJournal } from "../../features/teacher/group-journal/useGroupJournal";

export function GroupJournalPage(): ReactElement {
  const j = useGroupJournal();

  if (j.isLoadingGroups || j.isLoadingCourses) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          Завантаження електронного журналу груп та аналітики...
        </p>
      </div>
    );
  }

  if (j.isGroupsError) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Не вдалося завантажити список академічних груп
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          {extractApiErrorMessage(
            j.groupsError,
            "Сталася помилка під час завантаження груп коледжу."
          )}
        </p>
        <button
          type="button"
          onClick={() => void j.refetchGroups()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4" />
          Спробувати знову
        </button>
      </div>
    );
  }

  const selectedCourseTitle =
    j.courseList.find((c) => c.id === j.selectedCourseId)?.title ?? "Курс";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <JournalControlsBar
        visibleGroups={j.visibleGroups}
        selectedGroup={j.selectedGroup}
        selectedGroupId={j.selectedGroupId}
        showArchivedGroups={j.showArchivedGroups}
        archivedGroupsCount={j.archivedGroupsCount}
        courses={j.courseList}
        selectedCourseId={j.selectedCourseId}
        studentSearch={j.studentSearch}
        onlyPlagiarismRows={j.onlyPlagiarismRows}
        journal={j.journal}
        journalStats={j.journalStats}
        exportingFormat={j.exportingFormat}
        isFetchingJournal={j.isFetchingJournal}
        feedbackBanner={j.feedbackBanner}
        onSelectGroup={(groupId) => {
          j.setSelectedGroupId(groupId);
          j.setSelectedSubmissionId(null);
        }}
        onShowArchivedGroupsChange={j.setShowArchivedGroups}
        onSelectCourse={(courseId) => {
          j.setSelectedCourseId(courseId);
          j.setSelectedSubmissionId(null);
        }}
        onStudentSearchChange={j.setStudentSearch}
        onOnlyPlagiarismChange={j.setOnlyPlagiarismRows}
        onExportStatement={(format) => void j.handleExportStatement(format)}
        onRefreshJournal={() => void j.refetchJournal()}
        onOpenDeadlinesModal={() => j.setIsDeadlinesModalOpen(true)}
        onDismissFeedback={() => j.setFeedbackBanner(null)}
      />

      {j.selectedGroupId === null ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <Archive className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Активних академічних груп не знайдено
          </p>
          {j.archivedGroupsCount > 0 && !j.showArchivedGroups && (
            <button
              type="button"
              onClick={() => j.setShowArchivedGroups(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Archive className="h-3.5 w-3.5" />
              Показати архівні групи ({j.archivedGroupsCount})
            </button>
          )}
        </div>
      ) : j.isLoadingJournal ? (
        <div className="flex min-h-[35vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="mt-2.5 text-xs font-medium text-slate-600">
            Формування зведеної відомості успішності групи...
          </p>
        </div>
      ) : j.isJournalError || j.journal === undefined ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-xs">
          <p className="text-sm font-semibold text-rose-700">
            {extractApiErrorMessage(
              j.journalError,
              "Не вдалося завантажити відомість групи."
            )}
          </p>
        </div>
      ) : (
        <>
          <JournalMatrixTable
            journal={j.journal}
            selectedGroup={j.selectedGroup}
            practicalColumnIds={j.practicalColumnIds}
            practicalMetaMap={j.practicalMetaMap}
            filteredRows={j.filteredRows}
            selectedSubmissionId={j.selectedSubmissionId}
            onSelectSubmission={j.setSelectedSubmissionId}
          />

          {j.selectedSubmissionId !== null && (
            <SubmissionInspectionModal
              submissionId={j.selectedSubmissionId}
              selectedGroupId={j.selectedGroupId}
              practicalMetaMap={j.practicalMetaMap}
              onClose={() => j.setSelectedSubmissionId(null)}
              onFeedback={j.setFeedbackBanner}
            />
          )}

          <JournalErrorAnalyticsPanel
            groupCode={j.journal.group_code}
            errorStats={j.journal.error_stats}
            isExporting={j.exportingFormat !== null}
            onExportXlsx={() => void j.handleExportStatement("xlsx")}
          />
        </>
      )}

      {j.isDeadlinesModalOpen &&
        j.selectedGroupId !== null &&
        j.selectedCourseId !== "all" && (
          <GroupDeadlinesModal
            courseId={j.selectedCourseId}
            courseTitle={selectedCourseTitle}
            groupId={j.selectedGroupId}
            groupCode={j.journal?.group_code ?? j.selectedGroup?.code ?? ""}
            onClose={() => j.setIsDeadlinesModalOpen(false)}
            onSaved={(groupCode) => {
              j.setIsDeadlinesModalOpen(false);
              j.setFeedbackBanner({
                type: "success",
                text: `Дедлайни практичних робіт для групи ${groupCode} успішно збережено.`,
              });
            }}
          />
        )}
    </div>
  );
}

export default GroupJournalPage;
