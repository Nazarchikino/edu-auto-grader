import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  AcademicGroupRead,
  ExportFormat,
  GroupJournalRead,
  GroupJournalRow,
} from "../../../types/api";
import type { CourseRead } from "../../../types/course";
import {
  COURSE_SLUG_BADGES,
  fetchAcademicGroups,
  fetchGroupJournal,
  fetchJournalCourses,
  type JournalStats,
  type PracticalColumnMeta,
} from "./groupJournalUtils";

export function useGroupJournal() {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [showArchivedGroups, setShowArchivedGroups] = useState<boolean>(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [studentSearch, setStudentSearch] = useState<string>("");
  const [onlyPlagiarismRows, setOnlyPlagiarismRows] = useState<boolean>(false);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<
    string | null
  >(null);
  const [isDeadlinesModalOpen, setIsDeadlinesModalOpen] =
    useState<boolean>(false);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(
    null
  );
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    data: groups,
    isLoading: isLoadingGroups,
    isError: isGroupsError,
    error: groupsError,
    refetch: refetchGroups,
  } = useQuery<AcademicGroupRead[]>({
    queryKey: ["academic-groups"],
    queryFn: fetchAcademicGroups,
  });

  const { data: courses, isLoading: isLoadingCourses } = useQuery<CourseRead[]>(
    {
      queryKey: ["courses"],
      queryFn: fetchJournalCourses,
    }
  );

  const visibleGroups = useMemo<AcademicGroupRead[]>(() => {
    const list = groups ?? [];
    return showArchivedGroups
      ? list
      : list.filter((item) => !item.is_archived);
  }, [groups, showArchivedGroups]);

  const archivedGroupsCount = useMemo<number>(
    () => (groups ?? []).filter((item) => item.is_archived).length,
    [groups]
  );

  const selectedGroup = useMemo<AcademicGroupRead | null>(
    () => (groups ?? []).find((item) => item.id === selectedGroupId) ?? null,
    [groups, selectedGroupId]
  );

  useEffect(() => {
    if (visibleGroups.length === 0) {
      setSelectedGroupId(null);
      return;
    }
    const exists = visibleGroups.some((item) => item.id === selectedGroupId);
    if (!exists) {
      setSelectedGroupId(visibleGroups[0]?.id ?? null);
    }
  }, [visibleGroups, selectedGroupId]);

  const {
    data: journal,
    isLoading: isLoadingJournal,
    isError: isJournalError,
    error: journalError,
    refetch: refetchJournal,
    isFetching: isFetchingJournal,
  } = useQuery<GroupJournalRead>({
    queryKey: ["group-journal", selectedGroupId, selectedCourseId],
    queryFn: () =>
      fetchGroupJournal(
        selectedGroupId ?? "",
        selectedCourseId === "all" ? null : selectedCourseId
      ),
    enabled: selectedGroupId !== null,
  });

  const practicalMetaMap = useMemo<Record<string, PracticalColumnMeta>>(() => {
    const map: Record<string, PracticalColumnMeta> = {};
    for (const course of courses ?? []) {
      for (const mod of course.modules) {
        if (mod.practical_id !== null) {
          map[mod.practical_id] = {
            practicalId: mod.practical_id,
            courseId: course.id,
            courseTitle: course.title,
            courseSlug: course.slug,
            moduleOrderIndex: mod.order_index,
            moduleTitle: mod.title,
            formatType: mod.practical_format,
            maxScore: mod.practical_max_score ?? 12,
            needsRulesReview: mod.practical_needs_rules_review,
          };
        }
      }
    }
    for (const prac of journal?.practicals ?? []) {
      const existing = map[prac.practical_id];
      if (existing !== undefined) {
        map[prac.practical_id] = {
          ...existing,
          maxScore: prac.max_score,
          needsRulesReview: prac.needs_rules_review,
        };
      } else {
        map[prac.practical_id] = {
          practicalId: prac.practical_id,
          courseId: "",
          courseTitle: COURSE_SLUG_BADGES[prac.course_slug].shortLabel,
          courseSlug: prac.course_slug,
          moduleOrderIndex: prac.module_order_index,
          moduleTitle: prac.title,
          formatType: null,
          maxScore: prac.max_score,
          needsRulesReview: prac.needs_rules_review,
        };
      }
    }
    return map;
  }, [courses, journal]);

  const practicalColumnIds = useMemo<string[]>(() => {
    const firstRow = journal?.rows[0];
    if (firstRow !== undefined) {
      return firstRow.cells.map((cell) => cell.practical_id);
    }
    const fallbackIds: string[] = [];
    for (const course of courses ?? []) {
      if (selectedCourseId !== "all" && course.id !== selectedCourseId) {
        continue;
      }
      for (const mod of course.modules) {
        if (mod.practical_id !== null) {
          fallbackIds.push(mod.practical_id);
        }
      }
    }
    return fallbackIds;
  }, [journal, courses, selectedCourseId]);

  const filteredRows = useMemo<GroupJournalRow[]>(() => {
    const rows = journal?.rows ?? [];
    const query = studentSearch.trim().toLowerCase();

    return rows.filter((row) => {
      if (onlyPlagiarismRows) {
        const hasFlag = row.cells.some((c) => c.is_plagiarism_flagged);
        if (!hasFlag) {
          return false;
        }
      }
      if (query.length > 0) {
        const nameMatch = row.student_full_name.toLowerCase().includes(query);
        const numberMatch = String(row.list_number ?? "").includes(query);
        if (!nameMatch && !numberMatch) {
          return false;
        }
      }
      return true;
    });
  }, [journal, studentSearch, onlyPlagiarismRows]);

  const journalStats = useMemo<JournalStats>(() => {
    const rows = journal?.rows ?? [];
    const totalStudents = rows.length;
    let totalCells = 0;
    let submittedCells = 0;
    let flaggedCells = 0;
    let totalGroupPoints = 0;

    for (const row of rows) {
      totalGroupPoints += row.total_score;
      for (const cell of row.cells) {
        totalCells += 1;
        if (cell.submission_id !== null) {
          submittedCells += 1;
        }
        if (cell.is_plagiarism_flagged) {
          flaggedCells += 1;
        }
      }
    }

    const completionPercent =
      totalCells > 0 ? Math.round((submittedCells / totalCells) * 100) : 0;
    const avgStudentScore =
      totalStudents > 0 ? totalGroupPoints / totalStudents : 0;

    return {
      totalStudents,
      totalCells,
      submittedCells,
      completionPercent,
      flaggedCells,
      avgStudentScore,
    };
  }, [journal]);

  const handleExportStatement = async (format: ExportFormat): Promise<void> => {
    if (selectedGroupId === null) {
      return;
    }
    setExportingFormat(format);
    setFeedbackBanner(null);

    try {
      const params: Record<string, string> = { format };
      if (selectedCourseId !== "all") {
        params.course_id = selectedCourseId;
      }

      const response = await apiClient.get<Blob>(
        `/analytics/groups/${selectedGroupId}/export`,
        {
          params,
          responseType: "blob",
        }
      );

      const groupCode = journal?.group_code ?? "group";
      const safeCode = groupCode.replace(/\s+/g, "_");
      const filename = `vidomist_${safeCode}.${format}`;

      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);

      setFeedbackBanner({
        type: "success",
        text: `Відомість успішності групи ${groupCode} згенеровано та завантажено у форматі .${format.toUpperCase()}.`,
      });
    } catch (err) {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(
          err,
          `Не вдалося експортувати відомість у форматі .${format}.`
        ),
      });
    } finally {
      setExportingFormat(null);
    }
  };

  return {
    courseList: courses ?? [],
    visibleGroups,
    archivedGroupsCount,
    selectedGroup,
    selectedGroupId,
    setSelectedGroupId,
    showArchivedGroups,
    setShowArchivedGroups,
    selectedCourseId,
    setSelectedCourseId,
    studentSearch,
    setStudentSearch,
    onlyPlagiarismRows,
    setOnlyPlagiarismRows,
    selectedSubmissionId,
    setSelectedSubmissionId,
    isDeadlinesModalOpen,
    setIsDeadlinesModalOpen,
    exportingFormat,
    feedbackBanner,
    setFeedbackBanner,
    isLoadingGroups,
    isLoadingCourses,
    isGroupsError,
    groupsError,
    refetchGroups,
    journal,
    isLoadingJournal,
    isJournalError,
    journalError,
    refetchJournal,
    isFetchingJournal,
    practicalMetaMap,
    practicalColumnIds,
    filteredRows,
    journalStats,
    handleExportStatement,
  };
}
