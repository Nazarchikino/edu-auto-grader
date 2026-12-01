import type { ReactElement } from "react";
import {
  AlertTriangle,
  Archive,
  Edit3,
  Mail,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  USER_ROLES,
  type AcademicGroupRead,
  type UserRead,
  type UserRole,
} from "../../../types/api";
import {
  ROLE_META,
  formatRegistrationDate,
  type DeleteTarget,
  type GroupFilter,
  type RoleFilter,
} from "./adminUsersUtils";

export interface UsersManagementTabProps {
  users: readonly UserRead[];
  filteredUsers: readonly UserRead[];
  groups: readonly AcademicGroupRead[];
  groupById: Record<string, AcademicGroupRead>;
  studentsCountByGroup: Record<string, number>;
  roleCounts: Record<UserRole, number>;
  unassignedStudentsCount: number;
  duplicateListNumberKeys: ReadonlySet<string>;
  currentAdminId: string | null;
  roleFilter: RoleFilter;
  groupFilter: GroupFilter;
  userSearch: string;
  onRoleFilterChange: (role: RoleFilter) => void;
  onGroupFilterChange: (group: GroupFilter) => void;
  onUserSearchChange: (search: string) => void;
  onResetFilters: () => void;
  onCreateStudent: () => void;
  onEditUser: (user: UserRead) => void;
  onRequestDeleteUser: (target: DeleteTarget) => void;
}

export function UsersManagementTab({
  users,
  filteredUsers,
  groups,
  groupById,
  studentsCountByGroup,
  roleCounts,
  unassignedStudentsCount,
  duplicateListNumberKeys,
  currentAdminId,
  roleFilter,
  groupFilter,
  userSearch,
  onRoleFilterChange,
  onGroupFilterChange,
  onUserSearchChange,
  onResetFilters,
  onCreateStudent,
  onEditUser,
  onRequestDeleteUser,
}: UsersManagementTabProps): ReactElement {
  return (
    <section className="space-y-4" data-testid="admin-users-tab-panel">
      {/* Панель фільтрів */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Фільтр за роллю */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onRoleFilterChange("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                roleFilter === "all"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Усі ({users.length})
            </button>
            {USER_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => onRoleFilterChange(role)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  roleFilter === role
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {ROLE_META[role].pluralLabel} ({roleCounts[role]})
              </button>
            ))}
          </div>

          {/* Пошук та фільтр по групі */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              value={groupFilter}
              onChange={(event) => onGroupFilterChange(event.target.value)}
              aria-label="Фільтр за академічною групою"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">Усі академічні групи</option>
              <option value="unassigned">
                Студенти без групи ({unassignedStudentsCount})
              </option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.code} — {group.course_year} курс
                  {group.is_archived ? " • Архів" : ""} (
                  {studentsCountByGroup[group.id] ?? 0})
                </option>
              ))}
            </select>

            <div className="relative min-w-[230px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(event) => onUserSearchChange(event.target.value)}
                placeholder="Пошук за ПІБ, email, групою..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {userSearch.length > 0 && (
                <button
                  type="button"
                  onClick={() => onUserSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Очистити пошук"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Таблиця користувачів */}
      <div
        data-testid="admin-users-table"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        {filteredUsers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Користувачів за заданими фільтрами не знайдено
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Змініть параметри пошуку або створіть новий обліковий запис.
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
                onClick={onCreateStudent}
                className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                + Додати користувача
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Користувач</th>
                  <th className="px-4 py-3.5">Роль</th>
                  <th className="px-4 py-3.5">Академічна група</th>
                  <th className="px-4 py-3.5">№ у списку</th>
                  <th className="px-4 py-3.5">Створено</th>
                  <th className="px-4 py-3.5 text-right">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredUsers.map((item) => {
                  const isSelf =
                    currentAdminId !== null && item.id === currentAdminId;
                  const roleInfo = ROLE_META[item.role];
                  const groupInfo =
                    item.group_id !== null
                      ? groupById[item.group_id]
                      : undefined;
                  const dupKey =
                    item.role === "student" &&
                    item.group_id !== null &&
                    item.list_number !== null
                      ? `${item.group_id}:${item.list_number}`
                      : null;
                  const hasDuplicateNumber =
                    dupKey !== null && duplicateListNumberKeys.has(dupKey);

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {item.full_name}
                          </span>
                          {isSelf && (
                            <span className="rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-700">
                              Ви
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span>{item.email}</span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleInfo.badgeClass}`}
                        >
                          {roleInfo.label}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {item.role === "student" ? (
                          item.group_code !== null ? (
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
                                  {item.group_code}
                                </span>
                                {groupInfo?.is_archived && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full border border-slate-300 bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                                    <Archive className="h-2.5 w-2.5" />
                                    Архів
                                  </span>
                                )}
                              </div>
                              {groupInfo !== undefined && (
                                <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                                  {groupInfo.specialty}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                              Не призначено
                            </span>
                          )
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        {item.role === "student" ? (
                          item.list_number !== null ? (
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                                  hasDuplicateNumber
                                    ? "border-amber-300 bg-amber-50 text-amber-800"
                                    : "border-blue-200 bg-blue-50 text-blue-700"
                                }`}
                              >
                                №{item.list_number}
                              </span>
                              {hasDuplicateNumber && (
                                <span
                                  title="Порядковий номер дублюється в межах цієї групи"
                                  className="text-amber-600"
                                >
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">
                              За замовч. (№1)
                            </span>
                          )
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatRegistrationDate(item.created_at)}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditUser(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Редагувати
                          </button>

                          <button
                            type="button"
                            disabled={isSelf}
                            title={
                              isSelf
                                ? "Неможливо видалити власний акаунт"
                                : "Видалити обліковий запис"
                            }
                            onClick={() =>
                              onRequestDeleteUser({
                                kind: "user",
                                id: item.id,
                                title: item.full_name,
                                description: `${ROLE_META[item.role].label} • ${item.email}`,
                                warning:
                                  item.role === "student"
                                    ? "Разом з обліковим записом студента буде видалено всі його спроби тестів і здані практичні роботи."
                                    : item.role === "teacher"
                                      ? "Якщо за викладачем закріплені навчальні курси, система заблокує видалення."
                                      : undefined,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Видалити</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
