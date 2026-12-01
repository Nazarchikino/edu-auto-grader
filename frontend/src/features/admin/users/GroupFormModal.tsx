import { useState, type FormEvent, type ReactElement } from "react";
import { AlertCircle, Building2, Loader2, X } from "lucide-react";
import type {
  AcademicGroupCreate,
  AcademicGroupUpdate,
} from "../../../types/api";
import type { CourseRead } from "../../../types/course";
import {
  COURSE_SLUG_BADGES,
  COURSE_YEARS,
  isAcademicCourseYear,
  type GroupModalState,
  type SpecialtySummary,
} from "./adminUsersUtils";

export interface GroupFormModalProps {
  modal: GroupModalState;
  courses: readonly CourseRead[];
  specialtySummaries: readonly SpecialtySummary[];
  defaultSpecialty: string;
  defaultCourseYear: string;
  isSaving: boolean;
  serverError: string | null;
  onClearServerError: () => void;
  onClose: () => void;
  onCreateGroup: (payload: AcademicGroupCreate) => void;
  onUpdateGroup: (groupId: string, payload: AcademicGroupUpdate) => void;
}

export function GroupFormModal({
  modal,
  courses,
  specialtySummaries,
  defaultSpecialty,
  defaultCourseYear,
  isSaving,
  serverError,
  onClearServerError,
  onClose,
  onCreateGroup,
  onUpdateGroup,
}: GroupFormModalProps): ReactElement {
  const targetGroup = modal.targetGroup;
  const [groupCode, setGroupCode] = useState<string>(
    modal.mode === "edit" && targetGroup !== null ? targetGroup.code : ""
  );
  const [groupSpecialty, setGroupSpecialty] = useState<string>(
    modal.mode === "edit" && targetGroup !== null
      ? targetGroup.specialty
      : defaultSpecialty
  );
  const [groupCourseYear, setGroupCourseYear] = useState<string>(
    modal.mode === "edit" && targetGroup !== null
      ? String(targetGroup.course_year)
      : defaultCourseYear
  );
  const [groupCourseIds, setGroupCourseIds] = useState<string[]>(
    modal.mode === "edit" && targetGroup !== null
      ? [...targetGroup.assigned_course_ids]
      : []
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const displayedError = validationError ?? serverError;

  const toggleCourseSelection = (courseId: string): void => {
    setGroupCourseIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setValidationError(null);
    onClearServerError();

    const cleanedCode = groupCode.trim();
    const cleanedSpecialty = groupSpecialty.trim();
    const parsedYear = Number(groupCourseYear);

    if (cleanedCode.length === 0) {
      setValidationError("Вкажіть шифр академічної групи (наприклад, КН-31).");
      return;
    }
    if (cleanedSpecialty.length === 0) {
      setValidationError("Вкажіть спеціальність академічної групи.");
      return;
    }
    if (!Number.isInteger(parsedYear) || !isAcademicCourseYear(parsedYear)) {
      setValidationError("Курс навчання має бути в межах від 1 до 4.");
      return;
    }

    if (modal.mode === "create") {
      onCreateGroup({
        code: cleanedCode,
        specialty: cleanedSpecialty,
        course_year: parsedYear,
        course_ids: groupCourseIds,
      });
      return;
    }

    if (modal.mode === "edit" && targetGroup !== null) {
      onUpdateGroup(targetGroup.id, {
        code: cleanedCode,
        specialty: cleanedSpecialty,
        course_year: parsedYear,
      });
    }
  };

  return (
    <div
      data-testid="admin-group-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="group-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="group-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {modal.mode === "create"
                  ? "Нова академічна група"
                  : "Редагування групи"}
              </h3>
              <p className="text-xs text-slate-500">
                Довідник навчальних груп і спеціальностей
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Закрити вікно"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {displayedError !== null && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{displayedError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="admin-group-code"
                className="block text-xs font-semibold text-slate-700"
              >
                Шифр групи *
              </label>
              <input
                id="admin-group-code"
                type="text"
                required
                maxLength={32}
                value={groupCode}
                onChange={(event) => setGroupCode(event.target.value)}
                placeholder="Наприклад, КН-31"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-group-year"
                className="block text-xs font-semibold text-slate-700"
              >
                Курс навчання *
              </label>
              <select
                id="admin-group-year"
                value={groupCourseYear}
                onChange={(event) => setGroupCourseYear(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {COURSE_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year} курс
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-group-specialty"
              className="block text-xs font-semibold text-slate-700"
            >
              Спеціальність *
            </label>
            <input
              id="admin-group-specialty"
              type="text"
              required
              maxLength={128}
              list="college-specialties-list"
              value={groupSpecialty}
              onChange={(event) => setGroupSpecialty(event.target.value)}
              placeholder="Наприклад, 122 Комп'ютерні науки"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <datalist id="college-specialties-list">
              {specialtySummaries.map((item) => (
                <option key={item.specialty} value={item.specialty} />
              ))}
            </datalist>
          </div>

          {modal.mode === "create" && courses.length > 0 && (
            <div className="space-y-2.5 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">
                  Призначені навчальні курси ({groupCourseIds.length} із{" "}
                  {courses.length})
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() =>
                      setGroupCourseIds(courses.map((c) => c.id))
                    }
                    className="font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Обрати всі
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => setGroupCourseIds([])}
                    className="font-semibold text-slate-500 hover:text-slate-700"
                  >
                    Очистити
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {courses.map((course) => {
                  const isChecked = groupCourseIds.includes(course.id);
                  const slugMeta = COURSE_SLUG_BADGES[course.slug];
                  return (
                    <label
                      key={course.id}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                        isChecked
                          ? "border-indigo-300 bg-white text-slate-900 shadow-2xs"
                          : "border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCourseSelection(course.id)}
                        className="h-4 w-4 rounded accent-indigo-600"
                      />
                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-flex rounded border px-1.5 py-0.2 text-[10px] font-bold ${slugMeta.badgeClass}`}
                        >
                          {slugMeta.shortLabel}
                        </span>
                        <p className="mt-0.5 truncate font-medium text-slate-800">
                          {course.title}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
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
              data-testid="admin-group-save-button"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {modal.mode === "create" ? "Створити групу" : "Зберегти зміни"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
