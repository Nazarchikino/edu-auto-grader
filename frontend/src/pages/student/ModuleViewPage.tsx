import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
} from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { extractApiErrorMessage, useAuth } from "../../context/AuthContext";
import { buildAttemptMetaMap } from "../../features/student/gradebookUtils";
import { ModuleHeaderCard } from "../../features/student/ModuleHeaderCard";
import { ModuleLectureSection } from "../../features/student/ModuleLectureSection";
import { ModulePracticalSection } from "../../features/student/ModulePracticalSection";
import { ModuleQuizSection } from "../../features/student/ModuleQuizSection";
import {
  buildPreviewPracticalDetail,
  fetchModuleDetail,
  fetchPracticalSubmissions,
  fetchStudentPractical,
  shouldDisplayDeadlineBanner,
  type ModuleSectionTab,
} from "../../features/student/moduleUtils";
import { StudentPreviewBanner } from "../../features/student/StudentPreviewBanner";
import { useModulePractical } from "../../features/student/useModulePractical";
import { useModuleQuiz } from "../../features/student/useModuleQuiz";
import type { SubmissionRead } from "../../types/api";
import type {
  ModuleDetailRead,
  PracticalStudentRead,
  StudentDeadlineInfoRead,
} from "../../types/course";

export interface ModuleViewPageProps {
  previewMode?: boolean;
}

