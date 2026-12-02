import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactElement,
} from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Download,
  FileText,
  Loader2,
  Paperclip,
  Plus,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  CourseRead,
  ModuleDetailRead,
  PracticalCreate,
  PracticalTeacherRead,
  PracticalVariant,
} from "../../../types/course";
import {
  PRACTICAL_FORMATS,
  type PracticalFormat,
} from "../../../types/grading";
import {
  ALLOWED_TEMPLATE_FILE_ACCEPT,
  FORMAT_LABELS,
  extractBlobApiErrorMessage,
  parseFilenameFromContentDisposition,
  type CourseDeleteTarget,
  type FeedbackBanner,
  type VariantDraft,
} from "./courseEditorUtils";

export interface ModulePracticalEditorProps {
  activeCourse: CourseRead;
  selectedModuleId: string;
  moduleDetail: ModuleDetailRead | undefined;
  moduleTitle: string;
  activePracticalId: string | null;
  practicalTeacher: PracticalTeacherRead | undefined;
  isLoadingPractical: boolean;
  isDeleting: boolean;
  practicalTitle: string;
  practicalFormat: PracticalFormat;
  practicalMaxScore: number;
  practicalInstructions: string;
  variantDrafts: readonly VariantDraft[];
  onPracticalTitleChange: (value: string) => void;
  onPracticalFormatChange: (value: PracticalFormat) => void;
  onPracticalMaxScoreChange: (value: number) => void;
  onPracticalInstructionsChange: (value: string) => void;
  onAddVariantDraft: () => void;
  onRemoveVariantDraft: (index: number) => void;
  onUpdateVariantDraft: (index: number, patch: Partial<VariantDraft>) => void;
  onOpenDeleteModal: (target: CourseDeleteTarget) => void;
  onFeedback: (banner: FeedbackBanner) => void;
}

