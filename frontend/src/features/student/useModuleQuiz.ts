import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useMutation } from "@tanstack/react-query";
import { extractApiErrorMessage } from "../../context/AuthContext";
import type {
  ModuleDetailRead,
  QuizAnswerItem,
  QuizSubmitRequest,
  QuizSubmitResponse,
} from "../../types/course";
import {
  extractRetryAfterSeconds,
  formatCountdownMmSs,
  shuffleQuizOptions,
  submitQuizAnswers,
  type ShuffledQuizOption,
} from "./moduleUtils";

export interface UseModuleQuizParams {
  module: ModuleDetailRead | undefined;
  resolvedModuleId: string;
  previewMode: boolean;
  onInvalidateQueries: () => Promise<void>;
}

export interface ModuleQuizController {
  selectedAnswers: Record<string, number[]>;
  shuffledOptionsMap: Record<string, ShuffledQuizOption[]>;
  lastQuizResult: QuizSubmitResponse | null;
  quizError: string | null;
  cooldownSeconds: number;
  isQuizOnCooldown: boolean;
  isSubmittingQuiz: boolean;
  totalQuestions: number;
  totalBankQuestions: number;
  isRandomSampleActive: boolean;
  hasMultipleChoiceQuestions: boolean;
  answeredCount: number;
  allQuestionsAnswered: boolean;
  handleSelectSingleOption: (questionId: string, optionIndex: number) => void;
  handleToggleMultipleOption: (questionId: string, optionIndex: number) => void;
  handleResetQuizSelection: () => void;
  handleQuizSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function useModuleQuiz({
  module,
  resolvedModuleId,
  previewMode,
  onInvalidateQueries,
}: UseModuleQuizParams): ModuleQuizController {
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number[]>
  >({});
  const [lastQuizResult, setLastQuizResult] =
    useState<QuizSubmitResponse | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);

  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [shuffledOptionsMap, setShuffledOptionsMap] = useState<
    Record<string, ShuffledQuizOption[]>
  >({});
  const lastShuffledSignatureRef = useRef<string>("");

  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const cooldownDeadlineRef = useRef<number | null>(null);
  const prevCooldownActiveRef = useRef<boolean>(false);

  const startQuizCooldown = useCallback((seconds: number): void => {
    const normalized = Math.max(0, Math.ceil(seconds));
    if (normalized <= 0) {
      cooldownDeadlineRef.current = null;
      setCooldownSeconds(0);
      return;
    }
    cooldownDeadlineRef.current = Date.now() + normalized * 1000;
    setCooldownSeconds(normalized);
  }, []);

  useEffect(() => {
    setSelectedAnswers({});
    setLastQuizResult(null);
    setQuizError(null);
    prevCooldownActiveRef.current = false;
    cooldownDeadlineRef.current = null;
    setCooldownSeconds(0);
    lastShuffledSignatureRef.current = "";
    setShuffledOptionsMap({});
  }, [resolvedModuleId]);

  useEffect(() => {
    if (!module) {
      return;
    }
    const signature = `${module.id}|${shuffleSeed}|${module.quiz_questions
      .map(
        (question) =>
          `${question.id}:${question.question_type}:${question.options.join("\u001f")}`
      )
      .join("\u001e")}`;
    if (lastShuffledSignatureRef.current === signature) {
      return;
    }
    lastShuffledSignatureRef.current = signature;

    const nextShuffledMap: Record<string, ShuffledQuizOption[]> = {};
    const validQuestionIds = new Set<string>();
    for (const question of module.quiz_questions) {
      nextShuffledMap[question.id] = shuffleQuizOptions(question.options);
      validQuestionIds.add(question.id);
    }
    setShuffledOptionsMap(nextShuffledMap);
    setSelectedAnswers((prev) => {
      const prevKeys = Object.keys(prev);
      if (prevKeys.every((key) => validQuestionIds.has(key))) {
        return prev;
      }
      const next: Record<string, number[]> = {};
      for (const key of prevKeys) {
        if (validQuestionIds.has(key)) {
          const val = prev[key];
          if (val !== undefined) {
            next[key] = val;
          }
        }
      }
      return next;
    });
  }, [module, shuffleSeed]);

  useEffect(() => {
    if (!module) {
      return;
    }
    if (module.quiz_passed) {
      prevCooldownActiveRef.current = false;
      startQuizCooldown(0);
      return;
    }

    const serverRemaining = Math.max(
      0,
      Math.ceil(module.quiz_cooldown_remaining_seconds ?? 0)
    );
    if (serverRemaining > 0) {
      const currentDeadline = cooldownDeadlineRef.current;
      const currentRemaining =
        currentDeadline === null
          ? 0
          : Math.max(0, Math.ceil((currentDeadline - Date.now()) / 1000));
      if (
        currentRemaining <= 0 ||
        Math.abs(currentRemaining - serverRemaining) > 2
      ) {
        startQuizCooldown(serverRemaining);
      }
    }
  }, [module, startQuizCooldown]);

  const isQuizOnCooldown = cooldownSeconds > 0;

