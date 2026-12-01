import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  CourseRead,
  PracticalTeacherRead,
  PracticalUpdate,
} from "../../../types/course";
import {
  GRADING_RULE_TYPES,
  type GradingRule,
  type GradingRulesUpdateRequest,
  type GradingRuleType,
  type PracticalFormat,
} from "../../../types/grading";
import {
  RULE_TYPE_SPECS,
  fetchPracticalTeacher,
  fetchRuleBuilderCourses,
  type PracticalCatalogEntry,
  type RuleTypeSpec,
} from "./ruleBuilderUtils";

export function useRuleBuilder() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryPracticalId = searchParams.get("practicalId");

  const [selectedPracticalId, setSelectedPracticalId] = useState<string | null>(
    queryPracticalId
  );
  const [rulesDraft, setRulesDraft] = useState<GradingRule[]>([]);
  const [syncMaxScore, setSyncMaxScore] = useState<boolean>(false);
  const [showJsonInspector, setShowJsonInspector] = useState<boolean>(false);
  const [rawJsonInput, setRawJsonInput] = useState<string>("");
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    data: courses,
    isLoading: isLoadingCourses,
    isError: isCoursesError,
    error: coursesError,
    refetch: refetchCourses,
  } = useQuery<CourseRead[]>({
    queryKey: ["courses"],
    queryFn: fetchRuleBuilderCourses,
  });

  const practicalCatalog = useMemo<PracticalCatalogEntry[]>(() => {
    const entries: PracticalCatalogEntry[] = [];
    for (const course of courses ?? []) {
      for (const mod of course.modules) {
        if (mod.practical_id !== null && mod.practical_format !== null) {
          entries.push({
            practicalId: mod.practical_id,
            practicalFormat: mod.practical_format,
            needsRulesReview: mod.practical_needs_rules_review,
            moduleId: mod.id,
            moduleOrderIndex: mod.order_index,
            moduleTitle: mod.title,
            courseId: course.id,
            courseTitle: course.title,
            courseSlug: course.slug,
          });
        }
      }
    }
    return entries;
  }, [courses]);

  useEffect(() => {
    if (practicalCatalog.length === 0) {
      setSelectedPracticalId(null);
      return;
    }
    if (
      queryPracticalId !== null &&
      practicalCatalog.some((item) => item.practicalId === queryPracticalId)
    ) {
      if (selectedPracticalId !== queryPracticalId) {
        setSelectedPracticalId(queryPracticalId);
      }
      return;
    }
    const exists = practicalCatalog.some(
      (item) => item.practicalId === selectedPracticalId
    );
    if (!exists) {
      setSelectedPracticalId(practicalCatalog[0]?.practicalId ?? null);
    }
  }, [practicalCatalog, queryPracticalId, selectedPracticalId]);

  const handleSelectPractical = (practicalId: string): void => {
    setSelectedPracticalId(practicalId);
    setSearchParams({ practicalId });
    setSyncMaxScore(false);
    setFeedbackBanner(null);
  };

  const {
    data: practicalDetail,
    isLoading: isLoadingPractical,
    isError: isPracticalError,
    error: practicalError,
  } = useQuery<PracticalTeacherRead>({
    queryKey: ["practical-teacher", selectedPracticalId],
    queryFn: () => fetchPracticalTeacher(selectedPracticalId ?? ""),
    enabled: selectedPracticalId !== null,
  });

  useEffect(() => {
    if (practicalDetail === undefined) {
      return;
    }
    setRulesDraft(practicalDetail.grading_rules);
    setRawJsonInput(JSON.stringify(practicalDetail.grading_rules, null, 2));
    const loadedRulesSum = Number(
      practicalDetail.grading_rules
        .reduce((acc, item) => acc + (Number(item.points) || 0), 0)
        .toFixed(2)
    );
    const hasManualReserve = practicalDetail.max_score - loadedRulesSum > 0.005;
    setSyncMaxScore(!hasManualReserve);
  }, [practicalDetail]);

  useEffect(() => {
    setRawJsonInput(JSON.stringify(rulesDraft, null, 2));
  }, [rulesDraft]);

  const activeCatalogEntry = useMemo<PracticalCatalogEntry | null>(
    () =>
      practicalCatalog.find(
        (item) => item.practicalId === selectedPracticalId
      ) ?? null,
    [practicalCatalog, selectedPracticalId]
  );

  const activeFormat: PracticalFormat =
    practicalDetail?.format_type ??
    activeCatalogEntry?.practicalFormat ??
    "docx";

  const recommendedRuleSpecs = useMemo<RuleTypeSpec[]>(
    () =>
      GRADING_RULE_TYPES.map((t) => RULE_TYPE_SPECS[t]).filter(
        (spec) => spec.format === activeFormat
      ),
    [activeFormat]
  );

  const totalDraftPoints = useMemo<number>(
    () =>
      Number(
        rulesDraft
          .reduce((acc, item) => acc + (Number(item.points) || 0), 0)
          .toFixed(2)
      ),
    [rulesDraft]
  );

  const maxScore = practicalDetail?.max_score ?? 12;
  const isPointsBalanced = Math.abs(totalDraftPoints - maxScore) < 0.01;
  const isOverMaxScore = totalDraftPoints > maxScore + 0.005;
  const manualBonusReserve = Math.max(
    0,
    Number((maxScore - totalDraftPoints).toFixed(2))
  );

  const saveRulesMutation = useMutation<
    PracticalTeacherRead,
    unknown,
    GradingRulesUpdateRequest
  >({
    mutationFn: async (payload: GradingRulesUpdateRequest) => {
      if (selectedPracticalId === null) {
        throw new Error("Практичну роботу не обрано");
      }
      const response = await apiClient.put<PracticalTeacherRead>(
        `/practicals/${selectedPracticalId}/rules`,
        payload
      );
      return response.data;
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: ["practical-teacher", updated.id],
      });
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      void queryClient.invalidateQueries({ queryKey: ["group-journal"] });
      setRulesDraft(updated.grading_rules);
      setFeedbackBanner({
        type: "success",
        text: `Збережено ${updated.grading_rules.length} правил(о) автоперевірки для «${updated.title}» (макс. бал: ${updated.max_score.toFixed(1)} б.).`,
      });
    },
    onError: (err) => {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося зберегти правила автоперевірки."
        ),
      });
    },
  });

  const syncMaxScoreMutation = useMutation<
    PracticalTeacherRead,
    unknown,
    PracticalUpdate
  >({
    mutationFn: async (payload: PracticalUpdate) => {
      if (selectedPracticalId === null) {
        throw new Error("Практичну роботу не обрано");
      }
      const response = await apiClient.patch<PracticalTeacherRead>(
        `/practicals/${selectedPracticalId}`,
        payload
      );
      return response.data;
    },
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: ["practical-teacher", updated.id],
      });
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      setFeedbackBanner({
        type: "success",
        text: `Максимальний бал практичної роботи оновлено до ${updated.max_score.toFixed(1)} б.`,
      });
    },
    onError: (err) => {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося оновити максимальний бал."
        ),
      });
    },
  });

  const generateNextRuleId = (prefixFormat: PracticalFormat): string => {
    const existingIds = new Set(rulesDraft.map((r) => r.id));
    let counter = rulesDraft.length + 1;
    let candidate = `${prefixFormat}_rule_${counter}`;
    while (existingIds.has(candidate)) {
      counter += 1;
      candidate = `${prefixFormat}_rule_${counter}`;
    }
    return candidate;
  };

  const handleAddRuleFromSpec = (spec: RuleTypeSpec): void => {
    const newRule: GradingRule = {
      id: generateNextRuleId(spec.format),
      type: spec.type,
      target: spec.defaultTarget,
      expected: spec.defaultExpected,
      points: spec.defaultPoints,
      description: spec.defaultDescription,
    };
    setRulesDraft((prev) => [...prev, newRule]);
  };

  const handleAddDefaultRule = (): void => {
    const defaultSpec =
      recommendedRuleSpecs[0] ?? RULE_TYPE_SPECS.docx_page_margins;
    handleAddRuleFromSpec(defaultSpec);
  };

  const handleUpdateRule = (
    index: number,
    patch: Partial<GradingRule>
  ): void => {
    setRulesDraft((prev) =>
      prev.map((rule, idx) => (idx === index ? { ...rule, ...patch } : rule))
    );
  };

  const handleChangeRuleType = (
    index: number,
    nextType: GradingRuleType
  ): void => {
    const spec = RULE_TYPE_SPECS[nextType];
    setRulesDraft((prev) =>
      prev.map((rule, idx) =>
        idx === index
          ? {
              ...rule,
              type: nextType,
              target: spec.defaultTarget,
              expected: spec.defaultExpected,
              description: spec.defaultDescription,
            }
          : rule
      )
    );
  };

  const handleDuplicateRule = (index: number): void => {
    const source = rulesDraft[index];
    if (source === undefined) {
      return;
    }
    const copy: GradingRule = {
      ...source,
      id: generateNextRuleId(activeFormat),
      description: `${source.description} (копія)`,
    };
    setRulesDraft((prev) => [
      ...prev.slice(0, index + 1),
      copy,
      ...prev.slice(index + 1),
    ]);
  };

  const handleMoveRule = (index: number, direction: -1 | 1): void => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= rulesDraft.length) {
      return;
    }
    setRulesDraft((prev) => {
      const next = [...prev];
      const currentItem = next[index];
      const swapItem = next[targetIndex];
      if (currentItem === undefined || swapItem === undefined) {
        return prev;
      }
      next[index] = swapItem;
      next[targetIndex] = currentItem;
      return next;
    });
  };

  const handleDeleteRule = (index: number): void => {
    setRulesDraft((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleApplyRawJson = (): void => {
    try {
      const parsed: unknown = JSON.parse(rawJsonInput);
      if (!Array.isArray(parsed)) {
        setFeedbackBanner({
          type: "error",
          text: "JSONB-правила повинні бути масивом об'єктів [].",
        });
        return;
      }
      const validated: GradingRule[] = [];
      for (let i = 0; i < parsed.length; i += 1) {
        const item: unknown = parsed[i];
        if (typeof item !== "object" || item === null) {
          setFeedbackBanner({
            type: "error",
            text: `Елемент №${i + 1} не є коректним об'єктом правила.`,
          });
          return;
        }
        const rec = item as Record<string, unknown>;
        const id = typeof rec.id === "string" ? rec.id.trim() : "";
        const type = rec.type as GradingRuleType;
        const target = typeof rec.target === "string" ? rec.target.trim() : "";
        const expected =
          typeof rec.expected === "string" ? rec.expected.trim() : "";
        const points = Number(rec.points);
        const description =
          typeof rec.description === "string" ? rec.description.trim() : "";

        if (
          id.length === 0 ||
          !GRADING_RULE_TYPES.includes(type) ||
          target.length === 0 ||
          expected.length === 0 ||
          Number.isNaN(points) ||
          points <= 0 ||
          description.length === 0
        ) {
          setFeedbackBanner({
            type: "error",
            text: `Правило №${i + 1} містить некоректні або порожні обов'язкові поля (id, type, target, expected, points, description).`,
          });
          return;
        }

        validated.push({
          id,
          type,
          target,
          expected,
          points,
          description,
        });
      }

      setRulesDraft(validated);
      setFeedbackBanner({
        type: "success",
        text: `Імпортовано та перевірено ${validated.length} правил(о) із JSON.`,
      });
    } catch {
      setFeedbackBanner({
        type: "error",
        text: "Помилка синтаксису JSON. Перевірте коми та лапки.",
      });
    }
  };

  const handleSaveRules = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const seenIds = new Set<string>();
    for (let idx = 0; idx < rulesDraft.length; idx += 1) {
      const rule = rulesDraft[idx];
      if (rule === undefined) {
        continue;
      }
      if (
        rule.id.trim().length === 0 ||
        rule.target.trim().length === 0 ||
        rule.expected.trim().length === 0 ||
        rule.description.trim().length === 0
      ) {
        setFeedbackBanner({
          type: "error",
          text: `Заповніть усі обов'язкові поля у правилі №${idx + 1}.`,
        });
        return;
      }
      if (rule.points <= 0) {
        setFeedbackBanner({
          type: "error",
          text: `Вага правила «${rule.id}» у балах має бути більшою за 0.`,
        });
        return;
      }
      const normalizedId = rule.id.trim();
      if (seenIds.has(normalizedId)) {
        setFeedbackBanner({
          type: "error",
          text: `Виявлено дублікат ідентифікатора правила «${normalizedId}». Кожне правило повинно мати унікальний ID.`,
        });
        return;
      }
      seenIds.add(normalizedId);
    }

    saveRulesMutation.mutate({
      grading_rules: rulesDraft.map((rule) => ({
        id: rule.id.trim(),
        type: rule.type,
        target: rule.target.trim(),
        expected: rule.expected.trim(),
        points: Number(rule.points),
        description: rule.description.trim(),
      })),
      sync_max_score: syncMaxScore,
    });
  };

  return {
    isLoadingCourses,
    isCoursesError,
    coursesError,
    refetchCourses,
    practicalCatalog,
    selectedPracticalId,
    handleSelectPractical,
    practicalDetail,
    isLoadingPractical,
    isPracticalError,
    practicalError,
    activeCatalogEntry,
    activeFormat,
    recommendedRuleSpecs,
    rulesDraft,
    setRulesDraft,
    totalDraftPoints,
    maxScore,
    isPointsBalanced,
    isOverMaxScore,
    manualBonusReserve,
    syncMaxScore,
    setSyncMaxScore,
    showJsonInspector,
    setShowJsonInspector,
    rawJsonInput,
    setRawJsonInput,
    feedbackBanner,
    setFeedbackBanner,
    isSavingRules: saveRulesMutation.isPending,
    isSyncingMaxScore: syncMaxScoreMutation.isPending,
    handleSyncMaxScoreNow: () =>
      syncMaxScoreMutation.mutate({ max_score: totalDraftPoints }),
    handleAddRuleFromSpec,
    handleAddDefaultRule,
    handleUpdateRule,
    handleChangeRuleType,
    handleDuplicateRule,
    handleMoveRule,
    handleDeleteRule,
    handleApplyRawJson,
    handleSaveRules,
  };
}