export function ModuleViewPage({
  previewMode = false,
}: ModuleViewPageProps): ReactElement {
  const { courseId, moduleId } = useParams<{
    courseId?: string;
    moduleId: string;
  }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<ModuleSectionTab>("lecture");
  const [previewVariant, setPreviewVariant] = useState<number>(1);
  const [simulateQuizPassed, setSimulateQuizPassed] = useState<boolean>(true);

  const resolvedModuleId = moduleId ?? "";

  useEffect(() => {
    setActiveTab("lecture");
    setPreviewVariant(1);
    setSimulateQuizPassed(true);
  }, [resolvedModuleId]);

  const {
    data: module,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<ModuleDetailRead>({
    queryKey: previewMode
      ? ["module-preview", resolvedModuleId, previewVariant]
      : ["module", resolvedModuleId],
    queryFn: () =>
      fetchModuleDetail(
        resolvedModuleId,
        previewMode ? previewVariant : undefined
      ),
    enabled: resolvedModuleId.length > 0,
  });

  const practicalId = module?.practical?.id ?? null;
  const effectiveQuizPassed = previewMode
    ? simulateQuizPassed
    : (module?.quiz_passed ?? false);
  const effectivePracticalUnlocked = previewMode
    ? simulateQuizPassed
    : (module?.practical_unlocked ?? false);

  const shouldLoadStudentPractical =
    !previewMode &&
    practicalId !== null &&
    effectivePracticalUnlocked &&
    user?.role === "student";

  const {
    data: fetchedStudentPractical,
    isLoading: isLoadingStudentPractical,
    isError: isStudentPracticalError,
    error: studentPracticalError,
  } = useQuery<PracticalStudentRead>({
    queryKey: ["practical-student", practicalId],
    queryFn: () => fetchStudentPractical(practicalId ?? ""),
    enabled: shouldLoadStudentPractical,
  });

  const { data: practicalSubmissions } = useQuery<SubmissionRead[]>({
    queryKey: ["submissions-my", practicalId],
    queryFn: () => fetchPracticalSubmissions(practicalId ?? ""),
    enabled: shouldLoadStudentPractical,
  });

  const attemptMetaMap = useMemo(
    () => buildAttemptMetaMap(practicalSubmissions ?? []),
    [practicalSubmissions]
  );

  const practicalDetail = useMemo<PracticalStudentRead | undefined>(() => {
    if (!previewMode) {
      return fetchedStudentPractical;
    }
    return buildPreviewPracticalDetail(module);
  }, [previewMode, fetchedStudentPractical, module]);

  const deadlineInfo: StudentDeadlineInfoRead | null = previewMode
    ? null
    : (practicalDetail?.deadline_info ??
      module?.practical?.deadline_info ??
      null);
  const isSubmissionBlockedByPolicy =
    !previewMode && deadlineInfo !== null && !deadlineInfo.can_submit;
  const shouldShowDeadlineBanner =
    !previewMode && shouldDisplayDeadlineBanner(deadlineInfo);

  const totalVariants = Math.max(
    1,
    module?.practical?.total_variants ?? practicalDetail?.total_variants ?? 1
  );

  const invalidateSubmissionRelatedQueries = useCallback(async (): Promise<void> => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["module", resolvedModuleId],
      }),
      queryClient.invalidateQueries({
        queryKey: ["courses"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["practical-student"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["submissions-my"],
      }),
    ]);
  }, [queryClient, resolvedModuleId]);

  const quiz = useModuleQuiz({
    module,
    resolvedModuleId,
    previewMode,
    onInvalidateQueries: invalidateSubmissionRelatedQueries,
  });

  const practical = useModulePractical({
    resolvedModuleId,
    practicalId,
    previewMode,
    resolvedVariantNumber: practicalDetail?.variant_number ?? previewVariant,
    onInvalidateQueries: invalidateSubmissionRelatedQueries,
  });

  const resolvedCourseId = courseId ?? module?.course_id;
  const teacherEditorReturnTo =
    resolvedCourseId !== undefined
      ? `/teacher/courses?courseId=${resolvedCourseId}&moduleId=${resolvedModuleId}`
      : "/teacher/courses";
  const backLinkTo = previewMode ? teacherEditorReturnTo : "/student/courses";
  const backLinkLabel = previewMode
    ? "Повернутися до редактора курсу"
    : "Назад до переліку навчальних курсів";

  if (isLoading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-8">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          Завантаження лекції та тесту-допуску модуля...
        </p>
      </div>
    );
  }

  if (isError || !module) {
    const errorMessage = extractApiErrorMessage(
      error,
      "Не вдалося завантажити навчальний модуль."
    );
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-white p-5 text-center shadow-xs sm:p-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Модуль не вдалося відкрити
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">{errorMessage}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={backLinkTo}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            {previewMode ? "Повернутися до редактора курсу" : "Повернутися до курсів"}
          </Link>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            Повторити спробу
          </button>
        </div>
      </div>
    );
  }

  const hasPractical = module.practical !== null;

  return (
    <div className="mx-auto max-w-5xl min-w-0 space-y-5 sm:space-y-6">
      {previewMode && (
        <StudentPreviewBanner
          teacherEditorReturnTo={teacherEditorReturnTo}
          hasPractical={hasPractical}
          previewVariant={previewVariant}
          totalVariants={totalVariants}
          simulateQuizPassed={simulateQuizPassed}
          onChangePreviewVariant={(nextVariant) => {
            setPreviewVariant(nextVariant);
            practical.clearPreviewFeedback();
          }}
          onChangeSimulateQuizPassed={setSimulateQuizPassed}
        />
      )}

      <ModuleHeaderCard
        module={module}
        previewMode={previewMode}
        backLinkTo={backLinkTo}
        backLinkLabel={backLinkLabel}
        hasPractical={hasPractical}
        effectiveQuizPassed={effectiveQuizPassed}
        effectivePracticalUnlocked={effectivePracticalUnlocked}
        activeTab={activeTab}
        totalQuestions={quiz.totalQuestions}
        totalBankQuestions={quiz.totalBankQuestions}
        isRandomSampleActive={quiz.isRandomSampleActive}
        onSelectTab={setActiveTab}
      />

      {activeTab === "lecture" && (
        <ModuleLectureSection
          lectureContent={module.lecture_content}
          hasPractical={hasPractical}
          onGoToQuiz={() => setActiveTab("quiz")}
        />
      )}

      {activeTab === "quiz" && (
        <ModuleQuizSection
          module={module}
          previewMode={previewMode}
          hasPractical={hasPractical}
          quiz={quiz}
          onGoToLecture={() => setActiveTab("lecture")}
          onGoToPractical={() => setActiveTab("practical")}
        />
      )}

      {activeTab === "practical" && (
        <ModulePracticalSection
          module={module}
          previewMode={previewMode}
          effectivePracticalUnlocked={effectivePracticalUnlocked}
          practicalDetail={practicalDetail}
          isLoadingPractical={previewMode ? false : isLoadingStudentPractical}
          isPracticalError={previewMode ? false : isStudentPracticalError}
          practicalError={previewMode ? null : studentPracticalError}
          deadlineInfo={deadlineInfo}
          isSubmissionBlockedByPolicy={isSubmissionBlockedByPolicy}
          shouldShowDeadlineBanner={shouldShowDeadlineBanner}
          userId={user?.id}
          studentListNumber={user?.list_number ?? 1}
          practical={practical}
          previousSubmissions={practicalSubmissions ?? []}
          attemptMetaMap={attemptMetaMap}
          onGoToQuiz={() => setActiveTab("quiz")}
        />
      )}
    </div>
  );
}

export default ModuleViewPage;
