import type { ReactElement } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Loader2,
  RefreshCw,
  UserCog,
  X,
} from "lucide-react";
import { extractApiErrorMessage } from "../../context/AuthContext";
import { AdminDeleteModal } from "../../features/admin/users/AdminDeleteModal";
import { AdminUsersHeaderSection } from "../../features/admin/users/AdminUsersHeaderSection";
import { BulkStudentImportModal } from "../../features/admin/users/BulkStudentImportModal";
import { GroupCourseAssignmentModal } from "../../features/admin/users/GroupCourseAssignmentModal";
import { GroupFormModal } from "../../features/admin/users/GroupFormModal";
import { GroupsManagementTab } from "../../features/admin/users/GroupsManagementTab";
import { useAdminUsers } from "../../features/admin/users/useAdminUsers";
import { UserFormModal } from "../../features/admin/users/UserFormModal";
import { UsersManagementTab } from "../../features/admin/users/UsersManagementTab";

export function AdminUsersPage(): ReactElement {
  const admin = useAdminUsers();

  if (admin.isInitialLoading) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
        <p className="mt-4 text-sm font-medium text-slate-700">
          Завантаження облікових записів та довідника академічних груп...
        </p>
      </div>
    );
  }

  if (admin.isUsersError || admin.isGroupsError) {
    const errText = admin.isUsersError
      ? extractApiErrorMessage(
          admin.usersError,
          "Не вдалося завантажити список користувачів."
        )
      : extractApiErrorMessage(
          admin.groupsError,
          "Не вдалося завантажити довідник академічних груп."
        );

    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Помилка завантаження панелі адміністратора
        </h2>
        <p className="mt-2 text-sm text-slate-600">{errText}</p>
        <button
          type="button"
          onClick={admin.handleRefreshAll}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4" />
          Повторити запит
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <AdminUsersHeaderSection
        totalUsers={admin.users.length}
        totalGroups={admin.groups.length}
        specialtiesCount={admin.specialtySummaries.length}
        roleCounts={admin.roleCounts}
        unassignedStudentsCount={admin.unassignedStudentsCount}
        isRefreshing={admin.isRefreshing}
        onRefreshAll={admin.handleRefreshAll}
        onOpenImportModal={() => admin.openImportModal()}
        onOpenCreateGroupModal={admin.openCreateGroupModal}
        onOpenCreateUserModal={() => admin.openCreateUserModal("student")}
      />

      {admin.feedback !== null && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            admin.feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {admin.feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span className="font-medium">{admin.feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => admin.setFeedback(null)}
            className="rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100"
            aria-label="Закрити сповіщення"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {admin.duplicateListNumberKeys.size > 0 && admin.activeTab === "users" && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            Виявлено студентів із однаковим порядковим номером у межах однієї
            академічної групи. Це призведе до призначення однакових
            індивідуальних варіантів практичних робіт — за потреби скоригуйте №
            у списку.
          </p>
        </div>
      )}

      {/* Перемикач вкладок */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-1">
        <button
          type="button"
          data-testid="admin-tab-users"
          onClick={() => admin.setActiveTab("users")}
          className={`inline-flex items-center gap-2 rounded-t-xl border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            admin.activeTab === "users"
              ? "border-blue-600 bg-white text-blue-700"
              : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <UserCog className="h-4 w-4" />
          Облікові записи
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
            {admin.users.length}
          </span>
        </button>

        <button
          type="button"
          data-testid="admin-tab-groups"
          onClick={() => admin.setActiveTab("groups")}
          className={`inline-flex items-center gap-2 rounded-t-xl border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            admin.activeTab === "groups"
              ? "border-blue-600 bg-white text-blue-700"
              : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <Layers className="h-4 w-4" />
          Академічні групи та спеціальності
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
            {admin.groups.length}
          </span>
        </button>
      </div>

      {admin.activeTab === "users" && (
        <UsersManagementTab
          users={admin.users}
          filteredUsers={admin.filteredUsers}
          groups={admin.groups}
          groupById={admin.groupById}
          studentsCountByGroup={admin.studentsCountByGroup}
          roleCounts={admin.roleCounts}
          unassignedStudentsCount={admin.unassignedStudentsCount}
          duplicateListNumberKeys={admin.duplicateListNumberKeys}
          currentAdminId={admin.currentAdminId}
          roleFilter={admin.roleFilter}
          groupFilter={admin.groupFilter}
          userSearch={admin.userSearch}
          onRoleFilterChange={admin.setRoleFilter}
          onGroupFilterChange={admin.setGroupFilter}
          onUserSearchChange={admin.setUserSearch}
          onResetFilters={() => {
            admin.setRoleFilter("all");
            admin.setGroupFilter("all");
            admin.setUserSearch("");
          }}
          onCreateStudent={() => admin.openCreateUserModal("student")}
          onEditUser={admin.openEditUserModal}
          onRequestDeleteUser={admin.setDeleteTarget}
        />
      )}

      {admin.activeTab === "groups" && (
        <GroupsManagementTab
          filteredGroups={admin.filteredGroups}
          specialtySummaries={admin.specialtySummaries}
          studentsCountByGroup={admin.studentsCountByGroup}
          courseById={admin.courseById}
          archivedGroupsCount={admin.archivedGroupsCount}
          courseYearFilter={admin.courseYearFilter}
          specialtyFilter={admin.specialtyFilter}
          showArchivedGroups={admin.showArchivedGroups}
          groupSearch={admin.groupSearch}
          onCourseYearFilterChange={admin.setCourseYearFilter}
          onSpecialtyFilterChange={admin.setSpecialtyFilter}
          onShowArchivedGroupsChange={admin.setShowArchivedGroups}
          onGroupSearchChange={admin.setGroupSearch}
          onResetFilters={() => {
            admin.setCourseYearFilter("all");
            admin.setSpecialtyFilter("all");
            admin.setGroupSearch("");
          }}
          onCreateGroup={admin.openCreateGroupModal}
          onInspectGroupStudents={admin.handleInspectGroupStudents}
          onAssignCourses={admin.openAssignCoursesModal}
          onImportForGroup={(groupId) => admin.openImportModal(groupId)}
          onEditGroup={admin.openEditGroupModal}
          onRequestDeleteGroup={admin.setDeleteTarget}
        />
      )}

      {admin.userModal !== null && (
        <UserFormModal
          modal={admin.userModal}
          users={admin.users}
          groups={admin.groups}
          defaultGroupId={admin.defaultUserGroupId}
          currentAdminId={admin.currentAdminId}
          isSaving={admin.isSavingUser}
          serverError={admin.userFormError}
          onClearServerError={() => admin.setUserFormError(null)}
          onClose={() => admin.setUserModal(null)}
          onCreateUser={admin.createUser}
          onUpdateUser={admin.updateUser}
        />
      )}

      {admin.groupModal !== null && (
        <GroupFormModal
          modal={admin.groupModal}
          courses={admin.courses}
          specialtySummaries={admin.specialtySummaries}
          defaultSpecialty={
            admin.specialtyFilter !== "all" ? admin.specialtyFilter : ""
          }
          defaultCourseYear={
            admin.courseYearFilter !== "all"
              ? String(admin.courseYearFilter)
              : "1"
          }
          isSaving={admin.isSavingGroup}
          serverError={admin.groupFormError}
          onClearServerError={() => admin.setGroupFormError(null)}
          onClose={() => admin.setGroupModal(null)}
          onCreateGroup={admin.createGroup}
          onUpdateGroup={admin.updateGroup}
        />
      )}

      {admin.assignCoursesGroup !== null && (
        <GroupCourseAssignmentModal
          group={admin.assignCoursesGroup}
          courses={admin.courses}
          isSaving={admin.isSavingAssignCourses}
          errorMessage={admin.assignCoursesError}
          onClose={() => admin.setAssignCoursesGroup(null)}
          onSubmit={admin.assignGroupCourses}
        />
      )}

      {admin.isImportModalOpen && (
        <BulkStudentImportModal
          groups={admin.groups}
          studentsCountByGroup={admin.studentsCountByGroup}
          initialGroupId={admin.importInitialGroupId}
          onClose={() => admin.setIsImportModalOpen(false)}
          onImportSuccess={admin.handleImportSuccess}
        />
      )}

      {admin.deleteTarget !== null && (
        <AdminDeleteModal
          target={admin.deleteTarget}
          isDeleting={admin.isDeleting}
          onCancel={() => admin.setDeleteTarget(null)}
          onConfirm={admin.handleConfirmDelete}
        />
      )}
    </div>
  );
}

export default AdminUsersPage;
