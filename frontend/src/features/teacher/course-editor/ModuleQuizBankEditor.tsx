import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  ListChecks,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  QuizQuestionCreate,
  QuizQuestionTeacherRead,
  QuizQuestionType,
  QuizQuestionUpdate,
} from "../../../types/course";
import type { FeedbackBanner } from "./courseEditorUtils";

export interface ModuleQuizBankEditorProps {
  moduleId: string;
  quizQuestions: readonly QuizQuestionTeacherRead[] | undefined;
  isLoadingQuizQuestions: boolean;
  moduleQuizSampleSize: string;
  isSavingModule: boolean;
  onQuizSampleSizeChange: (value: string) => void;
  onSaveQuizSampleSize: (event: FormEvent<HTMLFormElement>) => void;
  onFeedback: (banner: FeedbackBanner) => void;
}

export function ModuleQuizBankEditor({
  moduleId,
  quizQuestions,
  isLoadingQuizQuestions,
  moduleQuizSampleSize,
  isSavingModule,
  onQuizSampleSizeChange,
  onSaveQuizSampleSize,
  onFeedback,
}: ModuleQuizBankEditorProps): ReactElement {
  const queryClient = useQueryClient();

  const [questionText, setQuestionText] = useState<string>("");
  const [questionType, setQuestionType] = useState<QuizQuestionType>("single");
  const [questionOptions, setQuestionOptions] = useState<string[]>([
    "",
    "",
    "",
    "",
  ]);
  const [correctOptionIndices, setCorrectOptionIndices] = useState<number[]>([
    0,
  ]);

  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(
    null
  );
  const [editQuestionText, setEditQuestionText] = useState<string>("");
  const [editQuestionType, setEditQuestionType] =
    useState<QuizQuestionType>("single");
  const [editQuestionOptions, setEditQuestionOptions] = useState<string[]>([]);
  const [editCorrectOptionIndices, setEditCorrectOptionIndices] = useState<
    number[]
  >([0]);

  useEffect(() => {
    setEditingQuestionId(null);
  }, [moduleId]);

  const createQuizQuestionMutation = useMutation<
    QuizQuestionTeacherRead,
    unknown,
    QuizQuestionCreate
  >({
    mutationFn: async (payload: QuizQuestionCreate) => {
      const response = await apiClient.post<QuizQuestionTeacherRead>(
        `/modules/${moduleId}/quiz/questions`,
        payload
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["module-quiz-teacher", moduleId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["module-detail", moduleId],
      });
      setQuestionText("");
      setQuestionType("single");
      setQuestionOptions(["", "", "", ""]);
      setCorrectOptionIndices([0]);
      onFeedback({
        type: "success",
        text: "Питання тесту-допуску додано до модуля.",
      });
    },
    onError: (err) => {
      onFeedback({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося додати тестове питання."
        ),
      });
    },
  });

  const deleteQuizQuestionMutation = useMutation<void, unknown, string>({
    mutationFn: async (questionId: string) => {
      await apiClient.delete(`/quiz/questions/${questionId}`);
    },
    onSuccess: (_data, deletedQuestionId) => {
      if (editingQuestionId === deletedQuestionId) {
        setEditingQuestionId(null);
      }
      void queryClient.invalidateQueries({
        queryKey: ["module-quiz-teacher", moduleId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["module-detail", moduleId],
      });
      onFeedback({
        type: "success",
        text: "Тестове питання видалено.",
      });
    },
    onError: (err) => {
      onFeedback({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося видалити тестове питання."
        ),
      });
    },
  });

  const updateQuizQuestionMutation = useMutation<
    QuizQuestionTeacherRead,
    unknown,
    { questionId: string; payload: QuizQuestionUpdate }
  >({
    mutationFn: async ({ questionId, payload }) => {
      const response = await apiClient.patch<QuizQuestionTeacherRead>(
        `/quiz/questions/${questionId}`,
        payload
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["module-quiz-teacher", moduleId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["module-detail", moduleId],
      });
      setEditingQuestionId(null);
      onFeedback({
        type: "success",
        text: "Зміни до тестового питання збережено.",
      });
    },
    onError: (err) => {
      onFeedback({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося оновити тестове питання."
        ),
      });
    },
  });

  const handleCreateQuestionTypeChange = (nextType: QuizQuestionType): void => {
    setQuestionType(nextType);
    if (nextType === "single") {
      setCorrectOptionIndices((prev) => [prev[0] ?? 0]);
    }
  };

  const handleToggleCreateCorrectOption = (optionIndex: number): void => {
    if (questionType === "single") {
      setCorrectOptionIndices([optionIndex]);
      return;
    }
    setCorrectOptionIndices((prev) => {
      const exists = prev.includes(optionIndex);
      return exists
        ? prev.filter((idx) => idx !== optionIndex)
        : [...prev, optionIndex].sort((a, b) => a - b);
    });
  };

  const handleAddCreateOption = (): void => {
    setQuestionOptions((prev) => [...prev, ""]);
  };

  const handleRemoveCreateOption = (optionIndex: number): void => {
    setQuestionOptions((prev) => {
      if (prev.length <= 2) {
        return prev;
      }
      const next = prev.filter((_, idx) => idx !== optionIndex);
      setCorrectOptionIndices((currentCorrect) => {
        const adjusted = currentCorrect
          .filter((idx) => idx !== optionIndex)
          .map((idx) => (idx > optionIndex ? idx - 1 : idx))
          .filter((idx) => idx >= 0 && idx < next.length);
        if (questionType === "single" && adjusted.length === 0) {
          return [0];
        }
        return adjusted;
      });
      return next;
    });
  };

  const handleAddQuizQuestion = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const cleanedOptions = questionOptions.map((opt) => opt.trim());
    if (questionText.trim().length < 5) {
      onFeedback({
        type: "error",
        text: "Введіть формулювання тестового питання (мінімум 5 символів).",
      });
      return;
    }
    if (
      cleanedOptions.length < 2 ||
      cleanedOptions.some((opt) => opt.length === 0)
    ) {
      onFeedback({
        type: "error",
        text: "Усі варіанти відповідей повинні бути заповнені (щонайменше 2 варіанти).",
      });
      return;
    }
    const normalizedCorrect = [...new Set(correctOptionIndices)]
      .filter((idx) => idx >= 0 && idx < cleanedOptions.length)
      .sort((a, b) => a - b);
    if (questionType === "single" && normalizedCorrect.length !== 1) {
      onFeedback({
        type: "error",
        text: "Оберіть одну правильну відповідь зі списку варіантів.",
      });
      return;
    }
    if (questionType === "multiple" && normalizedCorrect.length < 2) {
      onFeedback({
        type: "error",
        text: "Для питання з кількома правильними відповідями позначте щонайменше 2 варіанти (або оберіть тип «Одна правильна відповідь»).",
      });
      return;
    }
    createQuizQuestionMutation.mutate({
      question_text: questionText.trim(),
      options: cleanedOptions,
      question_type: questionType,
      correct_option_indices: normalizedCorrect,
      correct_option_index: normalizedCorrect[0] ?? 0,
    });
  };

  const startEditingQuizQuestion = (question: QuizQuestionTeacherRead): void => {
    setEditingQuestionId(question.id);
    setEditQuestionText(question.question_text);
    setEditQuestionType(question.question_type);
    setEditQuestionOptions([...question.options]);
    const initialCorrect =
      question.correct_option_indices.length > 0
        ? [...question.correct_option_indices]
        : [question.correct_option_index];
    setEditCorrectOptionIndices(initialCorrect);
  };

  const handleEditQuestionTypeChange = (nextType: QuizQuestionType): void => {
    setEditQuestionType(nextType);
    if (nextType === "single") {
      setEditCorrectOptionIndices((prev) => [prev[0] ?? 0]);
    }
  };

  const handleToggleEditCorrectOption = (optionIndex: number): void => {
    if (editQuestionType === "single") {
      setEditCorrectOptionIndices([optionIndex]);
      return;
    }
    setEditCorrectOptionIndices((prev) => {
      const exists = prev.includes(optionIndex);
      return exists
        ? prev.filter((idx) => idx !== optionIndex)
        : [...prev, optionIndex].sort((a, b) => a - b);
    });
  };

  const handleAddEditOption = (): void => {
    setEditQuestionOptions((prev) => [...prev, ""]);
  };

  const handleRemoveEditOption = (optionIndex: number): void => {
    setEditQuestionOptions((prev) => {
      if (prev.length <= 2) {
        return prev;
      }
      const next = prev.filter((_, idx) => idx !== optionIndex);
      setEditCorrectOptionIndices((currentCorrect) => {
        const adjusted = currentCorrect
          .filter((idx) => idx !== optionIndex)
          .map((idx) => (idx > optionIndex ? idx - 1 : idx))
          .filter((idx) => idx >= 0 && idx < next.length);
        if (editQuestionType === "single" && adjusted.length === 0) {
          return [0];
        }
        return adjusted;
      });
      return next;
    });
  };

  const handleSaveEditedQuizQuestion = (
    event: FormEvent<HTMLFormElement>,
    questionId: string
  ): void => {
    event.preventDefault();
    const trimmedText = editQuestionText.trim();
    const cleanedOptions = editQuestionOptions.map((opt) => opt.trim());
    if (trimmedText.length < 3) {
      onFeedback({
        type: "error",
        text: "Введіть формулювання тестового питання (мінімум 3 символи).",
      });
      return;
    }
    if (
      cleanedOptions.length < 2 ||
      cleanedOptions.some((opt) => opt.length === 0)
    ) {
      onFeedback({
        type: "error",
        text: "Необхідно вказати щонайменше 2 непорожні варіанти відповіді.",
      });
      return;
    }
    const normalizedCorrect = [...new Set(editCorrectOptionIndices)]
      .filter((idx) => idx >= 0 && idx < cleanedOptions.length)
      .sort((a, b) => a - b);
    if (editQuestionType === "single" && normalizedCorrect.length !== 1) {
      onFeedback({
        type: "error",
        text: "Оберіть одну правильну відповідь зі списку варіантів.",
      });
      return;
    }
    if (editQuestionType === "multiple" && normalizedCorrect.length < 2) {
      onFeedback({
        type: "error",
        text: "Для питання з кількома правильними відповідями позначте щонайменше 2 варіанти (або оберіть тип «Одна правильна відповідь»).",
      });
      return;
    }

    updateQuizQuestionMutation.mutate({
      questionId,
      payload: {
        question_text: trimmedText,
        options: cleanedOptions,
        question_type: editQuestionType,
        correct_option_indices: normalizedCorrect,
        correct_option_index: normalizedCorrect[0] ?? 0,
      },
    });
  };

  return (
    <div
      data-testid="module-quiz-bank-editor"
      className="space-y-6 p-5 sm:p-6"
    >
      <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-blue-950">
        <p className="font-bold">
          Правило допуску до практичної роботи (FR-2):
        </p>
        <p className="mt-0.5 text-blue-800">
          Студент повинен надати щонайменше{" "}
          <span className="font-bold">70% правильних відповідей</span> на ці
          тестові питання, щоб система розблокувала індивідуальний варіант та
          форму здачі практичної роботи.
        </p>
      </div>

      {/* Налаштування випадкової вибірки K питань із банку модуля */}
      <form
        onSubmit={onSaveQuizSampleSize}
        className="flex flex-col justify-between gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:flex-row sm:items-end"
      >
        <div className="min-w-0 flex-1">
          <label
            htmlFor="module-quiz-sample-size-tab"
            className="block text-xs font-bold text-slate-900"
          >
            Кількість питань у тесті (випадкова вибірка)
          </label>
          <p className="mt-0.5 text-[11px] text-slate-600">
            У банку модуля зараз{" "}
            <span className="font-semibold text-slate-900">
              {quizQuestions?.length ?? 0}
            </span>{" "}
            питань. Залиште поле порожнім, щоб видавати всі питання модуля, або
            вкажіть K ≥ 1 для детермінованої вибірки на кожну спробу.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            id="module-quiz-sample-size-tab"
            type="number"
            min={1}
            value={moduleQuizSampleSize}
            onChange={(e) => onQuizSampleSizeChange(e.target.value)}
            placeholder="Усі питання"
            className="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            data-testid="module-quiz-sample-save-button"
            disabled={isSavingModule}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Зберегти вибірку</span>
          </button>
        </div>
      </form>

      {/* Список наявних питань */}
      {isLoadingQuizQuestions ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      ) : (quizQuestions ?? []).length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
          У цьому модулі ще немає тестових питань. Додайте перше питання за
          допомогою форми нижче.
        </div>
      ) : (
        <div className="space-y-3">
          {(quizQuestions ?? []).map((q, qIdx) => {
            const isEditingThisQuestion = editingQuestionId === q.id;
            const correctIndicesSet = new Set(
              q.correct_option_indices.length > 0
                ? q.correct_option_indices
                : [q.correct_option_index]
            );
            return (
              <article
                key={q.id}
                className={`rounded-xl border p-4 ${
                  isEditingThisQuestion
                    ? "border-blue-300 bg-blue-50/40"
                    : "border-slate-200 bg-slate-50/50"
                }`}
              >
                {isEditingThisQuestion ? (
                  <form
                    onSubmit={(event) =>
                      handleSaveEditedQuizQuestion(event, q.id)
                    }
                    className="space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-blue-800">
                        Редагування питання №{qIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingQuestionId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Скасувати</span>
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Тип питання
                      </label>
                      <div
                        className="mt-1 inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1"
                        role="group"
                        aria-label="Тип тестового питання"
                      >
                        <button
                          type="button"
                          onClick={() => handleEditQuestionTypeChange("single")}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            editQuestionType === "single"
                              ? "bg-blue-600 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          Одна правильна відповідь
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleEditQuestionTypeChange("multiple")
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            editQuestionType === "multiple"
                              ? "bg-indigo-600 text-white"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <ListChecks className="h-3.5 w-3.5" />
                          <span>Кілька правильних відповідей</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Текст питання
                      </label>
                      <input
                        type="text"
                        required
                        value={editQuestionText}
                        onChange={(e) => setEditQuestionText(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          {editQuestionType === "multiple"
                            ? "Варіанти відповідей (позначте щонайменше 2 правильні)"
                            : "Варіанти відповідей (позначте правильний)"}
                        </label>
                        <button
                          type="button"
                          onClick={handleAddEditOption}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Додати варіант</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {editQuestionOptions.map((optionValue, optIdx) => {
                          const isEditCorrect =
                            editCorrectOptionIndices.includes(optIdx);
                          return (
                            <div
                              key={optIdx}
                              className={`flex items-center gap-2 rounded-xl border p-2 ${
                                isEditCorrect
                                  ? "border-emerald-400 bg-emerald-50/70"
                                  : "border-slate-200 bg-white"
                              }`}
                            >
                              <input
                                type={
                                  editQuestionType === "multiple"
                                    ? "checkbox"
                                    : "radio"
                                }
                                name={
                                  editQuestionType === "multiple"
                                    ? `edit-correct-${q.id}-${optIdx}`
                                    : `edit-correct-${q.id}`
                                }
                                checked={isEditCorrect}
                                onChange={() =>
                                  handleToggleEditCorrectOption(optIdx)
                                }
                                className={`h-4 w-4 accent-emerald-600 ${
                                  editQuestionType === "multiple"
                                    ? "rounded"
                                    : ""
                                }`}
                                title="Позначити як правильну відповідь"
                              />
                              <input
                                type="text"
                                required
                                value={optionValue}
                                onChange={(e) => {
                                  const next = [...editQuestionOptions];
                                  next[optIdx] = e.target.value;
                                  setEditQuestionOptions(next);
                                }}
                                placeholder={`Варіант №${optIdx + 1}`}
                                className="w-full bg-transparent text-xs text-slate-900 focus:outline-none"
                              />
                              {editQuestionOptions.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveEditOption(optIdx)}
                                  title="Видалити варіант"
                                  className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingQuestionId(null)}
                        className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Скасувати
                      </button>
                      <button
                        type="submit"
                        disabled={updateQuizQuestionMutation.isPending}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>
                          {updateQuizQuestionMutation.isPending
                            ? "Збереження..."
                            : "Зберегти зміни"}
                        </span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">
                            <span className="mr-1.5 text-blue-600">
                              Питання №{qIdx + 1}.
                            </span>
                            {q.question_text}
                          </h4>
                          {q.question_type === "multiple" && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                              <ListChecks className="h-3 w-3" />
                              <span>Множинний вибір</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditingQuizQuestion(q)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          title="Редагувати питання"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Редагувати</span>
                        </button>
                        <button
                          type="button"
                          disabled={deleteQuizQuestionMutation.isPending}
                          onClick={() =>
                            deleteQuizQuestionMutation.mutate(q.id)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          title="Видалити питання"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Видалити</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = correctIndicesSet.has(optIdx);
                        return (
                          <div
                            key={optIdx}
                            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                              isCorrect
                                ? "border-emerald-300 bg-emerald-50 font-bold text-emerald-950"
                                : "border-slate-200 bg-white text-slate-700"
                            }`}
                          >
                            <span>
                              {optIdx + 1}. {opt}
                            </span>
                            {isCorrect && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                <CheckCircle2 className="h-3 w-3" />
                                Правильна
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Форма додавання нового питання */}
      <form
        onSubmit={handleAddQuizQuestion}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
      >
        <h3 className="text-sm font-bold text-slate-900">
          Додати нове питання до тесту-допуску
        </h3>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Тип питання
          </label>
          <div
            className="mt-1 inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1"
            role="group"
            aria-label="Тип нового тестового питання"
          >
            <button
              type="button"
              onClick={() => handleCreateQuestionTypeChange("single")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                questionType === "single"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Одна правильна відповідь
            </button>
            <button
              type="button"
              onClick={() => handleCreateQuestionTypeChange("multiple")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                questionType === "multiple"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" />
              <span>Кілька правильних відповідей</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Текст питання
          </label>
          <input
            type="text"
            required
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Напр.: Яка функція Excel обчислює суму діапазону комірок?"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-semibold text-slate-700">
              {questionType === "multiple"
                ? "Варіанти відповідей (позначте щонайменше 2 правильні варіанти)"
                : "Варіанти відповідей (позначте правильний варіант)"}
            </label>
            <button
              type="button"
              onClick={handleAddCreateOption}
              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50"
            >
              <Plus className="h-3 w-3" />
              <span>Додати варіант</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {questionOptions.map((optionValue, idx) => {
              const isCreateCorrect = correctOptionIndices.includes(idx);
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2 rounded-xl border p-2 ${
                    isCreateCorrect
                      ? "border-emerald-400 bg-emerald-50/60"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <input
                    type={questionType === "multiple" ? "checkbox" : "radio"}
                    name={
                      questionType === "multiple"
                        ? `create-correct-opt-${idx}`
                        : "correctOptionIndex"
                    }
                    checked={isCreateCorrect}
                    onChange={() => handleToggleCreateCorrectOption(idx)}
                    className={`h-4 w-4 accent-emerald-600 ${
                      questionType === "multiple" ? "rounded" : ""
                    }`}
                    title="Позначити як правильну відповідь"
                  />
                  <input
                    type="text"
                    required
                    value={optionValue}
                    onChange={(e) => {
                      const next = [...questionOptions];
                      next[idx] = e.target.value;
                      setQuestionOptions(next);
                    }}
                    placeholder={`Варіант відповіді №${idx + 1}`}
                    className="w-full bg-transparent text-xs text-slate-900 focus:outline-none"
                  />
                  {questionOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCreateOption(idx)}
                      title="Видалити варіант"
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            data-testid="module-quiz-add-question-button"
            disabled={createQuizQuestionMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>Додати питання в тест</span>
          </button>
        </div>
      </form>
    </div>
  );
}
