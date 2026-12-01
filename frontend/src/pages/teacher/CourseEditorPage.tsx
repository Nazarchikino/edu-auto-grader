import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  HelpCircle,
  Layers,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import { extractApiErrorMessage } from "../../context/AuthContext";
import { CourseDeleteModal } from "../../features/teacher/course-editor/CourseDeleteModal";
import { CourseHeaderSection } from "../../features/teacher/course-editor/CourseHeaderSection";
import { CourseModulesSidebar } from "../../features/teacher/course-editor/CourseModulesSidebar";
import { ModuleLectureEditor } from "../../features/teacher/course-editor/ModuleLectureEditor";
import { ModulePracticalEditor } from "../../features/teacher/course-editor/ModulePracticalEditor";
import { ModuleQuizBankEditor } from "../../features/teacher/course-editor/ModuleQuizBankEditor";
import { useCourseEditor } from "../../features/teacher/course-editor/useCourseEditor";

export function CourseEditorPage(): ReactElement {
  const ed = useCourseEditor();

  if (ed.isLoadingCourses) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          Завантаження конструктора навчальних курсів та модулів...
        </p>
      </div>
    );
  }

  if (ed.isCoursesError) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Не вдалося завантажити навчальні курси
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          {extractApiErrorMessage(
            ed.coursesError,
            "Сталася помилка під час звернення до сервера."
          )}
        </p>
        <button
          type="button"
          onClick={() => void ed.refetchCourses()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4" />
          Спробувати знову
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <CourseHeaderSection
        courseList={ed.courseList}
        activeCourse={ed.activeCourse}
        activePracticalId={ed.activePracticalId}
        missingCourseSlugs={ed.missingCourseSlugs}
        courseTitle={ed.courseTitle}
        courseDescription={ed.courseDescription}
        feedbackBanner={ed.feedbackBanner}
        isCreatingCoursePending={ed.isCreatingCoursePending}
        isUpdatingCoursePending={ed.isUpdatingCoursePending}
        onSelectCourse={ed.setSelectedCourseId}
        onCourseTitleChange={ed.setCourseTitle}
        onCourseDescriptionChange={ed.setCourseDescription}
        onCreateCourse={ed.createCourse}
        onUpdateCourse={ed.updateCourse}
        onFeedback={ed.setFeedbackBanner}
      />

      {ed.activeCourse !== null && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <CourseModulesSidebar
            activeCourse={ed.activeCourse}
            selectedModuleId={ed.selectedModuleId}
            isCreatingModule={ed.isCreatingModulePending}
            isReorderingModules={ed.isReorderingModules}
            onSelectModule={ed.setSelectedModuleId}
            onCreateModule={ed.createModule}
            onMoveModule={ed.handleMoveModule}
            onOpenDeleteModal={ed.openDeleteModal}
            onFeedback={ed.setFeedbackBanner}
          />

          <div className="lg:col-span-8">
            {ed.selectedModuleId === null ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
                <Layers className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  Оберіть або створіть навчальний модуль
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Для редагування лекції, тестових питань та практичної роботи
                  оберіть тему у списку ліворуч.
                </p>
              </div>
            ) : ed.isLoadingModule ? (
              <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <p className="mt-2.5 text-xs font-medium text-slate-600">
                  Завантаження матеріалів модуля...
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                {/* Перемикач вкладок модуля */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-3.5">
                  <div
                    className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1"
                    role="tablist"
                  >
                    <button
                      type="button"
                      role="tab"
                      data-testid="course-tab-lecture"
                      aria-selected={ed.activeTab === "lecture"}
                      onClick={() => ed.setActiveTab("lecture")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        ed.activeTab === "lecture"
                          ? "bg-blue-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>1. Лекція (Markdown)</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      data-testid="course-tab-quiz"
                      aria-selected={ed.activeTab === "quiz"}
                      onClick={() => ed.setActiveTab("quiz")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        ed.activeTab === "quiz"
                          ? "bg-blue-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>
                        2. Тест-допуск ({ed.quizQuestions?.length ?? 0})
                      </span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      data-testid="course-tab-practical"
                      aria-selected={ed.activeTab === "practical"}
                      onClick={() => ed.setActiveTab("practical")}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        ed.activeTab === "practical"
                          ? "bg-blue-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      <span>
                        3. Практична та варіанти ({ed.variantDrafts.length})
                      </span>
                    </button>
                  </div>

                  {ed.activePracticalId !== null && (
                    <div className="flex flex-wrap items-center gap-2">
                      {ed.practicalTeacher?.needs_rules_review === true && (
                        <span
                          title="Стартові правила потребують перевірки викладачем або додаткової ручної оцінки"
                          className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800"
                        >
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>
                            Потребує перевірки правил / ручного дооцінювання
                          </span>
                        </span>
                      )}
                      <Link
                        to={`/teacher/rules?practicalId=${ed.activePracticalId}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>
                          Правила автоперевірки (
                          {ed.practicalTeacher?.grading_rules.length ?? 0})
                        </span>
                      </Link>
                    </div>
                  )}
                </div>

                {ed.activeTab === "lecture" && (
                  <ModuleLectureEditor
                    courseId={ed.activeCourse.id}
                    moduleOrderIndex={ed.moduleOrderIndex}
                    moduleTitle={ed.moduleTitle}
                    moduleQuizSampleSize={ed.moduleQuizSampleSize}
                    moduleLectureContent={ed.moduleLectureContent}
                    totalQuizQuestionsCount={
                      ed.quizQuestions?.length ??
                      ed.moduleDetail?.total_quiz_questions_count ??
                      0
                    }
                    isSavingModule={ed.isSavingModule}
                    onOrderIndexChange={ed.setModuleOrderIndex}
                    onTitleChange={ed.setModuleTitle}
                    onQuizSampleSizeChange={ed.setModuleQuizSampleSize}
                    onLectureContentChange={ed.setModuleLectureContent}
                    onSaveModuleLecture={ed.handleSaveModuleLecture}
                    onFeedback={ed.setFeedbackBanner}
                  />
                )}

                {ed.activeTab === "quiz" && (
                  <ModuleQuizBankEditor
                    moduleId={ed.selectedModuleId}
                    quizQuestions={ed.quizQuestions}
                    isLoadingQuizQuestions={ed.isLoadingQuizQuestions}
                    moduleQuizSampleSize={ed.moduleQuizSampleSize}
                    isSavingModule={ed.isSavingModule}
                    onQuizSampleSizeChange={ed.setModuleQuizSampleSize}
                    onSaveQuizSampleSize={ed.handleSaveModuleQuizSampleSize}
                    onFeedback={ed.setFeedbackBanner}
                  />
                )}

                {ed.activeTab === "practical" && (
                  <ModulePracticalEditor
                    activeCourse={ed.activeCourse}
                    selectedModuleId={ed.selectedModuleId}
                    moduleDetail={ed.moduleDetail}
                    moduleTitle={ed.moduleTitle}
                    activePracticalId={ed.activePracticalId}
                    practicalTeacher={ed.practicalTeacher}
                    isLoadingPractical={ed.isLoadingPractical}
                    isDeleting={ed.isDeleting}
                    practicalTitle={ed.practicalTitle}
                    practicalFormat={ed.practicalFormat}
                    practicalMaxScore={ed.practicalMaxScore}
                    practicalInstructions={ed.practicalInstructions}
                    variantDrafts={ed.variantDrafts}
                    onPracticalTitleChange={ed.setPracticalTitle}
                    onPracticalFormatChange={ed.setPracticalFormat}
                    onPracticalMaxScoreChange={ed.setPracticalMaxScore}
                    onPracticalInstructionsChange={ed.setPracticalInstructions}
                    onAddVariantDraft={ed.handleAddVariantDraft}
                    onRemoveVariantDraft={ed.handleRemoveVariantDraft}
                    onUpdateVariantDraft={ed.handleUpdateVariantDraft}
                    onOpenDeleteModal={ed.openDeleteModal}
                    onFeedback={ed.setFeedbackBanner}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {ed.deleteTarget !== null && (
        <CourseDeleteModal
          target={ed.deleteTarget}
          isDeleting={ed.isDeleting}
          errorMessage={ed.deleteModalError}
          onClose={ed.closeDeleteModal}
          onConfirm={ed.handleConfirmDelete}
        />
      )}
    </div>
  );
}

export default CourseEditorPage;
