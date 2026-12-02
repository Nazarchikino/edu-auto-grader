import type { ReactElement } from "react";
import {
  Archive,
  BookMarked,
  BookOpen,
  Building2,
  Edit3,
  GraduationCap,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { AcademicGroupRead } from "../../../types/api";
import type { CourseRead } from "../../../types/course";
import {
  COURSE_SLUG_BADGES,
  COURSE_YEARS,
  type CourseYearFilter,
  type DeleteTarget,
  type SpecialtySummary,
} from "./adminUsersUtils";

export interface GroupsManagementTabProps {
  filteredGroups: readonly AcademicGroupRead[];
  specialtySummaries: readonly SpecialtySummary[];
  studentsCountByGroup: Record<string, number>;
  courseById: Record<string, CourseRead>;
  archivedGroupsCount: number;
  courseYearFilter: CourseYearFilter;
  specialtyFilter: string;
  showArchivedGroups: boolean;
  groupSearch: string;
  onCourseYearFilterChange: (value: CourseYearFilter) => void;
  onSpecialtyFilterChange: (value: string) => void;
  onShowArchivedGroupsChange: (checked: boolean) => void;
  onGroupSearchChange: (value: string) => void;
  onResetFilters: () => void;
  onCreateGroup: () => void;
  onInspectGroupStudents: (groupId: string) => void;
  onAssignCourses: (group: AcademicGroupRead) => void;
  onImportForGroup: (groupId: string) => void;
  onEditGroup: (group: AcademicGroupRead) => void;
  onRequestDeleteGroup: (target: DeleteTarget) => void;
}

export function GroupsManagementTab({
  filteredGroups,
  specialtySummaries,
  studentsCountByGroup,
  courseById,
  archivedGroupsCount,
  courseYearFilter,
  specialtyFilter,
  showArchivedGroups,
  groupSearch,
  onCourseYearFilterChange,
  onSpecialtyFilterChange,
  onShowArchivedGroupsChange,
  onGroupSearchChange,
  onResetFilters,
  onCreateGroup,
  onInspectGroupStudents,
  onAssignCourses,
  onImportForGroup,
  onEditGroup,
  onRequestDeleteGroup,
}: GroupsManagementTabProps): ReactElement {
  return (
    <section className="space-y-5" data-testid="admin-groups-tab-panel">
      {/* Довідник спеціальностей */}
      {specialtySummaries.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookMarked className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Довідник спеціальностей коледжу
              </h3>
            </div>
            {specialtyFilter !== "all" && (
              <button
                type="button"
                onClick={() => onSpecialtyFilterChange("all")}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Показати всі спеціальності
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {specialtySummaries.map((item) => {
              const isActive = specialtyFilter === item.specialty;
              return (
                <button
                  key={item.specialty}
                  type="button"
                  onClick={() =>
                    onSpecialtyFilterChange(isActive ? "all" : item.specialty)
                  }
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                    isActive
                      ? "border-blue-500 bg-blue-50 text-blue-800"
                      : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  <span className="font-semibold">{item.specialty}</span>
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 shadow-sm">
                    {item.groupCount} гр. • {item.studentCount} студ.
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Панель фільтрів груп */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onCourseYearFilterChange("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                courseYearFilter === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Усі курси
            </button>
            {COURSE_YEARS.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => onCourseYearFilterChange(year)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  courseYearFilter === year
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {year} курс
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <input
                type="checkbox"
                checked={showArchivedGroups}
                onChange={(event) =>
                  onShowArchivedGroupsChange(event.target.checked)
                }
                className="h-3.5 w-3.5 rounded accent-slate-700"
              />
              <Archive className="h-3.5 w-3.5 text-slate-500" />
              <span>
                Показувати архівні групи
                {archivedGroupsCount > 0 ? ` (${archivedGroupsCount})` : ""}
              </span>
            </label>

            <div className="relative min-w-[230px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={groupSearch}
                onChange={(event) => onGroupSearchChange(event.target.value)}
                placeholder="Пошук шифру або спеціальності..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {groupSearch.length > 0 && (
                <button
                  type="button"
                  onClick={() => onGroupSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Очистити пошук груп"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Картки академічних груп */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <Building2 className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Академічних груп за поточними фільтрами не знайдено
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onResetFilters}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Скинути фільтри
            </button>
            <button
              type="button"
              onClick={onCreateGroup}
              className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              + Додати групу
            </button>
          </div>
        </div>
      ) : (
        <div
          data-testid="admin-groups-grid"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredGroups.map((group) => {
            const studentCount = studentsCountByGroup[group.id] ?? 0;

            return (
              <article
                key={group.id}
                data-testid={`admin-group-card-${group.id}`}
                className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md ${
                  group.is_archived
                    ? "border-slate-300 bg-slate-50/70"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold ${
                          group.is_archived
                            ? "bg-slate-200 text-slate-600"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {group.code.slice(0, 4)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="text-base font-bold text-slate-900">
                            {group.code}
                          </h4>
                          {group.is_archived && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                              <Archive className="h-3 w-3" />
                              Архів
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          {group.course_year} курс
                        </span>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      <GraduationCap className="h-3.5 w-3.5" />
                      {studentCount}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-snug text-slate-600">
                    {group.specialty}
                  </p>

                  {/* Призначені навчальні курси */}
                  <div className="mt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {group.assigned_course_ids.length === 0 ? (
                        <span className="inline-flex items-center rounded-full border border-dashed border-slate-300 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                          Курси не призначено
                        </span>
                      ) : (
                        group.assigned_course_ids.map((courseId) => {
                          const matchedCourse = courseById[courseId];
                          const slugMeta =
                            matchedCourse !== undefined
                              ? COURSE_SLUG_BADGES[matchedCourse.slug]
                              : null;
                          return (
                            <span
                              key={courseId}
                              title={matchedCourse?.title ?? courseId}
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                                slugMeta?.badgeClass ??
                                "border-slate-200 bg-slate-100 text-slate-700"
                              }`}
                            >
                              {slugMeta?.shortLabel ??
                                matchedCourse?.title ??
                                "Курс"}
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => onInspectGroupStudents(group.id)}
                    className="text-xs font-semibold text-blue-600 transition-colors hover:text-blue-800"
                  >
                    Студенти групи →
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-testid={`admin-group-assign-courses-button-${group.id}`}
                      onClick={() => onAssignCourses(group)}
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                      title={`Призначити навчальні курси для групи ${group.code}`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Курси
                    </button>
                    <button
                      type="button"
                      onClick={() => onImportForGroup(group.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
                      title={`Масовий імпорт студентів у групу ${group.code}`}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Імпорт
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditGroup(group)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Змінити
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestDeleteGroup({
                          kind: "group",
                          id: group.id,
                          title: group.code,
                          description: `${group.specialty} • ${group.course_year} курс`,
                          warning:
                            studentCount > 0
                              ? `У групі зараз ${studentCount} студ. Після видалення групи їхні облікові записи залишаться, але прив'язка до групи буде скинута.`
                              : undefined,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                      aria-label={`Видалити групу ${group.code}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