  useEffect(() => {
    if (!isQuizOnCooldown) {
      if (prevCooldownActiveRef.current) {
        setSelectedAnswers({});
        setQuizError(null);
        setShuffleSeed((prev) => prev + 1);
      }
      prevCooldownActiveRef.current = false;
      return;
    }

    prevCooldownActiveRef.current = true;
    const intervalId = window.setInterval(() => {
      const deadline = cooldownDeadlineRef.current;
      if (deadline === null) {
        setCooldownSeconds(0);
        return;
      }
      const nextRemaining = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000)
      );
      setCooldownSeconds(nextRemaining);
    }, 500);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isQuizOnCooldown]);

  const submitQuizMutation = useMutation<
    QuizSubmitResponse,
    unknown,
    QuizSubmitRequest
  >({
    mutationFn: (payload) => submitQuizAnswers(resolvedModuleId, payload),
    onSuccess: async (result) => {
      setLastQuizResult(result);
      setQuizError(null);
      if (result.passed) {
        prevCooldownActiveRef.current = false;
        startQuizCooldown(0);
      } else if (result.retry_after_seconds > 0) {
        startQuizCooldown(result.retry_after_seconds);
      } else {
        setSelectedAnswers({});
        setShuffleSeed((prev) => prev + 1);
      }
      await onInvalidateQueries();
    },
    onError: (err) => {
      const retryAfter = extractRetryAfterSeconds(err);
      if (retryAfter !== null) {
        startQuizCooldown(retryAfter);
      }
      setQuizError(
        extractApiErrorMessage(
          err,
          "Не вдалося надіслати відповіді тесту-допуску. Перевірте з'єднання."
        )
      );
    },
  });

  const totalQuestions = module?.quiz_questions.length ?? 0;
  const totalBankQuestions =
    module?.total_quiz_questions_count ?? totalQuestions;
  const isRandomSampleActive =
    module?.quiz_sample_size !== null &&
    module?.quiz_sample_size !== undefined &&
    totalQuestions > 0 &&
    totalBankQuestions > totalQuestions;

  const hasMultipleChoiceQuestions = useMemo(() => {
    if (!module) {
      return false;
    }
    return module.quiz_questions.some((q) => q.question_type === "multiple");
  }, [module]);

  const answeredCount = useMemo(() => {
    if (!module) {
      return 0;
    }
    return module.quiz_questions.filter(
      (q) => (selectedAnswers[q.id]?.length ?? 0) > 0
    ).length;
  }, [module, selectedAnswers]);

  const allQuestionsAnswered =
    totalQuestions > 0 && answeredCount === totalQuestions;

  const handleSelectSingleOption = (
    questionId: string,
    optionIndex: number
  ): void => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: [optionIndex],
    }));
    if (quizError !== null) {
      setQuizError(null);
    }
  };

  const handleToggleMultipleOption = (
    questionId: string,
    optionIndex: number
  ): void => {
    setSelectedAnswers((prev) => {
      const current = prev[questionId] ?? [];
      const exists = current.includes(optionIndex);
      const updated = exists
        ? current.filter((idx) => idx !== optionIndex)
        : [...current, optionIndex].sort((a, b) => a - b);
      if (updated.length === 0) {
        const next = { ...prev };
        delete next[questionId];
        return next;
      }
      return {
        ...prev,
        [questionId]: updated,
      };
    });
    if (quizError !== null) {
      setQuizError(null);
    }
  };

  const handleResetQuizSelection = (): void => {
    setSelectedAnswers({});
    setLastQuizResult(null);
    setQuizError(null);
    setShuffleSeed((prev) => prev + 1);
  };

  const handleQuizSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!module || previewMode) {
      return;
    }

    if (isQuizOnCooldown) {
      setQuizError(
        `Повторна спроба буде доступна через ${formatCountdownMmSs(cooldownSeconds)}. Перечитайте конспект лекції.`
      );
      return;
    }

    if (!allQuestionsAnswered) {
      setQuizError(
        `Будь ласка, дайте відповідь на всі питання тесту (${answeredCount} з ${totalQuestions}).`
      );
      return;
    }

    const answers: QuizAnswerItem[] = module.quiz_questions.map((question) => {
      const selectedIndices = [...(selectedAnswers[question.id] ?? [])].sort(
        (a, b) => a - b
      );
      return {
        question_id: question.id,
        selected_option_indices: selectedIndices,
        selected_option_index: selectedIndices[0] ?? 0,
      };
    });

    submitQuizMutation.mutate({ answers });
  };

  return {
    selectedAnswers,
    shuffledOptionsMap,
    lastQuizResult,
    quizError,
    cooldownSeconds,
    isQuizOnCooldown,
    isSubmittingQuiz: submitQuizMutation.isPending,
    totalQuestions,
    totalBankQuestions,
    isRandomSampleActive,
    hasMultipleChoiceQuestions,
    answeredCount,
    allQuestionsAnswered,
    handleSelectSingleOption,
    handleToggleMultipleOption,
    handleResetQuizSelection,
    handleQuizSubmit,
  };
}
