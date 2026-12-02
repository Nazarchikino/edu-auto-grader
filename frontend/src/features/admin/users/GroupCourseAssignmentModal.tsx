import { useState, type FormEvent, type ReactElement } from "react";
import { AlertCircle, BookOpen, Loader2, X } from "lucide-react";
import type { AcademicGroupRead } from "../../../types/api";
import type { CourseRead } from "../../../types/course";
import { COURSE_SLUG_BADGES } from "./adminUsersUtils";

export interface GroupCourseAssignmentModalProps {
  group: AcademicGroupRead;
  courses: readonly CourseRead[];
  isSaving: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (groupId: string, courseIds: string[]) => void;
}

export function GroupCourseAssignmentModal({
  group,
  courses,
  isSaving,
  errorMessage,
  onClose,
  onSubmit,
}: GroupCourseAssignmentModalProps): ReactElement {
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([
    ...group.assigned_course_ids,
  ]);

  const toggleCourse = (courseId: string): void => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit(group.id, selectedCourseIds);
  };

  return (
    <div
      data-testid="admin-assign-courses-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-courses-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="assign-courses-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Призначити курси групі «{group.code}»
              </h3>
              <p className="text-xs text-slate-500">
                Студенти цієї групи бачитимуть і зможуть здавати лише обрані
                дисципліни
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
            aria-label="Закрити вікно призначення курсів"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errorMessage !== null && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Обрано дисциплін: {selectedCourseIds.length} із {courses.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCourseIds(courses.map((c) => c.id))}
                className="font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Обрати всі
              </button>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={() => setSelectedCourseIds([])}
                className="font-semibold text-slate-500 hover:text-slate-700"
              >
                Зняти всі
              </button>
            </div>
          </div>

          {courses.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
              У системі ще не створено жодного навчального курсу.
            </p>
          ) : (
            <div className="space-y-2">
              {courses.map((course) => {
                const isChecked = selectedCourseIds.includes(course.id);
                const slugMeta = COURSE_SLUG_BADGES[course.slug];
                return (
                  <label
                    key={course.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                      isChecked
                        ? "border-indigo-300 bg-indigo-50/50"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      data-testid={`admin-assign-course-checkbox-${course.slug}`}
                      checked={isChecked}
                      onChange={() => toggleCourse(course.id)}
                      className="mt-0.5 h-4 w-4 rounded accent-indigo-600"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${slugMeta.badgeClass}`}
                        >
                          {slugMeta.shortLabel}
                        </span>
                        <span className="text-xs font-bold text-slate-900">
                          {course.title}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                        {course.description} • Модулів: {course.total_modules}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              data-testid="admin-assign-courses-save-button"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Зберегти курси
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
