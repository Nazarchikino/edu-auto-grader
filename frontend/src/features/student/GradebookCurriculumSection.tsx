import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Lock,
  Unlock,
} from "lucide-react";
import type { CourseRead } from "../../types/course";
import {
  COURSE_BADGE_META,
  formatCompactScore,
  getSoftScoreBadgeClasses,
} from "./gradebookUtils";

export interface GradebookCurriculumSectionProps {
  courses: readonly CourseRead[];
}

export function GradebookCurriculumSection({
  courses,
}: GradebookCurriculumSectionProps): ReactElement | null {
  if (courses.length === 0) {
    return null;
  }

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
      data-testid="gradebook-curriculum-section"
    >
      <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Зведена відомість модулів за навчальним планом
          </h2>
          <p className="text-xs text-slate-500">
            Статус складання тестів-допусків та найкращі оцінки практичних робіт
            по кожній дисципліні
          </p>
        </div>
        <Link
          to="/student/courses"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          <span>До каталогу курсів</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 xl:grid-cols-2">
        {courses.map((course) => {
          const meta = COURSE_BADGE_META[course.slug];
          const CourseIcon = meta.icon;
          const sortedModules = [...course.modules].sort(
            (a, b) => a.order_index - b.order_index
          );

          return (
            <div
              key={course.id}
              className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${meta.iconBgClass}`}
                  >
                    <CourseIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.pillClass}`}
                    >
                      {meta.label}
                    </span>
                    <h3 className="mt-0.5 truncate text-sm font-bold text-slate-900">
                      {course.title}
                    </h3>
                  </div>
                </div>

                <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800">
                  {course.progress_percent.toFixed(0)}%
                </span>
              </div>

              {/* Мобільний картковий вигляд (< md) без горизонтального переповнення */}
              <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-3 md:hidden">
                {sortedModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="rounded-lg border border-slate-200/80 bg-white p-3 text-xs"
                  >
                    <p className="break-words font-semibold text-slate-900">
                      Тема №{mod.order_index}. {mod.title}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {mod.quiz_passed ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Тест:{" "}
                            {mod.best_quiz_score !== null
                              ? `${mod.best_quiz_score.toFixed(0)}%`
                              : "ОК"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                            <Lock className="h-3 w-3" />
                            Тест &lt; 70%
                          </span>
                        )}

                        {mod.practical_score !== null ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${getSoftScoreBadgeClasses(
                              mod.practical_score,
                              mod.practical_max_score ?? 12
                            )}`}
                          >
                            <Award className="h-3 w-3" />
                            {mod.practical_score.toFixed(1)}
                            {mod.practical_max_score !== null
                              ? ` / ${formatCompactScore(mod.practical_max_score)}`
                              : ""}{" "}
                            б.
                          </span>
                        ) : mod.quiz_passed && mod.practical_id !== null ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                            <Unlock className="h-3 w-3" />
                            Доступно
                          </span>
                        ) : null}
                      </div>

                      <Link
                        to={`/student/modules/${mod.id}`}
                        className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-blue-600 hover:underline"
                      >
                        <span>Відкрити</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Десктопна адаптивна таблиця (md+) у безпечному scroll-контейнері */}
              <div className="mt-3 hidden overflow-x-auto rounded-lg border border-slate-200/80 bg-white md:block">
                <table className="min-w-full divide-y divide-slate-200/80 text-xs">
                  <thead className="bg-slate-50/80 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th scope="col" className="px-3 py-2">
                        Модуль
                      </th>
                      <th scope="col" className="px-2.5 py-2 whitespace-nowrap">
                        Тест-допуск
                      </th>
                      <th scope="col" className="px-2.5 py-2 whitespace-nowrap">
                        Практична
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-2 text-right whitespace-nowrap"
                      >
                        Перехід
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {sortedModules.map((mod) => (
                      <tr key={mod.id} className="hover:bg-slate-50/60">
                        <td className="px-3 py-2 font-semibold text-slate-900">
                          Тема №{mod.order_index}. {mod.title}
                        </td>
                        <td className="px-2.5 py-2 whitespace-nowrap">
                          {mod.quiz_passed ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              {mod.best_quiz_score !== null
                                ? `${mod.best_quiz_score.toFixed(0)}%`
                                : "ОК"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                              <Lock className="h-3 w-3" />
                              &lt; 70%
                            </span>
                          )}
                        </td>
                        <td className="px-2.5 py-2 whitespace-nowrap">
                          {mod.practical_score !== null ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${getSoftScoreBadgeClasses(
                                mod.practical_score,
                                mod.practical_max_score ?? 12
                              )}`}
                            >
                              <Award className="h-3 w-3" />
                              {mod.practical_score.toFixed(1)}
                              {mod.practical_max_score !== null
                                ? ` / ${formatCompactScore(mod.practical_max_score)}`
                                : ""}{" "}
                              б.
                            </span>
                          ) : mod.quiz_passed && mod.practical_id !== null ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                              <Unlock className="h-3 w-3" />
                              Доступно
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right whitespace-nowrap">
                          <Link
                            to={`/student/modules/${mod.id}`}
                            className="font-semibold text-blue-600 hover:underline"
                          >
                            Відкрити
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default GradebookCurriculumSection;