export function ModulePracticalEditor({
  activeCourse,
  selectedModuleId,
  moduleDetail,
  moduleTitle,
  activePracticalId,
  practicalTeacher,
  isLoadingPractical,
  isDeleting,
  practicalTitle,
  practicalFormat,
  practicalMaxScore,
  practicalInstructions,
  variantDrafts,
  onPracticalTitleChange,
  onPracticalFormatChange,
  onPracticalMaxScoreChange,
  onPracticalInstructionsChange,
  onAddVariantDraft,
  onRemoveVariantDraft,
  onUpdateVariantDraft,
  onOpenDeleteModal,
  onFeedback,
}: ModulePracticalEditorProps): ReactElement {
  const queryClient = useQueryClient();
  const templateFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDownloadingTemplate, setIsDownloadingTemplate] =
    useState<boolean>(false);

  const uploadPracticalTemplateMutation = useMutation<
    PracticalTeacherRead,
    unknown,
    { practicalId: string; file: File }
  >({
    mutationFn: async ({ practicalId, file }) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await apiClient.post<PracticalTeacherRead>(
        `/practicals/${practicalId}/template`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<PracticalTeacherRead>(
        ["practical-teacher", updated.id],
        updated
      );
      void queryClient.invalidateQueries({
        queryKey: ["module-detail", selectedModuleId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["practical-student", updated.id],
      });
      onFeedback({
        type: "success",
        text: `Файл-заготовку «${updated.template_file_name ?? "шаблон"}» прикріплено до практичної роботи.`,
      });
    },
    onError: (err) => {
      onFeedback({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося завантажити файл-заготовку практичної роботи."
        ),
      });
    },
  });

  const deletePracticalTemplateMutation = useMutation<void, unknown, string>({
    mutationFn: async (practicalId: string) => {
      await apiClient.delete(`/practicals/${practicalId}/template`);
    },
    onSuccess: (_data, practicalId) => {
      queryClient.setQueryData<PracticalTeacherRead>(
        ["practical-teacher", practicalId],
        (previous) => {
          if (previous === undefined) {
            return previous;
          }
          return {
            ...previous,
            has_template_file: false,
            template_file_name: null,
          };
        }
      );
      void queryClient.invalidateQueries({
        queryKey: ["practical-teacher", practicalId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["module-detail", selectedModuleId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["practical-student", practicalId],
      });
      onFeedback({
        type: "success",
        text: "Файл-заготовку видалено з практичної роботи.",
      });
    },
    onError: (err) => {
      onFeedback({
        type: "error",
        text: extractApiErrorMessage(err, "Не вдалося видалити файл-заготовку."),
      });
    },
  });

  const upsertPracticalMutation = useMutation<
    PracticalTeacherRead,
    unknown,
    PracticalCreate
  >({
    mutationFn: async (payload: PracticalCreate) => {
      const response = await apiClient.post<PracticalTeacherRead>(
        `/modules/${selectedModuleId}/practical`,
        payload
      );
      return response.data;
    },
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      void queryClient.invalidateQueries({
        queryKey: ["module-detail", selectedModuleId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["practical-teacher", saved.id],
      });
      onFeedback({
        type: "success",
        text: `Практичну роботу «${saved.title}» та ${saved.variants.length} варіант(и) збережено.`,
      });
    },
    onError: (err) => {
      onFeedback({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося зберегти практичну роботу."
        ),
      });
    },
  });

  const handleTemplateFileSelected = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const pickedFile = event.target.files?.[0];
    event.target.value = "";
    if (!pickedFile || activePracticalId === null) {
      return;
    }
    if (pickedFile.size === 0) {
      onFeedback({
        type: "error",
        text: "Обраний файл-заготовка порожній.",
      });
      return;
    }
    uploadPracticalTemplateMutation.mutate({
      practicalId: activePracticalId,
      file: pickedFile,
    });
  };

  const handleDownloadPracticalTemplate = async (): Promise<void> => {
    if (activePracticalId === null) {
      return;
    }
    setIsDownloadingTemplate(true);
    try {
      const response = await apiClient.get<Blob>(
        `/practicals/${activePracticalId}/template`,
        {
          responseType: "blob",
        }
      );
      const fallbackFilename =
        practicalTeacher?.template_file_name ?? "template.bin";
      const filename = parseFilenameFromContentDisposition(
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
      const errorMessage = await extractBlobApiErrorMessage(
        err,
        "Не вдалося завантажити файл-заготовку."
      );
      onFeedback({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleSavePractical = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (practicalTitle.trim().length < 3) {
      onFeedback({
        type: "error",
        text: "Вкажіть назву практичної роботи.",
      });
      return;
    }
    if (practicalInstructions.trim().length < 5) {
      onFeedback({
        type: "error",
        text: "Заповніть методичні вказівки до практичної роботи.",
      });
      return;
    }

    const parsedVariants: PracticalVariant[] = [];
    for (let idx = 0; idx < variantDrafts.length; idx += 1) {
      const draft = variantDrafts[idx];
      if (draft === undefined) {
        continue;
      }
      let parsedParams: Record<string, unknown> = {};
      if (draft.parametersJson.trim().length > 0) {
        try {
          const rawParsed: unknown = JSON.parse(draft.parametersJson);
          if (
            typeof rawParsed === "object" &&
            rawParsed !== null &&
            !Array.isArray(rawParsed)
          ) {
            parsedParams = rawParsed as Record<string, unknown>;
          } else {
            onFeedback({
              type: "error",
              text: `Параметри варіанта №${idx + 1} мають бути JSON-об'єктом {}.`,
            });
            return;
          }
        } catch {
          onFeedback({
            type: "error",
            text: `Некоректний JSON у параметрах варіанта №${idx + 1}.`,
          });
          return;
        }
      }
      parsedVariants.push({
        variant_number: idx + 1,
        title: draft.title.trim() || `Варіант ${idx + 1}`,
        task_description: draft.task_description.trim(),
        parameters: parsedParams,
      });
    }

    upsertPracticalMutation.mutate({
      title: practicalTitle.trim(),
      instructions: practicalInstructions.trim(),
      format_type: practicalFormat,
      max_score: Math.max(1, practicalMaxScore),
      variants: parsedVariants,
      grading_rules: practicalTeacher?.grading_rules ?? [],
    });
  };

  return (
    <form
      onSubmit={handleSavePractical}
      data-testid="module-practical-editor"
      className="space-y-6 p-5 sm:p-6"
    >
      {isLoadingPractical ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Назва практичної роботи
              </label>
              <input
                type="text"
                required
                value={practicalTitle}
                onChange={(e) => onPracticalTitleChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Максимальний бал
              </label>
              <input
                type="number"
                step="0.5"
                min={1}
                max={100}
                value={practicalMaxScore}
                onChange={(e) =>
                  onPracticalMaxScoreChange(Number(e.target.value) || 12)
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                12-бальна шкала: до 10 б. автоперевірка + до 2 б. творче
                завдання
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Цільовий формат автоперевірки
              </label>
              <select
                value={practicalFormat}
                onChange={(e) =>
                  onPracticalFormatChange(e.target.value as PracticalFormat)
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                {PRACTICAL_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {FORMAT_LABELS[fmt]}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Загальні методичні вказівки
              </label>
              <textarea
                rows={3}
                required
                value={practicalInstructions}
                onChange={(e) => onPracticalInstructionsChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Файл-заготовка (шаблон) для студентів */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Paperclip className="h-4 w-4 text-blue-600" />
                  <span>Файл-заготовка (шаблон) для студентів</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Підтримуються формати{" "}
                  <span className="font-mono font-semibold text-slate-700">
                    .docx, .xlsx, .accdb, .zip, .txt, .csv
                  </span>
                  . Система автоматично блокує спроби здати незмінений шаблон.
                </p>
              </div>

              <input
                ref={templateFileInputRef}
                type="file"
                accept={ALLOWED_TEMPLATE_FILE_ACCEPT}
                onChange={handleTemplateFileSelected}
                className="sr-only"
              />

              {activePracticalId !== null &&
                !practicalTeacher?.has_template_file && (
                  <button
                    type="button"
                    disabled={uploadPracticalTemplateMutation.isPending}
                    onClick={() => templateFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60"
                  >
                    {uploadPracticalTemplateMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {uploadPracticalTemplateMutation.isPending
                        ? "Завантаження..."
                        : "Прикріпити файл-заготовку"}
                    </span>
                  </button>
                )}
            </div>

            {activePracticalId === null ? (
              <p className="text-xs italic text-slate-500">
                Спочатку збережіть практичну роботу, щоб прикріпити
                файл-заготовку для студентів.
              </p>
            ) : practicalTeacher?.has_template_file ? (
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-white p-3.5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {practicalTeacher.template_file_name ??
                        "Прикріплений файл-заготовка"}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Доступний студентам для завантаження у картці практичної
                      роботи
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isDownloadingTemplate}
                    onClick={() => void handleDownloadPracticalTemplate()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    {isDownloadingTemplate ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-blue-600" />
                    )}
                    <span>Завантажити</span>
                  </button>
                  <button
                    type="button"
                    disabled={uploadPracticalTemplateMutation.isPending}
                    onClick={() => templateFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Замінити</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletePracticalTemplateMutation.isPending}
                    onClick={() =>
                      deletePracticalTemplateMutation.mutate(activePracticalId)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Видалити шаблон</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Індивідуальні варіанти завдань */}
          <div className="space-y-3 border-t border-slate-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <span>
                    Індивідуальні варіанти завдання ({variantDrafts.length})
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Розподіляються автоматично за номером студента у списку групи:{" "}
                  <code>((list_number - 1) % total_variants)</code>
                </p>
              </div>

              <button
                type="button"
                onClick={onAddVariantDraft}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Додати варіант</span>
              </button>
            </div>

            <div className="space-y-3">
              {variantDrafts.map((variant, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                      Варіант №{idx + 1}
                    </span>
                    {variantDrafts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveVariantDraft(idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Видалити</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Заголовок варіанта
                      </label>
                      <input
                        type="text"
                        value={variant.title}
                        onChange={(e) =>
                          onUpdateVariantDraft(idx, { title: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Вхідні параметри (JSONB parameters)
                      </label>
                      <input
                        type="text"
                        value={variant.parametersJson}
                        onChange={(e) =>
                          onUpdateVariantDraft(idx, {
                            parametersJson: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Опис індивідуального завдання
                      </label>
                      <textarea
                        rows={2}
                        value={variant.task_description}
                        onChange={(e) =>
                          onUpdateVariantDraft(idx, {
                            task_description: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            {activePracticalId !== null ? (
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/teacher/rules?practicalId=${activePracticalId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-blue-600" />
                  <span>
                    Перейти до візуального редактора правил (
                    {practicalTeacher?.grading_rules.length ?? 0})
                  </span>
                </Link>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() =>
                    onOpenDeleteModal({
                      kind: "practical",
                      courseId: activeCourse.id,
                      moduleId: selectedModuleId,
                      practicalId: activePracticalId,
                      title:
                        practicalTeacher?.title ??
                        moduleDetail?.practical?.title ??
                        practicalTitle,
                      moduleTitle: moduleDetail?.title ?? moduleTitle,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Видалити практичну роботу</span>
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-500">
                Збережіть практичну роботу, щоб налаштувати критерії
                автоперевірки.
              </span>
            )}

            <button
              type="submit"
              data-testid="module-practical-save-button"
              disabled={upsertPracticalMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>
                {upsertPracticalMutation.isPending
                  ? "Збереження..."
                  : "Зберегти практичну роботу та варіанти"}
              </span>
            </button>
          </div>
        </>
      )}
    </form>
  );
}
