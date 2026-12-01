import type { ComponentType } from "react";
import { Code2, Database, FileSpreadsheet, FileText } from "lucide-react";
import apiClient from "../../api/client";
import type { SubmissionRead } from "../../types/api";
import type { CourseRead, CourseSlug } from "../../types/course";

export type CourseFilterOption = "all" | CourseSlug;

export type SubmissionStatusFilter =
  | "all"
  | "latest_only"
  | "with_errors"
  | "with_comment"
  | "plagiarism_flagged";

export interface CourseBadgeMeta {
  label: string;
  shortLabel: string;
  icon: ComponentType<{ className?: string }>;
  pillClass: string;
  iconBgClass: string;
}

export const COURSE_BADGE_META: Record<CourseSlug, CourseBadgeMeta> = {
  word: {
    label: "Microsoft Word",
    shortLabel: "Word (.docx)",
    icon: FileText,
    pillClass: "border-blue-200 bg-blue-50 text-blue-700",
    iconBgClass: "bg-blue-50 text-blue-600 border-blue-200",
  },
  excel: {
    label: "Microsoft Excel",
    shortLabel: "Excel (.xlsx)",
    icon: FileSpreadsheet,
    pillClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    iconBgClass: "bg-emerald-50 text-emerald-600 border-emerald-200",
  },
  access: {
    label: "Microsoft Access",
    shortLabel: "Access (.accdb)",
    icon: Database,
    pillClass: "border-amber-200 bg-amber-50 text-amber-800",
    iconBgClass: "bg-amber-50 text-amber-600 border-amber-200",
  },
  html: {
    label: "HTML5 & DOM",
    shortLabel: "HTML5",
    icon: Code2,
    pillClass: "border-violet-200 bg-violet-50 text-violet-700",
    iconBgClass: "bg-violet-50 text-violet-600 border-violet-200",
  },
};

export interface PracticalModuleContext {
  practicalId: string;
  moduleId: string;
  moduleTitle: string;
  moduleOrderIndex: number;
  courseId: string;
  courseTitle: string;
  courseSlug: CourseSlug;
}

export interface AttemptMeta {
  attemptNumber: number;
  totalAttemptsForPractical: number;
  isLatestAttempt: boolean;
  isBestAttempt: boolean;
}

export interface GradebookStats {
  totalAttempts: number;
  submittedPracticalsCount: number;
  totalPracticalsInCurriculum: number;
  totalEarnedPoints: number;
  totalMaxPoints: number;
  averageScorePercent: number;
  totalPassedCriteria: number;
  totalFailedCriteria: number;
  flaggedCount: number;
  cleanCount: number;
}

export async function fetchMySubmissions(): Promise<SubmissionRead[]> {
  const response = await apiClient.get<SubmissionRead[]>("/submissions/me");
  return response.data;
}

export async function fetchStudentCourses(): Promise<CourseRead[]> {
  const response = await apiClient.get<CourseRead[]>("/courses");
  return response.data;
}

