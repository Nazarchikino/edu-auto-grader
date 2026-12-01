import { useEffect, useMemo, useState, type ReactElement } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import { GradingReportCard } from "../../components/grading/GradingReportCard";
import { extractApiErrorMessage, useAuth } from "../../context/AuthContext";
import { GradebookCurriculumSection } from "../../features/student/GradebookCurriculumSection";
import { GradebookSummarySection } from "../../features/student/GradebookSummarySection";
import {
  buildAttemptMetaMap,
  buildPracticalContextMap,
  computeGradebookStats,
  fetchMySubmissions,
  fetchStudentCourses,
  filterStudentSubmissions,
  type CourseFilterOption,
  type SubmissionStatusFilter,
} from "../../features/student/gradebookUtils";
import { SubmissionHistoryList } from "../../features/student/SubmissionHistoryList";
import type { SubmissionRead } from "../../types/api";
import type { CourseRead } from "../../types/course";

export function GradebookPage(): ReactElement {
  const { user } = useAuth();

  const [selectedCourse, setSelectedCourse] =
    useState<CourseFilterOption>("all");
  const [statusFilter, setStatusFilter] =
    useState<SubmissionStatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<
    string | null
  >(null);

  const {
    data: submissions,
    isLoading: isLoadingSubmissions,
    isError: isSubmissionsError,
    error: submissionsError,
    refetch: refetchSubmissions,
    isFetching: isFetchingSubmissions,
  } = useQuery<SubmissionRead[]>({
    queryKey: ["submissions-my"],
    queryFn: fetchMySubmissions,
  });

  const {
    data: courses,
    isLoading: isLoadingCourses,
    refetch: refetchCourses,
    isFetching: isFetchingCourses,
  } = useQuery<CourseRead[]>({
    queryKey: ["courses"],
    queryFn: fetchStudentCourses,
  });

  const handleRefreshAll = (): void => {
    void refetchSubmissions();
    void refetchCourses();
  };

  const practicalContextMap = useMemo(
    () => buildPracticalContextMap(courses ?? []),
    [courses]
  );

  const attemptMetaMap = useMemo(
    () => buildAttemptMetaMap(submissions ?? []),
    [submissions]
  );

  const gradebookStats = useMemo(
    () =>
      computeGradebookStats(
        submissions ?? [],
        courses ?? [],
        attemptMetaMap
      ),
    [submissions, courses, attemptMetaMap]
  );

  const filteredSubmissions = useMemo(
    () =>
      filterStudentSubmissions(submissions ?? [], {
        selectedCourse,
        statusFilter,
        searchQuery,
        practicalContextMap,
        attemptMetaMap,
      }),
    [
      submissions,
      selectedCourse,
      statusFilter,
      searchQuery,
      practicalContextMap,
      attemptMetaMap,
    ]
  );

  useEffect(() => {
    if (filteredSubmissions.length === 0) {
      setSelectedSubmissionId(null);
      return;
    }
    const stillExists = filteredSubmissions.some(
      (item) => item.id === selectedSubmissionId
    );
    if (!stillExists) {
      setSelectedSubmissionId(filteredSubmissions[0]?.id ?? null);
    }
  }, [filteredSubmissions, selectedSubmissionId]);

  const activeSubmission = useMemo<SubmissionRead | null>(() => {
    if (selectedSubmissionId === null) {
      return filteredSubmissions[0] ?? null;
    }
    return (
      filteredSubmissions.find((item) => item.id === selectedSubmissionId) ??
      filteredSubmissions[0] ??
      null
    );
  }, [filteredSubmissions, selectedSubmissionId]);

  if (isLoadingSubmissions || isLoadingCourses) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-8">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          Завантаження електронної залікової книжки та звітів автоперевірки...
        </p>
      </div>
    );
  }

  if (isSubmissionsError) {
    const errorMessage = extractApiErrorMessage(
      submissionsError,
      "Не вдалося завантажити дані електронної залікової книжки."
    );
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-white p-5 text-center shadow-xs sm:p-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Помилка завантаження залікової книжки
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">{errorMessage}</p>
        <button
          type="button"
          onClick={handleRefreshAll}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-2xs hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4" />
          Спробувати знову
        </button>
      </div>
    );
  }

  const allSubmissions = submissions ?? [];
  const isFetchingAny = isFetchingSubmissions || isFetchingCourses;
  const activeContext =
    activeSubmission !== null
      ? practicalContextMap[activeSubmission.practical_id]
      : undefined;
  const activeAttemptMeta =
    activeSubmission !== null ? attemptMetaMap[activeSubmission.id] : undefined;

  return (
    <div className="mx-auto max-w-7xl min-w-0 space-y-5 sm:space-y-6">
      <GradebookSummarySection
        studentFullName={user?.full_name ?? "Студент"}
        studentGroupCode={user?.group_code ?? "КН-31"}
        studentListNumber={user?.list_number ?? 1}
        stats={gradebookStats}
        totalSubmissionsCount={allSubmissions.length}
        isFetchingAny={isFetchingAny}
        selectedCourse={selectedCourse}
        statusFilter={statusFilter}
        searchQuery={searchQuery}
        onRefreshAll={handleRefreshAll}
        onSelectCourse={setSelectedCourse}
        onChangeStatusFilter={setStatusFilter}
        onChangeSearchQuery={setSearchQuery}
      />

      {allSubmissions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <BookOpen className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            У заліковій книжці ще немає зданих практичних робіт
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-slate-600">
            Щоб отримати перший деталізований звіт автоперевірки, відкрийте
            навчальний модуль, складіть тест-допуск на ≥ 70% та надішліть
            виконаний файл (<code>.docx</code>, <code>.xlsx</code>,{" "}
            <code>.accdb</code>) або HTML-код.
          </p>
          <Link
            to="/student/courses"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700"
          >
            <span>Перейти до навчальних курсів</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
          <Search className="mx-auto h-9 w-9 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-slate-900">
            За обраними фільтрами здач не знайдено
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Спробуйте скинути параметри пошуку або перемкнути вкладку
            дисципліни.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCourse("all");
              setStatusFilter("all");
              setSearchQuery("");
            }}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Скинути всі фільтри
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <SubmissionHistoryList
            mode="gradebook"
            submissions={filteredSubmissions}
            attemptMetaMap={attemptMetaMap}
            practicalContextMap={practicalContextMap}
            selectedSubmissionId={activeSubmission?.id ?? null}
            onSelectSubmission={setSelectedSubmissionId}
          />

          <div className="min-w-0 space-y-4 lg:col-span-8">
            {activeSubmission !== null && (
              <>
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:px-5">
                  <div className="min-w-0 text-xs text-slate-600">
                    {activeContext !== undefined ? (
                      <span>
                        Дисципліна:{" "}
                        <strong className="text-slate-900">
                          {activeContext.courseTitle}
                        </strong>{" "}
                        • Тема №{activeContext.moduleOrderIndex}:{" "}
                        <strong className="text-slate-900">
                          {activeContext.moduleTitle}
                        </strong>
                      </span>
                    ) : (
                      <span>
                        Протокол автоматичної перевірки здачі практичної роботи
                      </span>
                    )}
                  </div>

                  {activeContext !== undefined && (
                    <Link
                      to={`/student/modules/${activeContext.moduleId}`}
                      className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700"
                    >
                      <span>
                        {activeSubmission.grading_report.failed_count > 0
                          ? "Виправити помилки та перездати"
                          : "Відкрити сторінку модуля"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>

                <GradingReportCard
                  key={activeSubmission.id}
                  submission={activeSubmission}
                  attemptNumber={activeAttemptMeta?.attemptNumber}
                  isLatestAttempt={activeAttemptMeta?.isLatestAttempt}
                />
              </>
            )}
          </div>
        </div>
      )}

      <GradebookCurriculumSection courses={courses ?? []} />
    </div>
  );
}

export default GradebookPage;
