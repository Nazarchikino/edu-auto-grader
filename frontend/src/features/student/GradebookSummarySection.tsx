import type { ReactElement } from "react";
import {
  Award,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { COURSE_SLUGS } from "../../types/course";
import {
  COURSE_BADGE_META,
  type CourseFilterOption,
  type GradebookStats,
  type SubmissionStatusFilter,
} from "./gradebookUtils";

export interface GradebookSummarySectionProps {
  studentFullName: string;
  studentGroupCode: string;
  studentListNumber: number;
  stats: GradebookStats;
  totalSubmissionsCount: number;
  isFetchingAny: boolean;
  selectedCourse: CourseFilterOption;
  statusFilter: SubmissionStatusFilter;
  searchQuery: string;
  onRefreshAll: () => void;
  onSelectCourse: (course: CourseFilterOption) => void;
  onChangeStatusFilter: (status: SubmissionStatusFilter) => void;
  onChangeSearchQuery: (query: string) => void;
}

export function GradebookSummarySection({
  studentFullName,
  studentGroupCode,
  studentListNumber,
  stats,
  totalSubmissionsCount,
  isFetchingAny,
  selectedCourse,
  statusFilter,
  searchQuery,
  onRefreshAll,
  onSelectCourse,
  onChangeStatusFilter,
  onChangeSearchQuery,
}: GradebookSummarySectionProps): ReactElement {
  return (
    <>
      {/* Верхній блок: паспорт студента та зведені KPI заліковки */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <ClipboardList className="h-3.5 w-3.5 shrink-0" />
              Електронна залікова книжка студента
            </div>
            <h1 className="text-lg font-bold text-slate-900 sm:text-2xl">
              Журнал здач та розбір помилок автоперевірки
            </h1>
            <p className="max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              Переглядайте підсумкові бали за практичні роботи з{" "}
              <span className="font-semibold text-slate-800">
                Word, Excel, Access та HTML
              </span>
              , аналізуйте протоколи виконання кожного критерію та перевіряйте
              статус авторства (SHA-256 / <code>docProps/core.xml</code>).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs sm:px-4 sm:py-2.5">
              <span className="block text-slate-500">Студент / Група</span>
              <span className="mt-0.5 block text-sm font-bold text-slate-900">
                {studentFullName} • {studentGroupCode}
              </span>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs sm:px-4 sm:py-2.5">
              <span className="block text-indigo-700">Номер у списку</span>
              <span className="mt-0.5 block text-sm font-bold text-indigo-950">
                №{studentListNumber}
              </span>
            </div>
            <button
              type="button"
              onClick={onRefreshAll}
              disabled={isFetchingAny}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetchingAny ? "animate-spin" : ""}`}
              />
              <span>Оновити</span>
            </button>
          </div>
        </div>

        {/* 4 KPI-картки успішності */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Набрано балів (найкращі здачі)</span>
              <Award className="h-4 w-4 shrink-0 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {stats.totalEarnedPoints.toFixed(1)}{" "}
              <span className="text-sm font-normal text-slate-500">
                / {stats.totalMaxPoints.toFixed(1)} б.
              </span>
            </p>
            <p className="mt-1 text-xs font-medium text-blue-700">
              Середня результативність: {stats.averageScorePercent}%
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  stats.averageScorePercent >= 80
                    ? "bg-emerald-500"
                    : stats.averageScorePercent >= 60
                      ? "bg-blue-600"
                      : stats.averageScorePercent >= 40
                        ? "bg-amber-500"
                        : "bg-rose-500"
                }`}
                style={{
                  width: `${Math.min(100, Math.max(0, stats.averageScorePercent))}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Здані практичні роботи</span>
              <TrendingUp className="h-4 w-4 shrink-0 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {stats.submittedPracticalsCount}{" "}
              <span className="text-sm font-normal text-slate-500">
                / {stats.totalPracticalsInCurriculum}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Усього спроб перевірки: {stats.totalAttempts}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Баланс критеріїв (актуальні)</span>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-emerald-700">
                {stats.totalPassedCriteria} ✓
              </span>
              <span className="text-base font-bold text-rose-600">
                {stats.totalFailedCriteria} ✗
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Виконано / провалено правил автоперевірки
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Контроль доброчесності</span>
              {stats.flaggedCount > 0 ? (
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600" />
              ) : (
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              )}
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {stats.cleanCount}{" "}
              <span className="text-sm font-normal text-slate-500">
                підтверджено
              </span>
            </p>
            <p
              className={`mt-1 text-xs font-medium ${
                stats.flaggedCount > 0 ? "text-rose-700" : "text-emerald-700"
              }`}
            >
              {stats.flaggedCount > 0
                ? `Потребують уваги (плагіат): ${stats.flaggedCount}`
                : "Порушень авторства не зафіксовано"}
            </p>
          </div>
        </div>
      </section>

      {/* Панель фільтрів та пошуку по заліковці */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col justify-between gap-3.5 lg:flex-row lg:items-center">
          <div
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1"
            role="tablist"
            aria-label="Фільтр заліковки за дисципліною"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCourse === "all"}
              onClick={() => onSelectCourse("all")}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCourse === "all"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-white hover:text-slate-900"
              }`}
            >
              Усі дисципліни ({totalSubmissionsCount})
            </button>

            {COURSE_SLUGS.map((slug) => {
              const meta = COURSE_BADGE_META[slug];
              const isSelected = selectedCourse === slug;
              return (
                <button
                  key={slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCourse(slug)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-auto sm:min-w-[230px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => onChangeSearchQuery(event.target.value)}
                placeholder="Пошук за назвою або правилом..."
                className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Фільтр статусу здачі"
              value={statusFilter}
              onChange={(event) =>
                onChangeStatusFilter(
                  event.target.value as SubmissionStatusFilter
                )
              }
              className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none sm:w-auto"
            >
              <option value="all">Усі спроби здачі</option>
              <option value="latest_only">Лише актуальні спроби</option>
              <option value="with_errors">Із помилками критеріїв</option>
              <option value="with_comment">З коментарем викладача</option>
              <option value="plagiarism_flagged">Підозра на плагіат</option>
            </select>
          </div>
        </div>
      </section>
    </>
  );
}

export default GradebookSummarySection;