export function formatCompactScore(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function getScoreBadgeClasses(score: number, maxScore: number): string {
  const ratioPercent = maxScore > 0 ? (score / maxScore) * 100 : 0;
  if (ratioPercent >= 80) {
    return "bg-emerald-600 text-white";
  }
  if (ratioPercent >= 60) {
    return "bg-blue-600 text-white";
  }
  if (ratioPercent >= 40) {
    return "bg-amber-600 text-white";
  }
  return "bg-rose-600 text-white";
}

export function getSoftScoreBadgeClasses(
  score: number,
  maxScore: number
): string {
  const ratioPercent = maxScore > 0 ? (score / maxScore) * 100 : 0;
  if (ratioPercent >= 80) {
    return "bg-emerald-50 text-emerald-800 border border-emerald-200";
  }
  if (ratioPercent >= 60) {
    return "bg-blue-50 text-blue-800 border border-blue-200";
  }
  if (ratioPercent >= 40) {
    return "bg-amber-50 text-amber-800 border border-amber-200";
  }
  return "bg-rose-50 text-rose-800 border border-rose-200";
}

export function formatShortDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return parsed.toLocaleString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function buildPracticalContextMap(
  courses: readonly CourseRead[]
): Record<string, PracticalModuleContext> {
  const map: Record<string, PracticalModuleContext> = {};
  for (const course of courses) {
    for (const mod of course.modules) {
      if (mod.practical_id !== null) {
        map[mod.practical_id] = {
          practicalId: mod.practical_id,
          moduleId: mod.id,
          moduleTitle: mod.title,
          moduleOrderIndex: mod.order_index,
          courseId: course.id,
          courseTitle: course.title,
          courseSlug: course.slug,
        };
      }
    }
  }
  return map;
}

export function buildAttemptMetaMap(
  submissions: readonly SubmissionRead[]
): Record<string, AttemptMeta> {
  const groupedByPractical: Record<string, SubmissionRead[]> = {};

  for (const item of submissions) {
    const group = groupedByPractical[item.practical_id] ?? [];
    group.push(item);
    groupedByPractical[item.practical_id] = group;
  }

  const metaMap: Record<string, AttemptMeta> = {};

  for (const group of Object.values(groupedByPractical)) {
    const chronological = [...group].sort((a, b) => {
      const timeDiff =
        new Date(a.submitted_at).getTime() -
        new Date(b.submitted_at).getTime();
      if (timeDiff !== 0) {
        return timeDiff;
      }
      if (a.submitted_at !== b.submitted_at) {
        return a.submitted_at < b.submitted_at ? -1 : 1;
      }
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
    const totalAttempts = chronological.length;
    const latestId = chronological[totalAttempts - 1]?.id ?? "";

    let bestItem: SubmissionRead | null = null;
    for (const item of chronological) {
      if (bestItem === null || item.final_score >= bestItem.final_score) {
        bestItem = item;
      }
    }
    const bestId = bestItem?.id ?? latestId;

    chronological.forEach((item, index) => {
      metaMap[item.id] = {
        attemptNumber: index + 1,
        totalAttemptsForPractical: totalAttempts,
        isLatestAttempt: item.id === latestId,
        isBestAttempt: item.id === bestId,
      };
    });
  }

  return metaMap;
}

export function computeGradebookStats(
  submissions: readonly SubmissionRead[],
  courses: readonly CourseRead[],
  attemptMetaMap: Record<string, AttemptMeta>
): GradebookStats {
  let totalPracticalsInCurriculum = 0;
  for (const course of courses) {
    for (const mod of course.modules) {
      if (mod.practical_id !== null) {
        totalPracticalsInCurriculum += 1;
      }
    }
  }

  const bestByPractical: Record<string, SubmissionRead> = {};
  const latestByPractical: Record<string, SubmissionRead> = {};

  for (const sub of submissions) {
    const meta = attemptMetaMap[sub.id];
    if (meta?.isBestAttempt) {
      bestByPractical[sub.practical_id] = sub;
    }
    if (meta?.isLatestAttempt) {
      latestByPractical[sub.practical_id] = sub;
    }
  }

  const bestSubmissions = Object.values(bestByPractical);
  const latestSubmissions = Object.values(latestByPractical);

  const submittedPracticalsCount = bestSubmissions.length;
  const totalEarnedPoints = bestSubmissions.reduce(
    (acc, item) => acc + item.final_score,
    0
  );
  const totalMaxPoints = bestSubmissions.reduce(
    (acc, item) => acc + item.max_score,
    0
  );
  const averageScorePercent =
    totalMaxPoints > 0
      ? Math.round((totalEarnedPoints / totalMaxPoints) * 100)
      : 0;

  const totalPassedCriteria = latestSubmissions.reduce(
    (acc, item) => acc + item.grading_report.passed_count,
    0
  );
  const totalFailedCriteria = latestSubmissions.reduce(
    (acc, item) => acc + item.grading_report.failed_count,
    0
  );

  const flaggedCount = submissions.filter(
    (item) => item.is_plagiarism_flagged
  ).length;
  const cleanCount = submissions.length - flaggedCount;

  return {
    totalAttempts: submissions.length,
    submittedPracticalsCount,
    totalPracticalsInCurriculum,
    totalEarnedPoints,
    totalMaxPoints,
    averageScorePercent,
    totalPassedCriteria,
    totalFailedCriteria,
    flaggedCount,
    cleanCount,
  };
}

export function filterStudentSubmissions(
  submissions: readonly SubmissionRead[],
  options: {
    selectedCourse: CourseFilterOption;
    statusFilter: SubmissionStatusFilter;
    searchQuery: string;
    practicalContextMap: Record<string, PracticalModuleContext>;
    attemptMetaMap: Record<string, AttemptMeta>;
  }
): SubmissionRead[] {
  const {
    selectedCourse,
    statusFilter,
    searchQuery,
    practicalContextMap,
    attemptMetaMap,
  } = options;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return submissions.filter((item) => {
    const resolvedSlug =
      item.course_slug ??
      practicalContextMap[item.practical_id]?.courseSlug ??
      null;

    if (selectedCourse !== "all" && resolvedSlug !== selectedCourse) {
      return false;
    }

    const attemptMeta = attemptMetaMap[item.id];
    if (statusFilter === "latest_only" && !attemptMeta?.isLatestAttempt) {
      return false;
    }
    if (
      statusFilter === "with_errors" &&
      item.grading_report.failed_count === 0
    ) {
      return false;
    }
    if (
      statusFilter === "with_comment" &&
      (item.teacher_comment === null ||
        item.teacher_comment.trim().length === 0)
    ) {
      return false;
    }
    if (statusFilter === "plagiarism_flagged" && !item.is_plagiarism_flagged) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const titleText = (
        item.practical_title ??
        practicalContextMap[item.practical_id]?.moduleTitle ??
        ""
      ).toLowerCase();
      const commentText = (item.teacher_comment ?? "").toLowerCase();
      const criteriaMatch = item.grading_report.results.some(
        (res) =>
          res.description.toLowerCase().includes(normalizedQuery) ||
          res.feedback.toLowerCase().includes(normalizedQuery) ||
          res.target.toLowerCase().includes(normalizedQuery)
      );

      if (
        !titleText.includes(normalizedQuery) &&
        !commentText.includes(normalizedQuery) &&
        !criteriaMatch
      ) {
        return false;
      }
    }

    return true;
  });
}
