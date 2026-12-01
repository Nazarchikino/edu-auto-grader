import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import {
  COURSE_SLUGS,
  type CourseCreate,
  type CourseRead,
  type CourseSlug,
  type CourseUpdate,
  type ModuleCreate,
  type ModuleDetailRead,
  type ModuleReorderRequest,
  type ModuleSummaryRead,
  type ModuleUpdate,
  type PracticalTeacherRead,
  type QuizQuestionTeacherRead,
} from "../../../types/course";
import type { PracticalFormat } from "../../../types/grading";
import {
  DISCIPLINE_META,
  deleteModuleById,
  deletePracticalById,
  fetchEditorCourses,
  fetchModuleDetail,
  fetchModuleQuizQuestions,
  fetchPracticalTeacher,
  parseOptionalQuizSampleSize,
  type CourseDeleteTarget,
  type EditorTab,
  type FeedbackBanner,
  type VariantDraft,
} from "./courseEditorUtils";

export function useCourseEditor() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(() =>
    searchParams.get("courseId")
  );
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(() =>
    searchParams.get("moduleId")
  );
  const [activeTab, setActiveTab] = useState<EditorTab>("lecture");

  const [feedbackBanner, setFeedbackBanner] = useState<FeedbackBanner | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<CourseDeleteTarget | null>(
    null
  );
  const [deleteModalError, setDeleteModalError] = useState<string | null>(null);

  const [courseTitle, setCourseTitle] = useState<string>("");
  const [courseDescription, setCourseDescription] = useState<string>("");

  const [moduleOrderIndex, setModuleOrderIndex] = useState<number>(1);
  const [moduleTitle, setModuleTitle] = useState<string>("");
  const [moduleQuizSampleSize, setModuleQuizSampleSize] = useState<string>("");
  const [moduleLectureContent, setModuleLectureContent] = useState<string>("");

  const [practicalTitle, setPracticalTitle] = useState<string>("");
  const [practicalFormat, setPracticalFormat] =
    useState<PracticalFormat>("docx");
  const [practicalMaxScore, setPracticalMaxScore] = useState<number>(12);
  const [practicalInstructions, setPracticalInstructions] =
    useState<string>("");
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>([]);

  const {
    data: courses,
    isLoading: isLoadingCourses,
    isError: isCoursesError,
    error: coursesError,
    refetch: refetchCourses,
  } = useQuery<CourseRead[]>({
    queryKey: ["courses"],
    queryFn: fetchEditorCourses,
  });

  useEffect(() => {
    const list = courses ?? [];
    if (list.length === 0) {
      setSelectedCourseId(null);
      return;
    }
    const exists = list.some((item) => item.id === selectedCourseId);
    if (!exists) {
      setSelectedCourseId(list[0]?.id ?? null);
    }
  }, [courses, selectedCourseId]);

  const activeCourse = useMemo<CourseRead | null>(() => {
    const list = courses ?? [];
    if (selectedCourseId === null) {
      return list[0] ?? null;
    }
    return (
      list.find((item) => item.id === selectedCourseId) ?? list[0] ?? null
    );
  }, [courses, selectedCourseId]);

  useEffect(() => {
    if (activeCourse === null) {
      setCourseTitle("");
      setCourseDescription("");
      setSelectedModuleId(null);
      return;
    }
    setCourseTitle(activeCourse.title);
    setCourseDescription(activeCourse.description);

    const modules = activeCourse.modules;
    if (modules.length === 0) {
      setSelectedModuleId(null);
      return;
    }
    const moduleExists = modules.some((mod) => mod.id === selectedModuleId);
    if (!moduleExists) {
      setSelectedModuleId(modules[0]?.id ?? null);
    }
  }, [activeCourse, selectedModuleId]);

  const { data: moduleDetail, isLoading: isLoadingModule } =
    useQuery<ModuleDetailRead>({
      queryKey: ["module-detail", selectedModuleId],
      queryFn: () => fetchModuleDetail(selectedModuleId ?? ""),
      enabled: selectedModuleId !== null,
    });

  const { data: quizQuestions, isLoading: isLoadingQuizQuestions } = useQuery<
    QuizQuestionTeacherRead[]
  >({
    queryKey: ["module-quiz-teacher", selectedModuleId],
    queryFn: () => fetchModuleQuizQuestions(selectedModuleId ?? ""),
    enabled: selectedModuleId !== null,
  });

  const activePracticalId = moduleDetail?.practical?.id ?? null;

  const { data: practicalTeacher, isLoading: isLoadingPractical } =
    useQuery<PracticalTeacherRead>({
      queryKey: ["practical-teacher", activePracticalId],
      queryFn: () => fetchPracticalTeacher(activePracticalId ?? ""),
      enabled: activePracticalId !== null,
    });

  useEffect(() => {
    if (moduleDetail === undefined) {
      return;
    }
    setModuleOrderIndex(moduleDetail.order_index);
    setModuleTitle(moduleDetail.title);
    setModuleQuizSampleSize(
      moduleDetail.quiz_sample_size !== null
        ? String(moduleDetail.quiz_sample_size)
        : ""
    );
    setModuleLectureContent(moduleDetail.lecture_content);
  }, [moduleDetail]);

  useEffect(() => {
    if (practicalTeacher !== undefined && activePracticalId !== null) {
      setPracticalTitle(practicalTeacher.title);
      setPracticalFormat(practicalTeacher.format_type);
      setPracticalMaxScore(practicalTeacher.max_score);
      setPracticalInstructions(practicalTeacher.instructions);
      setVariantDrafts(
        practicalTeacher.variants.map((item) => ({
          variant_number: item.variant_number,
          title: item.title,
          task_description: item.task_description,
          parametersJson: JSON.stringify(item.parameters, null, 2),
        }))
      );
      return;
    }

    if (activePracticalId === null && activeCourse !== null) {
      const defaultFormat = DISCIPLINE_META[activeCourse.slug].defaultFormat;
      setPracticalTitle(
        `Практична робота: ${moduleDetail?.title ?? activeCourse.title}`
      );
      setPracticalFormat(defaultFormat);
      setPracticalMaxScore(12);
      setPracticalInstructions(
        "Виконайте завдання згідно з індивідуальним варіантом та завантажте результат на перевірку."
      );
      setVariantDrafts([
        {
          variant_number: 1,
          title: "Варіант 1: Базове індивідуальне завдання",
          task_description:
            "Оформіть практичну роботу відповідно до методичних вказівок для варіанта №1.",
          parametersJson: JSON.stringify({ variant: 1 }, null, 2),
        },
      ]);
    }
  }, [practicalTeacher, activePracticalId, activeCourse, moduleDetail]);

  const missingCourseSlugs = useMemo<CourseSlug[]>(() => {
    const existingSlugs = new Set((courses ?? []).map((c) => c.slug));
    return COURSE_SLUGS.filter((slug) => !existingSlugs.has(slug));
  }, [courses]);

  const createCourseMutation = useMutation<
    CourseRead,
    unknown,
    { payload: CourseCreate; onCreated?: () => void }
  >({
    mutationFn: async ({ payload }) => {
      const response = await apiClient.post<CourseRead>("/courses", payload);
      return response.data;
    },
    onSuccess: (created, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      setSelectedCourseId(created.id);
      variables.onCreated?.();
      setFeedbackBanner({
        type: "success",
        text: `Навчальний курс «${created.title}» успішно створено.`,
      });
    },
    onError: (err) => {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(err, "Не вдалося створити курс."),
      });
    },
  });

  const updateCourseMutation = useMutation<CourseRead, unknown, CourseUpdate>({
    mutationFn: async (payload: CourseUpdate) => {
      if (activeCourse === null) {
        throw new Error("Курс не обрано");
      }
      const response = await apiClient.patch<CourseRead>(
        `/courses/${activeCourse.id}`,
        payload
      );
      return response.data;
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      setFeedbackBanner({
        type: "success",
        text: `Параметри курсу «${updated.title}» збережено.`,
      });
    },
    onError: (err) => {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(err, "Не вдалося оновити курс."),
      });
    },
  });

  const createModuleMutation = useMutation<
    ModuleDetailRead,
    unknown,
    { payload: ModuleCreate; onCreated?: () => void }
  >({
    mutationFn: async ({ payload }) => {
      if (activeCourse === null) {
        throw new Error("Курс не обрано");
      }
      const response = await apiClient.post<ModuleDetailRead>(
        `/courses/${activeCourse.id}/modules`,
        payload
      );
      return response.data;
    },
    onSuccess: (created, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      setSelectedModuleId(created.id);
      variables.onCreated?.();
      setFeedbackBanner({
        type: "success",
        text: `Модуль №${created.order_index} «${created.title}» додано до курсу.`,
      });
    },
    onError: (err) => {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(err, "Не вдалося створити модуль."),
      });
    },
  });

  const updateModuleMutation = useMutation<
    ModuleDetailRead,
    unknown,
    ModuleUpdate
  >({
    mutationFn: async (payload: ModuleUpdate) => {
      if (selectedModuleId === null) {
        throw new Error("Модуль не обрано");
      }
      const response = await apiClient.patch<ModuleDetailRead>(
        `/modules/${selectedModuleId}`,
        payload
      );
      return response.data;
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      void queryClient.invalidateQueries({
        queryKey: ["module-detail", updated.id],
      });
      setFeedbackBanner({
        type: "success",
        text: `Лекцію та параметри модуля «${updated.title}» успішно збережено.`,
      });
    },
    onError: (err) => {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(err, "Не вдалося зберегти модуль."),
      });
    },
  });

  const reorderModulesMutation = useMutation<
    ModuleSummaryRead[],
    unknown,
    { courseId: string; moduleIds: string[] }
  >({
    mutationFn: async ({ courseId, moduleIds }) => {
      const payload: ModuleReorderRequest = { module_ids: moduleIds };
      const response = await apiClient.put<ModuleSummaryRead[]>(
        `/courses/${courseId}/modules/reorder`,
        payload
      );
      return response.data;
    },
    onSuccess: (reorderedModules, variables) => {
      queryClient.setQueryData<CourseRead[]>(["courses"], (previous) => {
        if (previous === undefined) {
          return previous;
        }
        return previous.map((course) =>
          course.id === variables.courseId
            ? {
                ...course,
                modules: reorderedModules,
              }
            : course
        );
      });
      if (selectedModuleId !== null) {
        const updatedSelected = reorderedModules.find(
          (item) => item.id === selectedModuleId
        );
        if (updatedSelected !== undefined) {
          setModuleOrderIndex(updatedSelected.order_index);
        }
        void queryClient.invalidateQueries({
          queryKey: ["module-detail", selectedModuleId],
        });
      }
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      setFeedbackBanner({
        type: "success",
        text: "Порядок модулів курсу оновлено.",
      });
    },
    onError: (err) => {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося змінити порядок модулів курсу."
        ),
      });
    },
  });

  const deleteModuleMutation = useMutation<
    void,
    unknown,
    Extract<CourseDeleteTarget, { kind: "module" }>
  >({
    mutationFn: async (target) => {
      await deleteModuleById(target.moduleId);
    },
    onSuccess: (_data, target) => {
      const currentCourses =
        queryClient.getQueryData<CourseRead[]>(["courses"]) ?? [];
      const targetCourse = currentCourses.find(
        (course) => course.id === target.courseId
      );

      if (selectedModuleId === target.moduleId) {
        const currentModules = targetCourse?.modules ?? [];
        const deletedIndex = currentModules.findIndex(
          (item) => item.id === target.moduleId
        );
        const remainingModules = currentModules.filter(
          (item) => item.id !== target.moduleId
        );
        if (remainingModules.length === 0) {
          setSelectedModuleId(null);
        } else {
          const nextIndex = Math.min(
            Math.max(deletedIndex, 0),
            remainingModules.length - 1
          );
          setSelectedModuleId(remainingModules[nextIndex]?.id ?? null);
        }
      }

      queryClient.setQueryData<CourseRead[]>(["courses"], (previous) => {
        if (previous === undefined) {
          return previous;
        }
        return previous.map((course) => {
          if (course.id !== target.courseId) {
            return course;
          }
          const renumberedModules = course.modules
            .filter((item) => item.id !== target.moduleId)
            .map((item, index) => ({
              ...item,
              order_index: index + 1,
            }));
          return {
            ...course,
            total_modules: renumberedModules.length,
            modules: renumberedModules,
          };
        });
      });

      queryClient.removeQueries({
        queryKey: ["module-detail", target.moduleId],
        exact: true,
      });
      queryClient.removeQueries({
        queryKey: ["module-quiz-teacher", target.moduleId],
        exact: true,
      });
      queryClient.removeQueries({
        queryKey: ["module", target.moduleId],
        exact: true,
      });
      if (target.practicalId !== null) {
        queryClient.removeQueries({
          queryKey: ["practical-teacher", target.practicalId],
          exact: true,
        });
        queryClient.removeQueries({
          queryKey: ["practical-student", target.practicalId],
          exact: true,
        });
      }

      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      void queryClient.invalidateQueries({
        queryKey: ["module"],
        predicate: (query) => query.queryKey[1] !== target.moduleId,
      });
      void queryClient.invalidateQueries({
        queryKey: ["module-detail"],
        predicate: (query) => query.queryKey[1] !== target.moduleId,
      });
      void queryClient.invalidateQueries({
        queryKey: ["module-quiz-teacher"],
        predicate: (query) => query.queryKey[1] !== target.moduleId,
      });
      void queryClient.invalidateQueries({
        queryKey: ["practical-teacher"],
        predicate: (query) =>
          target.practicalId === null ||
          query.queryKey[1] !== target.practicalId,
      });
      void queryClient.invalidateQueries({
        queryKey: ["practical-student"],
        predicate: (query) =>
          target.practicalId === null ||
          query.queryKey[1] !== target.practicalId,
      });
      void queryClient.invalidateQueries({ queryKey: ["group-journal"] });
      void queryClient.invalidateQueries({ queryKey: ["submission-detail"] });
      void queryClient.invalidateQueries({ queryKey: ["submissions-my"] });

      setDeleteTarget(null);
      setDeleteModalError(null);
      setFeedbackBanner({
        type: "success",
        text: `Модуль «${target.title}» видалено, нумерацію решти тем оновлено.`,
      });
    },
    onError: (err) => {
      setDeleteModalError(
        extractApiErrorMessage(err, "Не вдалося видалити модуль курсу.")
      );
    },
  });

  const deletePracticalMutation = useMutation<
    void,
    unknown,
    Extract<CourseDeleteTarget, { kind: "practical" }>
  >({
    mutationFn: async (target) => {
      await deletePracticalById(target.practicalId);
    },
    onSuccess: (_data, target) => {
      queryClient.setQueryData<CourseRead[]>(["courses"], (previous) => {
        if (previous === undefined) {
          return previous;
        }
        return previous.map((course) => {
          if (course.id !== target.courseId) {
            return course;
          }
          return {
            ...course,
            modules: course.modules.map((item) =>
              item.id === target.moduleId
                ? {
                    ...item,
                    practical_id: null,
                    practical_format: null,
                    practical_score: null,
                    practical_max_score: null,
                  }
                : item
            ),
          };
        });
      });

      queryClient.setQueryData<ModuleDetailRead>(
        ["module-detail", target.moduleId],
        (previous) => {
          if (previous === undefined) {
            return previous;
          }
          return {
            ...previous,
            practical: null,
          };
        }
      );

      queryClient.removeQueries({
        queryKey: ["practical-teacher", target.practicalId],
        exact: true,
      });
      queryClient.removeQueries({
        queryKey: ["practical-student", target.practicalId],
        exact: true,
      });

      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      void queryClient.invalidateQueries({ queryKey: ["module"] });
      void queryClient.invalidateQueries({
        queryKey: ["module-detail", target.moduleId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["practical-teacher"],
        predicate: (query) => query.queryKey[1] !== target.practicalId,
      });
      void queryClient.invalidateQueries({
        queryKey: ["practical-student"],
        predicate: (query) => query.queryKey[1] !== target.practicalId,
      });
      void queryClient.invalidateQueries({ queryKey: ["group-journal"] });
      void queryClient.invalidateQueries({ queryKey: ["submission-detail"] });
      void queryClient.invalidateQueries({ queryKey: ["submissions-my"] });

      setDeleteTarget(null);
      setDeleteModalError(null);
      setFeedbackBanner({
        type: "success",
        text: `Практичну роботу «${target.title}» видалено. Лекція та тест-допуск модуля збережені.`,
      });
    },
    onError: (err) => {
      setDeleteModalError(
        extractApiErrorMessage(err, "Не вдалося видалити практичну роботу.")
      );
    },
  });

  const isDeleting =
    deleteModuleMutation.isPending || deletePracticalMutation.isPending;

  useEffect(() => {
    if (deleteTarget === null) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !isDeleting) {
        setDeleteTarget(null);
        setDeleteModalError(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [deleteTarget, isDeleting]);

  const openDeleteModal = (target: CourseDeleteTarget): void => {
    setDeleteModalError(null);
    setDeleteTarget(target);
  };

  const closeDeleteModal = (): void => {
    if (isDeleting) {
      return;
    }
    setDeleteTarget(null);
    setDeleteModalError(null);
  };

  const handleConfirmDelete = (): void => {
    if (deleteTarget === null || isDeleting) {
      return;
    }
    setDeleteModalError(null);
    if (deleteTarget.kind === "module") {
      deleteModuleMutation.mutate(deleteTarget);
    } else {
      deletePracticalMutation.mutate(deleteTarget);
    }
  };

  const handleSaveModuleLecture = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (moduleTitle.trim().length < 3) {
      setFeedbackBanner({
        type: "error",
        text: "Назва модуля повинна містити щонайменше 3 символи.",
      });
      return;
    }
    const parsedSample = parseOptionalQuizSampleSize(moduleQuizSampleSize);
    if (!parsedSample.valid) {
      setFeedbackBanner({
        type: "error",
        text: parsedSample.error,
      });
      return;
    }
    updateModuleMutation.mutate({
      order_index: Math.max(1, moduleOrderIndex),
      title: moduleTitle.trim(),
      lecture_content: moduleLectureContent,
      quiz_sample_size: parsedSample.value,
    });
  };

  const handleSaveModuleQuizSampleSize = (
    event: FormEvent<HTMLFormElement>
  ): void => {
    event.preventDefault();
    const parsedSample = parseOptionalQuizSampleSize(moduleQuizSampleSize);
    if (!parsedSample.valid) {
      setFeedbackBanner({
        type: "error",
        text: parsedSample.error,
      });
      return;
    }
    updateModuleMutation.mutate({
      quiz_sample_size: parsedSample.value,
    });
  };

  const handleMoveModule = (index: number, direction: -1 | 1): void => {
    if (activeCourse === null || reorderModulesMutation.isPending) {
      return;
    }
    const targetIndex = index + direction;
    const modules = activeCourse.modules;
    if (targetIndex < 0 || targetIndex >= modules.length) {
      return;
    }
    const nextIds = modules.map((item) => item.id);
    const currentId = nextIds[index];
    const swapId = nextIds[targetIndex];
    if (currentId === undefined || swapId === undefined) {
      return;
    }
    nextIds[index] = swapId;
    nextIds[targetIndex] = currentId;

    reorderModulesMutation.mutate({
      courseId: activeCourse.id,
      moduleIds: nextIds,
    });
  };

  const handleAddVariantDraft = (): void => {
    const nextNumber = variantDrafts.length + 1;
    setVariantDrafts((prev) => [
      ...prev,
      {
        variant_number: nextNumber,
        title: `Варіант ${nextNumber}: Індивідуальне завдання`,
        task_description: `Виконайте практичне завдання згідно з вхідними даними варіанта №${nextNumber}.`,
        parametersJson: JSON.stringify({ variant_number: nextNumber }, null, 2),
      },
    ]);
  };

  const handleRemoveVariantDraft = (index: number): void => {
    setVariantDrafts((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({
          ...item,
          variant_number: idx + 1,
        }))
    );
  };

  const handleUpdateVariantDraft = (
    index: number,
    patch: Partial<VariantDraft>
  ): void => {
    setVariantDrafts((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  return {
    courseList: courses ?? [],
    isLoadingCourses,
    isCoursesError,
    coursesError,
    refetchCourses,
    activeCourse,
    setSelectedCourseId,
    selectedModuleId,
    setSelectedModuleId,
    activeTab,
    setActiveTab,
    feedbackBanner,
    setFeedbackBanner,
    missingCourseSlugs,
    courseTitle,
    setCourseTitle,
    courseDescription,
    setCourseDescription,
    moduleDetail,
    isLoadingModule,
    quizQuestions,
    isLoadingQuizQuestions,
    activePracticalId,
    practicalTeacher,
    isLoadingPractical,
    moduleOrderIndex,
    setModuleOrderIndex,
    moduleTitle,
    setModuleTitle,
    moduleQuizSampleSize,
    setModuleQuizSampleSize,
    moduleLectureContent,
    setModuleLectureContent,
    practicalTitle,
    setPracticalTitle,
    practicalFormat,
    setPracticalFormat,
    practicalMaxScore,
    setPracticalMaxScore,
    practicalInstructions,
    setPracticalInstructions,
    variantDrafts,
    handleAddVariantDraft,
    handleRemoveVariantDraft,
    handleUpdateVariantDraft,
    deleteTarget,
    deleteModalError,
    isDeleting,
    openDeleteModal,
    closeDeleteModal,
    handleConfirmDelete,
    isCreatingCoursePending: createCourseMutation.isPending,
    isUpdatingCoursePending: updateCourseMutation.isPending,
    isCreatingModulePending: createModuleMutation.isPending,
    isSavingModule: updateModuleMutation.isPending,
    isReorderingModules: reorderModulesMutation.isPending,
    createCourse: (payload: CourseCreate, onCreated?: () => void) =>
      createCourseMutation.mutate({ payload, onCreated }),
    updateCourse: (payload: CourseUpdate) =>
      updateCourseMutation.mutate(payload),
    createModule: (payload: ModuleCreate, onCreated?: () => void) =>
      createModuleMutation.mutate({ payload, onCreated }),
    handleMoveModule,
    handleSaveModuleLecture,
    handleSaveModuleQuizSampleSize,
  };
}
