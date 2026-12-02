import type { ReactElement } from "react";
import {
  Building2,
  GraduationCap,
  Plus,
  RefreshCw,
  Shield,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import type { UserRole } from "../../../types/api";

export interface AdminUsersHeaderSectionProps {
  totalUsers: number;
  totalGroups: number;
  specialtiesCount: number;
  roleCounts: Record<UserRole, number>;
  unassignedStudentsCount: number;
  isRefreshing: boolean;
  onRefreshAll: () => void;
  onOpenImportModal: () => void;
  onOpenCreateGroupModal: () => void;
  onOpenCreateUserModal: () => void;
}

export function AdminUsersHeaderSection({
  totalUsers,
  totalGroups,
  specialtiesCount,
  roleCounts,
  unassignedStudentsCount,
  isRefreshing,
  onRefreshAll,
  onOpenImportModal,
  onOpenCreateGroupModal,
  onOpenCreateUserModal,
}: AdminUsersHeaderSectionProps): ReactElement {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
            <Shield className="h-3.5 w-3.5" />
            Адміністрування коледжу
          </div>
          <h2 className="mt-2.5 text-xl font-bold text-slate-900 sm:text-2xl">
            Користувачі, ролі та академічні групи
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Керуйте обліковими записами студентів, викладачів і адміністраторів,
            а також ведіть довідники спеціальностей, академічних груп та
            порядкових номерів у журналі.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRefreshAll}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
            Оновити
          </button>

          <button
            type="button"
            data-testid="admin-bulk-import-button"
            onClick={onOpenImportModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
          >
            <Upload className="h-4 w-4" />
            Імпорт студентів
          </button>

          <button
            type="button"
            data-testid="admin-add-group-button"
            onClick={onOpenCreateGroupModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
          >
            <Plus className="h-4 w-4" />
            Додати групу
          </button>

          <button
            type="button"
            data-testid="admin-add-user-button"
            onClick={onOpenCreateUserModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <UserPlus className="h-4 w-4" />
            Додати користувача
          </button>
        </div>
      </div>

      {/* KPI-картки */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Усього акаунтів
            </span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totalUsers}</p>
          <p className="mt-1 text-xs text-slate-500">
            Адміністраторів: {roleCounts.admin}
          </p>
        </div>

        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Студенти
            </span>
            <GraduationCap className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {roleCounts.student}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {unassignedStudentsCount > 0
              ? `Без призначеної групи: ${unassignedStudentsCount}`
              : "Усі студенти розподілені по групах"}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Викладачі
            </span>
            <UserCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {roleCounts.teacher}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Доступ до курсів, правил та журналів
          </p>
        </div>

        <div className="rounded-xl border border-purple-200/80 bg-purple-50/50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-700">
              Академічні групи
            </span>
            <Building2 className="h-4 w-4 text-purple-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totalGroups}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Спеціальностей у довіднику: {specialtiesCount}
          </p>
        </div>
      </div>
    </section>
  );
}
