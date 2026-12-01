import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../../api/client";
import { extractApiErrorMessage, useAuth } from "../../../context/AuthContext";
import type {
  AcademicGroupCreate,
  AcademicGroupRead,
  AcademicGroupUpdate,
  GroupCourseAssignmentUpdate,
  StudentImportResponse,
  UserCreate,
  UserRead,
  UserRole,
  UserUpdate,
} from "../../../types/api";
import type { CourseRead } from "../../../types/course";
import {
  ROLE_META,
  fetchAdminCourses,
  fetchAdminGroups,
  fetchAdminUsers,
  type AdminTab,
  type CourseYearFilter,
  type DeleteTarget,
  type FeedbackBanner,
  type GroupFilter,
  type GroupModalState,
  type RoleFilter,
  type SpecialtySummary,
  type UserModalState,
} from "./adminUsersUtils";

export function useAdminUsers() {
  const queryClient = useQueryClient();
  const { user: currentAdmin, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>("users");
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [groupFilter, setGroupFilter] = useState<GroupFilter>("all");
  const [userSearch, setUserSearch] = useState<string>("");

  const [groupSearch, setGroupSearch] = useState<string>("");
  const [courseYearFilter, setCourseYearFilter] =
    useState<CourseYearFilter>("all");
  const [specialtyFilter, setSpecialtyFilter] = useState<string>("all");
  const [showArchivedGroups, setShowArchivedGroups] = useState<boolean>(true);

  const [userModal, setUserModal] = useState<UserModalState | null>(null);
  const [userFormError, setUserFormError] = useState<string | null>(null);
  const [groupModal, setGroupModal] = useState<GroupModalState | null>(null);
  const [groupFormError, setGroupFormError] = useState<string | null>(null);
  const [assignCoursesGroup, setAssignCoursesGroup] =
    useState<AcademicGroupRead | null>(null);
  const [assignCoursesError, setAssignCoursesError] = useState<string | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [importInitialGroupId, setImportInitialGroupId] = useState<string>("");

  const {
    data: users = [],
    isLoading: isLoadingUsers,
    isError: isUsersError,
    error: usersError,
    refetch: refetchUsers,
    isFetching: isFetchingUsers,
  } = useQuery<UserRead[]>({
    queryKey: ["admin-users"],
    queryFn: fetchAdminUsers,
  });

  const {
    data: groups = [],
    isLoading: isLoadingGroups,
    isError: isGroupsError,
    error: groupsError,
    refetch: refetchGroups,
    isFetching: isFetchingGroups,
  } = useQuery<AcademicGroupRead[]>({
    queryKey: ["admin-groups"],
    queryFn: fetchAdminGroups,
  });

  const { data: courses = [] } = useQuery<CourseRead[]>({
    queryKey: ["courses"],
    queryFn: fetchAdminCourses,
  });

  // Закриття модалок за клавішею Escape
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") {
        return;
      }
      if (deleteTarget !== null) {
        setDeleteTarget(null);
      } else if (assignCoursesGroup !== null) {
        setAssignCoursesGroup(null);
      } else if (isImportModalOpen) {
        setIsImportModalOpen(false);
      } else if (userModal !== null) {
        setUserModal(null);
      } else if (groupModal !== null) {
        setGroupModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    assignCoursesGroup,
    deleteTarget,
    groupModal,
    isImportModalOpen,
    userModal,
  ]);

  const courseById = useMemo<Record<string, CourseRead>>(() => {
    const map: Record<string, CourseRead> = {};
    for (const course of courses) {
      map[course.id] = course;
    }
    return map;
  }, [courses]);

  const groupById = useMemo<Record<string, AcademicGroupRead>>(() => {
    const map: Record<string, AcademicGroupRead> = {};
    for (const group of groups) {
      map[group.id] = group;
    }
    return map;
  }, [groups]);

  const studentsCountByGroup = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const item of users) {
      if (item.role === "student" && item.group_id !== null) {
        counts[item.group_id] = (counts[item.group_id] ?? 0) + 1;
      }
    }
    return counts;
  }, [users]);

  const roleCounts = useMemo<Record<UserRole, number>>(() => {
    const counts: Record<UserRole, number> = {
      student: 0,
      teacher: 0,
      admin: 0,
    };
    for (const item of users) {
      counts[item.role] += 1;
    }
    return counts;
  }, [users]);

  const unassignedStudentsCount = useMemo<number>(
    () =>
      users.filter((item) => item.role === "student" && item.group_id === null)
        .length,
    [users]
  );

  const duplicateListNumberKeys = useMemo<Set<string>>(() => {
    const counts: Record<string, number> = {};
    for (const item of users) {
      if (
        item.role === "student" &&
        item.group_id !== null &&
        item.list_number !== null
      ) {
        const key = `${item.group_id}:${item.list_number}`;
        counts[key] = (counts[key] ?? 0) + 1;
      }
    }
    const duplicates = new Set<string>();
    for (const [key, count] of Object.entries(counts)) {
      if (count > 1) {
        duplicates.add(key);
      }
    }
    return duplicates;
  }, [users]);

  const specialtySummaries = useMemo<SpecialtySummary[]>(() => {
    const map = new Map<string, SpecialtySummary>();
    for (const group of groups) {
      const existing = map.get(group.specialty);
      const groupStudents = studentsCountByGroup[group.id] ?? 0;
      if (existing === undefined) {
        map.set(group.specialty, {
          specialty: group.specialty,
          groupCount: 1,
          studentCount: groupStudents,
        });
      } else {
        existing.groupCount += 1;
        existing.studentCount += groupStudents;
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.specialty.localeCompare(b.specialty, "uk")
    );
  }, [groups, studentsCountByGroup]);

  const filteredUsers = useMemo<UserRead[]>(() => {
    const query = userSearch.trim().toLowerCase();
    return users.filter((item) => {
      if (roleFilter !== "all" && item.role !== roleFilter) {
        return false;
      }
      if (groupFilter === "unassigned") {
        if (item.role !== "student" || item.group_id !== null) {
          return false;
        }
      } else if (groupFilter !== "all") {
        if (item.group_id !== groupFilter) {
          return false;
        }
      }
      if (query.length > 0) {
        const groupInfo =
          item.group_id !== null ? groupById[item.group_id] : undefined;
        const searchable = [
          item.full_name,
          item.email,
          item.group_code ?? "",
          groupInfo?.specialty ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [groupById, groupFilter, roleFilter, userSearch, users]);

  const archivedGroupsCount = useMemo<number>(
    () => groups.filter((group) => group.is_archived).length,
    [groups]
  );

  const filteredGroups = useMemo<AcademicGroupRead[]>(() => {
    const query = groupSearch.trim().toLowerCase();
    return groups.filter((group) => {
      if (!showArchivedGroups && group.is_archived) {
        return false;
      }
      if (
        courseYearFilter !== "all" &&
        group.course_year !== courseYearFilter
      ) {
        return false;
      }
      if (specialtyFilter !== "all" && group.specialty !== specialtyFilter) {
        return false;
      }
      if (query.length > 0) {
        const searchable = `${group.code} ${group.specialty}`.toLowerCase();
        if (!searchable.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [
    courseYearFilter,
    groupSearch,
    groups,
    showArchivedGroups,
    specialtyFilter,
  ]);

  const invalidateAdminCaches = async (): Promise<void> => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-groups"] }),
      queryClient.invalidateQueries({ queryKey: ["academic-groups"] }),
      queryClient.invalidateQueries({ queryKey: ["courses"] }),
    ]);
  };

  const createUserMutation = useMutation({
    mutationFn: async (payload: UserCreate): Promise<UserRead> => {
      const response = await apiClient.post<UserRead>("/admin/users", payload);
      return response.data;
    },
    onSuccess: async (created) => {
      await invalidateAdminCaches();
      setUserModal(null);
      setUserFormError(null);
      setFeedback({
        type: "success",
        text: `Обліковий запис «${created.full_name}» (${ROLE_META[created.role].label}) успішно створено.`,
      });
    },
    onError: (error: unknown) => {
      setUserFormError(
        extractApiErrorMessage(error, "Не вдалося створити користувача.")
      );
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({
      userId,
      payload,
    }: {
      userId: string;
      payload: UserUpdate;
    }): Promise<UserRead> => {
      const response = await apiClient.patch<UserRead>(
        `/admin/users/${userId}`,
        payload
      );
      return response.data;
    },
    onSuccess: async (updated) => {
      await invalidateAdminCaches();
      if (currentAdmin !== null && updated.id === currentAdmin.id) {
        await refreshUser();
      }
      setUserModal(null);
      setUserFormError(null);
      setFeedback({
        type: "success",
        text: `Дані користувача «${updated.full_name}» оновлено.`,
      });
    },
    onError: (error: unknown) => {
      setUserFormError(
        extractApiErrorMessage(error, "Не вдалося оновити дані користувача.")
      );
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string): Promise<void> => {
      await apiClient.delete(`/admin/users/${userId}`);
    },
    onSuccess: async () => {
      const label = deleteTarget?.title ?? "Користувача";
      await invalidateAdminCaches();
      setDeleteTarget(null);
      setFeedback({
        type: "success",
        text: `Обліковий запис «${label}» видалено із системи.`,
      });
    },
    onError: (error: unknown) => {
      setDeleteTarget(null);
      setFeedback({
        type: "error",
        text: extractApiErrorMessage(error, "Не вдалося видалити користувача."),
      });
    },
  });

  const createGroupMutation = useMutation({
    mutationFn: async (
      payload: AcademicGroupCreate
    ): Promise<AcademicGroupRead> => {
      const response = await apiClient.post<AcademicGroupRead>(
        "/admin/groups",
        payload
      );
      return response.data;
    },
    onSuccess: async (created) => {
      await invalidateAdminCaches();
      setGroupModal(null);
      setGroupFormError(null);
      setFeedback({
        type: "success",
        text: `Академічну групу «${created.code}» додано до довідника.`,
      });
    },
    onError: (error: unknown) => {
      setGroupFormError(
        extractApiErrorMessage(error, "Не вдалося створити академічну групу.")
      );
    },
  });

  const updateGroupMutation = useMutation({
    mutationFn: async ({
      groupId,
      payload,
    }: {
      groupId: string;
      payload: AcademicGroupUpdate;
    }): Promise<AcademicGroupRead> => {
      const response = await apiClient.patch<AcademicGroupRead>(
        `/admin/groups/${groupId}`,
        payload
      );
      return response.data;
    },
    onSuccess: async (updated) => {
      await invalidateAdminCaches();
      setGroupModal(null);
      setGroupFormError(null);
      setFeedback({
        type: "success",
        text: `Академічну групу «${updated.code}» оновлено.`,
      });
    },
    onError: (error: unknown) => {
      setGroupFormError(
        extractApiErrorMessage(error, "Не вдалося оновити академічну групу.")
      );
    },
  });

  const updateGroupCoursesMutation = useMutation({
    mutationFn: async ({
      groupId,
      payload,
    }: {
      groupId: string;
      payload: GroupCourseAssignmentUpdate;
    }): Promise<AcademicGroupRead> => {
      const response = await apiClient.put<AcademicGroupRead>(
        `/admin/groups/${groupId}/courses`,
        payload
      );
      return response.data;
    },
    onSuccess: async (updated) => {
      await invalidateAdminCaches();
      setAssignCoursesGroup(null);
      setAssignCoursesError(null);
      setFeedback({
        type: "success",
        text: `Призначені курси для групи «${updated.code}» оновлено (${updated.assigned_course_ids.length}).`,
      });
    },
    onError: (error: unknown) => {
      setAssignCoursesError(
        extractApiErrorMessage(
          error,
          "Не вдалося зберегти призначення курсів для групи."
        )
      );
    },
  });

  const deleteGroupMutation = useMutation({
    mutationFn: async (groupId: string): Promise<void> => {
      await apiClient.delete(`/admin/groups/${groupId}`);
    },
    onSuccess: async () => {
      const label = deleteTarget?.title ?? "Групу";
      if (deleteTarget !== null && groupFilter === deleteTarget.id) {
        setGroupFilter("all");
      }
      await invalidateAdminCaches();
      setDeleteTarget(null);
      setFeedback({
        type: "success",
        text: `Академічну групу «${label}» видалено.`,
      });
    },
    onError: (error: unknown) => {
      setDeleteTarget(null);
      setFeedback({
        type: "error",
        text: extractApiErrorMessage(
          error,
          "Не вдалося видалити академічну групу."
        ),
      });
    },
  });

  const openImportModal = (preselectedGroupId?: string): void => {
    setFeedback(null);
    const defaultGroupId =
      preselectedGroupId ??
      (groupFilter !== "all" && groupFilter !== "unassigned"
        ? groupFilter
        : (groups[0]?.id ?? ""));
    setImportInitialGroupId(defaultGroupId);
    setIsImportModalOpen(true);
  };

  const openCreateUserModal = (defaultRole: UserRole = "student"): void => {
    setFeedback(null);
    setUserFormError(null);
    setUserModal({ mode: "create", targetUser: null, defaultRole });
  };

  const openEditUserModal = (target: UserRead): void => {
    setFeedback(null);
    setUserFormError(null);
    setUserModal({ mode: "edit", targetUser: target });
  };

  const openCreateGroupModal = (): void => {
    setFeedback(null);
    setGroupFormError(null);
    setGroupModal({ mode: "create", targetGroup: null });
  };

  const openEditGroupModal = (target: AcademicGroupRead): void => {
    setFeedback(null);
    setGroupFormError(null);
    setGroupModal({ mode: "edit", targetGroup: target });
  };

  const openAssignCoursesModal = (target: AcademicGroupRead): void => {
    setFeedback(null);
    setAssignCoursesError(null);
    setAssignCoursesGroup(target);
  };

  const handleConfirmDelete = (): void => {
    if (deleteTarget === null) {
      return;
    }
    if (deleteTarget.kind === "user") {
      deleteUserMutation.mutate(deleteTarget.id);
    } else {
      deleteGroupMutation.mutate(deleteTarget.id);
    }
  };

  const handleRefreshAll = (): void => {
    setFeedback(null);
    void refetchUsers();
    void refetchGroups();
  };

  const handleInspectGroupStudents = (groupId: string): void => {
    setRoleFilter("student");
    setGroupFilter(groupId);
    setUserSearch("");
    setActiveTab("users");
  };

  const handleImportSuccess = async (
    report: StudentImportResponse
  ): Promise<void> => {
    await invalidateAdminCaches();
    setFeedback({
      type: "success",
      text: `Імпорт для групи «${report.group_code}» завершено: створено ${report.created_count} студ., пропущено ${report.skipped_count}.`,
    });
  };

  const defaultUserGroupId =
    (userModal?.defaultRole ?? "student") === "student"
      ? groupFilter !== "all" && groupFilter !== "unassigned"
        ? groupFilter
        : (groups[0]?.id ?? "")
      : "";

  return {
    currentAdminId: currentAdmin?.id ?? null,
    activeTab,
    setActiveTab,
    feedback,
    setFeedback,
    roleFilter,
    setRoleFilter,
    groupFilter,
    setGroupFilter,
    userSearch,
    setUserSearch,
    groupSearch,
    setGroupSearch,
    courseYearFilter,
    setCourseYearFilter,
    specialtyFilter,
    setSpecialtyFilter,
    showArchivedGroups,
    setShowArchivedGroups,
    users,
    groups,
    courses,
    courseById,
    groupById,
    studentsCountByGroup,
    roleCounts,
    unassignedStudentsCount,
    duplicateListNumberKeys,
    specialtySummaries,
    filteredUsers,
    archivedGroupsCount,
    filteredGroups,
    isInitialLoading: isLoadingUsers || isLoadingGroups,
    isRefreshing: isFetchingUsers || isFetchingGroups,
    isUsersError,
    isGroupsError,
    usersError,
    groupsError,
    userModal,
    setUserModal,
    userFormError,
    setUserFormError,
    defaultUserGroupId,
    groupModal,
    setGroupModal,
    groupFormError,
    setGroupFormError,
    assignCoursesGroup,
    setAssignCoursesGroup,
    assignCoursesError,
    deleteTarget,
    setDeleteTarget,
    isImportModalOpen,
    setIsImportModalOpen,
    importInitialGroupId,
    isSavingUser: createUserMutation.isPending || updateUserMutation.isPending,
    isSavingGroup:
      createGroupMutation.isPending || updateGroupMutation.isPending,
    isSavingAssignCourses: updateGroupCoursesMutation.isPending,
    isDeleting: deleteUserMutation.isPending || deleteGroupMutation.isPending,
    openImportModal,
    openCreateUserModal,
    openEditUserModal,
    openCreateGroupModal,
    openEditGroupModal,
    openAssignCoursesModal,
    handleConfirmDelete,
    handleRefreshAll,
    handleInspectGroupStudents,
    handleImportSuccess,
    createUser: (payload: UserCreate) => createUserMutation.mutate(payload),
    updateUser: (userId: string, payload: UserUpdate) =>
      updateUserMutation.mutate({ userId, payload }),
    createGroup: (payload: AcademicGroupCreate) =>
      createGroupMutation.mutate(payload),
    updateGroup: (groupId: string, payload: AcademicGroupUpdate) =>
      updateGroupMutation.mutate({ groupId, payload }),
    assignGroupCourses: (groupId: string, courseIds: string[]) => {
      setAssignCoursesError(null);
      updateGroupCoursesMutation.mutate({
        groupId,
        payload: { course_ids: courseIds },
      });
    },
  };
}
