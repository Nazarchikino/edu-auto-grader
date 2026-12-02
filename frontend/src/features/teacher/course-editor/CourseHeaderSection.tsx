import { useState, type FormEvent, type ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Plus,
  Save,
  SlidersHorizontal,
} from "lucide-react";
import type {
  CourseCreate,
  CourseRead,
  CourseSlug,
  CourseUpdate,
} from "../../../types/course";
import { DISCIPLINE_META, type FeedbackBanner } from "./courseEditorUtils";

export interface CourseHeaderSectionProps {
  courseList: readonly CourseRead[];
  activeCourse: CourseRead | null;
  activePracticalId: string | null;
  missingCourseSlugs: readonly CourseSlug[];
  courseTitle: string;
  courseDescription: string;
  feedbackBanner: FeedbackBanner | null;
  isCreatingCoursePending: boolean;
  isUpdatingCoursePending: boolean;
  onSelectCourse: (courseId: string) => void;
  onCourseTitleChange: (value: string) => void;
  onCourseDescriptionChange: (value: string) => void;
  onCreateCourse: (payload: CourseCreate, onCreated?: () => void) => void;
  onUpdateCourse: (payload: CourseUpdate) => void;
  onFeedback: (banner: FeedbackBanner | null) => void;
}

export function CourseHeaderSection({
  courseList,
  activeCourse,
  activePracticalId,
  missingCourseSlugs,
  courseTitle,
  courseDescription,
  feedbackBanner,
  isCreatingCoursePending,
  isUpdatingCoursePending,
  onSelectCourse,
  onCourseTitleChange,
  onCourseDescriptionChange,
  onCreateCourse,
  onUpdateCourse,
  onFeedback,
}: CourseHeaderSectionProps): ReactElement {
  const [isCreatingCourse, setIsCreatingCourse] = useState<boolean>(false);
  const [newCourseSlug, setNewCourseSlug] = useState<CourseSlug>("word");
  const [newCourseTitle, setNewCourseTitle] = useState<string>("");
  const [newCourseDescription, setNewCourseDescription] = useState<string>("");

  const handleCreateCourseSubmit = (
    event: FormEvent<HTMLFormElement>
  ): void => {
    event.preventDefault();
    if (
      newCourseTitle.trim().length < 3 ||
      newCourseDescription.trim().length < 3
    ) {
      onFeedback({
        type: "error",
        text: "Вкажіть коректну назву та опис нового курсу.",
      });
      return;
    }
    onCreateCourse(
      {
        slug: newCourseSlug,
        title: newCourseTitle.trim(),
        description: newCourseDescription.trim(),
      },
      () => {
        setIsCreatingCourse(false);
        setNewCourseTitle("");
        setNewCourseDescription("");
      }
    );
  };

  const handleSaveCourseSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (courseTitle.trim().length < 3 || courseDescription.trim().length < 3) {
      onFeedback({
        type: "error",
        text: "Заповніть назву та опис курсу (щонайменше 3 символи).",
      });
      return;
    }
    onUpdateCourse({
      title: courseTitle.trim(),
      description: courseDescription.trim(),
    });
  };

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <BookOpenCheck className="h-3.5 w-3.5" />
              Кабінет викладача • Конструктор навчального контенту
            </div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Курси, лекції, тести-допуски та індивідуальні варіанти
            </h1>
            <p className="max-w-3xl text-sm text-slate-600">
              Керуйте структурою електронних посібників із дисциплін{" "}
              <span className="font-semibold text-slate-800">
                Word, Excel, Access та HTML
              </span>
              : редагуйте Markdown-лекції, формуйте банк питань тесту-допуску
              (поріг ≥ 70%) та налаштовуйте варіанти практичних робіт.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {missingCourseSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const firstMissing = missingCourseSlugs[0];
                  if (firstMissing !== undefined) {
                    setNewCourseSlug(firstMissing);
                  }
                  setIsCreatingCourse((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                <Plus className="h-4 w-4" />
                <span>Новий курс</span>
              </button>
            )}

            <Link
              to={
                activePracticalId !== null
                  ? `/teacher/rules?practicalId=${activePracticalId}`
                  : "/teacher/rules"
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-slate-800"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Редактор правил перевірки</span>
            </Link>
          </div>
        </div>

        {/* Повідомлення про результат збереження */}
        {feedbackBanner !== null && (
          <div
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
              feedbackBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
            role="status"
          >
            <div className="flex items-center gap-2">
              {feedbackBanner.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span className="font-semibold">{feedbackBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => onFeedback(null)}
              className="text-xs font-bold underline"
            >
              Закрити
            </button>
          </div>
        )}

        {/* Форма створення нового курсу (якщо є вільні дисципліни) */}
        {isCreatingCourse && missingCourseSlugs.length > 0 && (
          <form
            onSubmit={handleCreateCourseSubmit}
            className="mt-5 rounded-2xl border border-blue-200 bg-blue-50/40 p-4 sm:p-5"
          >
            <h3 className="text-sm font-bold text-slate-900">
              Створення нового навчального курсу
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Дисципліна (slug)
                </label>
                <select
                  value={newCourseSlug}
                  onChange={(e) =>
                    setNewCourseSlug(e.target.value as CourseSlug)
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  {missingCourseSlugs.map((slug) => (
                    <option key={slug} value={slug}>
                      {DISCIPLINE_META[slug].label} ({slug})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Назва курсу
                </label>
                <input
                  type="text"
                  required
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="Напр.: Microsoft Word: Оформлення текстових документів"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Анотація курсу
                </label>
                <textarea
                  rows={2}
                  required
                  value={newCourseDescription}
                  onChange={(e) => setNewCourseDescription(e.target.value)}
                  placeholder="Короткий опис навчальної програми..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreatingCourse(false)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                Скасувати
              </button>
              <button
                type="submit"
                disabled={isCreatingCoursePending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Створити курс</span>
              </button>
            </div>
          </form>
        )}

        {/* Вкладки вибору курсу */}
        <div
          className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          role="tablist"
          aria-label="Навчальні курси"
        >
          {courseList.map((course) => {
            const meta = DISCIPLINE_META[course.slug];
            const Icon = meta.icon;
            const isSelected = activeCourse?.id === course.id;

            return (
              <button
                key={course.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectCourse(course.id)}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/50 shadow-xs ring-1 ring-blue-600"
                    : "border-slate-200 bg-slate-50/60 hover:border-blue-300 hover:bg-white"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                  >
                    {meta.shortLabel}
                  </span>
                  <h2 className="mt-1.5 truncate text-sm font-bold text-slate-900">
                    {course.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Модулів: {course.modules.length}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {activeCourse !== null && (
        <form
          onSubmit={handleSaveCourseSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="course-title-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Назва обраного курсу ({DISCIPLINE_META[activeCourse.slug].label}
                  )
                </label>
                <input
                  id="course-title-input"
                  type="text"
                  value={courseTitle}
                  onChange={(e) => onCourseTitleChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="course-desc-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Опис курсу для студентів
                </label>
                <input
                  id="course-desc-input"
                  type="text"
                  value={courseDescription}
                  onChange={(e) => onCourseDescriptionChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isUpdatingCoursePending}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5 text-blue-600" />
              <span>Оновити паспорт курсу</span>
            </button>
          </div>
        </form>
      )}
    </>
  );
}
