import type { ReactElement } from "react";
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
} from "lucide-react";
import type {
  AcademicGroupRead,
  ReviewQueueCountsRead,
  ReviewQueueFilterMode,
} from "../../../types/api";
import type { CourseRead } from "../../../types/course";
import { FILTER_TABS } from "./reviewQueueUtils";

export interface ReviewQueueFiltersProps {
  courses: readonly CourseRead[];
  visibleGroups: readonly AcademicGroupRead[];
  selectedCourseId: string;
  selectedGroupId: string;
  includeArchived: boolean;
  filterMode: ReviewQueueFilterMode;
  counts: ReviewQueueCountsRead;
  isFetching: boolean;
  feedbackBanner: { type: "success" | "error"; text: string } | null;
  onCourseChange: (courseId: string) => void;
  onGroupChange: (groupId: string) => void;
  onIncludeArchivedChange: (checked: boolean) => void;
  onFilterModeChange: (mode: ReviewQueueFilterMode) => void;
  onRefresh: () => void;
  onDismissFeedback: () => void;
}

export function ReviewQueueFilters({
  courses,
  visibleGroups,
  selectedCourseId,
  selectedGroupId,
  includeArchived,
  filterMode,
  counts,
  isFetching,
  feedbackBanner,
  onCourseChange,
  onGroupChange,
  onIncludeArchivedChange,
  onFilterModeChange,
  onRefresh,
  onDismissFeedback,
}: ReviewQueueFiltersProps): ReactElement {
  return (
    <section
      data-testid="review-queue-filters"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <ClipboardCheck className="h-3.5 w-3.5" />
            Робоче місце швидкої перевірки викладача
          </div>
          <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
            Черга здач практичних робіт
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Переглядайте актуальні роботи студентів, додавайте бонуси за творчу
            частину до 12 б., реагуйте на плагіат і переходьте до наступної
            роботи натисканням{" "}
            <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
              Ctrl+Enter
            </kbd>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Фільтр за курсом"
            value={selectedCourseId}
            onChange={(event) => onCourseChange(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="all">Усі мої курси</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Фільтр за групою"
            value={selectedGroupId}
            onChange={(event) => onGroupChange(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="all">Усі групи</option>
            {visibleGroups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.code} ({group.course_year} курс)
                {group.is_archived ? " — Архів" : ""}
              </option>
            ))}
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
            <input
              type="checkbox"
              checked={includeArchived}
              onChange={(event) =>
                onIncludeArchivedChange(event.target.checked)
              }
              className="h-3.5 w-3.5 rounded accent-blue-600"
            />
            <Archive className="h-3.5 w-3.5 text-slate-500" />
            <span>Архівні групи</span>
          </label>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Оновити
          </button>
        </div>
      </div>

      {/* Вкладки-фільтри із живими лічильниками */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        {FILTER_TABS.map((tab) => {
          const isActive = filterMode === tab.mode;
          const countVal = counts[tab.mode];
          return (
            <button
              key={tab.mode}
              type="button"
              data-testid={`review-queue-tab-${tab.mode}`}
              onClick={() => onFilterModeChange(tab.mode)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? tab.activeClass
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  isActive ? "bg-white/20 text-white" : tab.badgeClass
                }`}
              >
                {countVal}
              </span>
            </button>
          );
        })}
      </div>

      {feedbackBanner !== null && (
        <div
          role="status"
          className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            feedbackBanner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackBanner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{feedbackBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={onDismissFeedback}
            className="underline"
          >
            Закрити
          </button>
        </div>
      )}
    </section>
  );
}
