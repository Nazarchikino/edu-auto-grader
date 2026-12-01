import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  AcademicGroupRead,
  ManualGradeUpdateRequest,
  ReviewQueueCountsRead,
  ReviewQueueFilterMode,
  ReviewQueueItemRead,
  ReviewQueueResponse,
  SubmissionRead,
} from "../../../types/api";
import type { CourseRead } from "../../../types/course";
import {
  REVIEW_QUEUE_PAGE_LIMIT,
  extractReviewBlobError,
  fetchReviewQueue,
  fetchReviewQueueCourses,
  fetchReviewQueueGroups,
  parseReviewFilenameFromDisposition,
} from "./reviewQueueUtils";

export function useReviewQueue() {
  const queryClient = useQueryClient();

  const [filterMode, setFilterMode] =
    useState<ReviewQueueFilterMode>("unreviewed");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");
  const [includeArchived, setIncludeArchived] = useState<boolean>(false);
  const [offset, setOffset] = useState<number>(0);

  const [selectedSubmissionId, setSelectedSubmissionId] = useState<
    string | null
  >(null);
  const [htmlViewTab, setHtmlViewTab] = useState<"preview" | "source">(
    "preview"
  );

  const [manualScoreInput, setManualScoreInput] = useState<string>("");
  const [pendingScoreAdjustment, setPendingScoreAdjustment] = useState<
    number | null
  >(null);
  const [teacherCommentInput, setTeacherCommentInput] = useState<string>("");
  const [lockResubmissionInput, setLockResubmissionInput] =
    useState<boolean>(true);
  const [isDownloadingFile, setIsDownloadingFile] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const pendingNextSubmissionIdRef = useRef<string | null>(null);
  const commentTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const { data: courses = [] } = useQuery<CourseRead[]>({
    queryKey: ["courses"],
    queryFn: fetchReviewQueueCourses,
  });

  const { data: allGroups = [] } = useQuery<AcademicGroupRead[]>({
    queryKey: ["academic-groups"],
    queryFn: fetchReviewQueueGroups,
  });

  const visibleGroups = useMemo<AcademicGroupRead[]>(() => {
    if (includeArchived) {
      return allGroups;
    }
    return allGroups.filter((group) => !group.is_archived);
  }, [allGroups, includeArchived]);

  useEffect(() => {
    if (
      selectedGroupId !== "all" &&
      !visibleGroups.some((group) => group.id === selectedGroupId)
    ) {
      setSelectedGroupId("all");
      setOffset(0);
    }
  }, [selectedGroupId, visibleGroups]);

  const {
    data: queueData,
    isLoading: isLoadingQueue,
    isError: isQueueError,
    error: queueError,
    isFetching: isFetchingQueue,
    refetch: refetchQueue,
  } = useQuery<ReviewQueueResponse>({
    queryKey: [
      "review-queue",
      filterMode,
      selectedCourseId,
      selectedGroupId,
      includeArchived,
      offset,
    ],
    queryFn: () =>
      fetchReviewQueue({
        filterMode,
        courseId: selectedCourseId,
        groupId: selectedGroupId,
        includeArchived,
        limit: REVIEW_QUEUE_PAGE_LIMIT,
        offset,
      }),
  });

  const items = useMemo<ReviewQueueItemRead[]>(
    () => queueData?.items ?? [],
    [queueData]
  );

  const counts: ReviewQueueCountsRead = queueData?.counts ?? {
    unreviewed: 0,
    plagiarism: 0,
    needs_manual_review: 0,
    late: 0,
    all: 0,
  };
  const total = queueData?.total ?? 0;

  useEffect(() => {
    if (items.length === 0) {
      setSelectedSubmissionId(null);
      pendingNextSubmissionIdRef.current = null;
      return;
    }

    const pendingNext = pendingNextSubmissionIdRef.current;
    if (pendingNext !== null) {
      pendingNextSubmissionIdRef.current = null;
      const foundNext = items.find(
        (item) => item.submission_id === pendingNext
      );
      if (foundNext !== undefined) {
        setSelectedSubmissionId(foundNext.submission_id);
        return;
      }
      setSelectedSubmissionId(items[0]?.submission_id ?? null);
      return;
    }

    const stillExists = items.some(
      (item) => item.submission_id === selectedSubmissionId
    );
    if (!stillExists) {
      setSelectedSubmissionId(items[0]?.submission_id ?? null);
    }
  }, [items, selectedSubmissionId]);

  const activeItem = useMemo<ReviewQueueItemRead | null>(() => {
    if (selectedSubmissionId === null) {
      return null;
    }
    return (
      items.find((item) => item.submission_id === selectedSubmissionId) ?? null
    );
  }, [items, selectedSubmissionId]);

  useEffect(() => {
    setDownloadError(null);
    if (activeItem === null) {
      setManualScoreInput("");
      setPendingScoreAdjustment(null);
      setTeacherCommentInput("");
      setLockResubmissionInput(true);
      return;
    }
    setManualScoreInput(activeItem.final_score.toFixed(1));
    setPendingScoreAdjustment(null);
    setTeacherCommentInput(activeItem.teacher_comment ?? "");
    setLockResubmissionInput(true);
    setHtmlViewTab("preview");
  }, [activeItem]);

  const updateGradeMutation = useMutation<
    SubmissionRead,
    unknown,
    { submissionId: string; payload: ManualGradeUpdateRequest }
  >({
    mutationFn: async ({ submissionId, payload }) => {
      const response = await apiClient.patch<SubmissionRead>(
        `/submissions/${submissionId}/grade`,
        payload
      );
      return response.data;
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["review-queue"] });
      void queryClient.invalidateQueries({ queryKey: ["group-journal"] });
      void queryClient.invalidateQueries({
        queryKey: ["submission-detail", updated.id],
      });
      setFeedbackBanner({
        type: "success",
        text: `Оцінку студента «${updated.student_full_name ?? ""}» збережено: ${updated.final_score.toFixed(1)} б.`,
      });
    },
    onError: (err) => {
      pendingNextSubmissionIdRef.current = null;
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося зберегти оцінку роботи."
        ),
      });
    },
  });

  const handleApplyQuickAdjustment = (bonusPoints: number): void => {
    if (activeItem === null) {
      return;
    }
    const clampedScore = Math.max(
      0,
      Math.min(
        activeItem.max_score,
        Number((activeItem.auto_score + bonusPoints).toFixed(2))
      )
    );
    const effectiveAdjustment = Number(
      (clampedScore - activeItem.auto_score).toFixed(2)
    );
    setManualScoreInput(clampedScore.toFixed(1));
    setPendingScoreAdjustment(effectiveAdjustment);
    commentTextareaRef.current?.focus();
  };

  const handleSelectCommentTemplate = (templateText: string): void => {
    setTeacherCommentInput((prev) => {
      const trimmed = prev.trim();
      if (trimmed.length === 0) {
        return templateText;
      }
      if (trimmed.includes(templateText)) {
        return prev;
      }
      return `${trimmed}. ${templateText}`;
    });
    commentTextareaRef.current?.focus();
  };

  const submitCurrentGrade = useCallback((): void => {
    if (activeItem === null || updateGradeMutation.isPending) {
      return;
    }
    const parsedScore = Number(manualScoreInput);
    if (
      Number.isNaN(parsedScore) ||
      parsedScore < 0 ||
      parsedScore > activeItem.max_score
    ) {
      setFeedbackBanner({
        type: "error",
        text: `Підсумковий бал має бути в межах від 0.0 до ${activeItem.max_score.toFixed(1)}.`,
      });
      return;
    }

    const currentIdx = items.findIndex(
      (item) => item.submission_id === activeItem.submission_id
    );
    const nextCandidate =
      currentIdx >= 0
        ? (items[currentIdx + 1]?.submission_id ??
          items[currentIdx - 1]?.submission_id ??
          null)
        : null;
    pendingNextSubmissionIdRef.current = nextCandidate;

    const normalizedComment =
      teacherCommentInput.trim().length > 0
        ? teacherCommentInput.trim()
        : null;

    const useRelativeAdjustment =
      pendingScoreAdjustment !== null &&
      Math.abs(
        activeItem.auto_score + pendingScoreAdjustment - parsedScore
      ) < 0.01;

    setFeedbackBanner(null);
    updateGradeMutation.mutate({
      submissionId: activeItem.submission_id,
      payload: useRelativeAdjustment
        ? {
            teacher_score_adjustment: pendingScoreAdjustment,
            teacher_comment: normalizedComment,
            lock_resubmission: lockResubmissionInput,
          }
        : {
            final_score: parsedScore,
            teacher_comment: normalizedComment,
            lock_resubmission: lockResubmissionInput,
          },
    });
  }, [
    activeItem,
    items,
    lockResubmissionInput,
    manualScoreInput,
    pendingScoreAdjustment,
    teacherCommentInput,
    updateGradeMutation,
  ]);

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    submitCurrentGrade();
  };

  // Гаряча клавіша Ctrl+Enter / Cmd+Enter — «Зберегти і наступна робота»
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        if (activeItem !== null && !updateGradeMutation.isPending) {
          event.preventDefault();
          submitCurrentGrade();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeItem, submitCurrentGrade, updateGradeMutation.isPending]);

  const handleDownloadSubmission = async (
    item: ReviewQueueItemRead
  ): Promise<void> => {
    setIsDownloadingFile(true);
    setDownloadError(null);
    try {
      const response = await apiClient.get<Blob>(
        `/submissions/${item.submission_id}/download`,
        { responseType: "blob" }
      );
      const fallbackFilename = `submission_${item.submission_id.slice(0, 8)}.${item.format_type}`;
      const filename = parseReviewFilenameFromDisposition(
        response.headers["content-disposition"],
        fallbackFilename
      );
      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: unknown) {
      const message = await extractReviewBlobError(
        err,
        "Не вдалося завантажити файл роботи студента."
      );
      setDownloadError(message);
    } finally {
      setIsDownloadingFile(false);
    }
  };

  const passedCriteriaCount = useMemo<number>(() => {
    if (activeItem === null) {
      return 0;
    }
    return activeItem.grading_report.results.filter((res) => res.passed).length;
  }, [activeItem]);

  return {
    courses,
    visibleGroups,
    filterMode,
    setFilterMode,
    selectedCourseId,
    setSelectedCourseId,
    selectedGroupId,
    setSelectedGroupId,
    includeArchived,
    setIncludeArchived,
    offset,
    setOffset,
    items,
    counts,
    total,
    isLoadingQueue,
    isQueueError,
    queueError,
    isFetchingQueue,
    refetchQueue,
    activeItem,
    setSelectedSubmissionId,
    passedCriteriaCount,
    htmlViewTab,
    setHtmlViewTab,
    manualScoreInput,
    setManualScoreInput,
    setPendingScoreAdjustment,
    teacherCommentInput,
    setTeacherCommentInput,
    lockResubmissionInput,
    setLockResubmissionInput,
    isDownloadingFile,
    downloadError,
    feedbackBanner,
    setFeedbackBanner,
    isSavingGrade: updateGradeMutation.isPending,
    commentTextareaRef,
    handleApplyQuickAdjustment,
    handleSelectCommentTemplate,
    handleFormSubmit,
    handleDownloadSubmission,
  };
}
