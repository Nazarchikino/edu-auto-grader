import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactElement,
} from "react";
import { useMutation } from "@tanstack/react-query";
import { Eye, FileEdit, ImagePlus, Loader2, Save } from "lucide-react";
import apiClient from "../../../api/client";
import { MarkdownRenderer } from "../../../components/common/MarkdownRenderer";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type { CourseMediaUploadRead } from "../../../types/course";
import {
  ALLOWED_MEDIA_IMAGE_EXTENSIONS,
  MAX_MEDIA_UPLOAD_BYTES,
  type FeedbackBanner,
} from "./courseEditorUtils";

export interface ModuleLectureEditorProps {
  courseId: string;
  moduleOrderIndex: number;
  moduleTitle: string;
  moduleQuizSampleSize: string;
  moduleLectureContent: string;
  totalQuizQuestionsCount: number;
  isSavingModule: boolean;
  onOrderIndexChange: (value: number) => void;
  onTitleChange: (value: string) => void;
  onQuizSampleSizeChange: (value: string) => void;
  onLectureContentChange: (updater: string | ((prev: string) => string)) => void;
  onSaveModuleLecture: (event: FormEvent<HTMLFormElement>) => void;
  onFeedback: (banner: FeedbackBanner) => void;
}

export function ModuleLectureEditor({
  courseId,
  moduleOrderIndex,
  moduleTitle,
  moduleQuizSampleSize,
  moduleLectureContent,
  totalQuizQuestionsCount,
  isSavingModule,
  onOrderIndexChange,
  onTitleChange,
  onQuizSampleSizeChange,
  onLectureContentChange,
  onSaveModuleLecture,
  onFeedback,
}: ModuleLectureEditorProps): ReactElement {
  const [showLecturePreview, setShowLecturePreview] = useState<boolean>(true);
  const lectureTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mediaFileInputRef = useRef<HTMLInputElement | null>(null);

  const insertTextAtLectureCursor = (snippet: string): void => {
    const textarea = lectureTextareaRef.current;
    if (textarea === null) {
      onLectureContentChange((prev) =>
        prev.endsWith("\n") || prev.length === 0
          ? `${prev}${snippet}`
          : `${prev}\n\n${snippet}`
      );
      return;
    }

    const start = textarea.selectionStart ?? moduleLectureContent.length;
    const end = textarea.selectionEnd ?? start;
    const before = moduleLectureContent.slice(0, start);
    const after = moduleLectureContent.slice(end);
    const leadingPrefix =
      before.length === 0 || before.endsWith("\n\n")
        ? ""
        : before.endsWith("\n")
          ? "\n"
          : "\n\n";
    const trailingSuffix =
      after.length === 0 || after.startsWith("\n\n")
        ? ""
        : after.startsWith("\n")
          ? "\n"
          : "\n\n";

    const nextValue = `${before}${leadingPrefix}${snippet}${trailingSuffix}${after}`;
    const nextCaretPos =
      before.length + leadingPrefix.length + snippet.length;
    onLectureContentChange(nextValue);

    window.requestAnimationFrame(() => {
      if (lectureTextareaRef.current !== null) {
        lectureTextareaRef.current.focus();
        lectureTextareaRef.current.setSelectionRange(
          nextCaretPos,
          nextCaretPos
        );
      }
    });
  };

  const uploadCourseMediaMutation = useMutation<
    CourseMediaUploadRead,
    unknown,
    { targetCourseId: string; file: File }
  >({
    mutationFn: async ({ targetCourseId, file }) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await apiClient.post<CourseMediaUploadRead>(
        `/courses/${targetCourseId}/media`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    },
    onSuccess: (uploaded) => {
      insertTextAtLectureCursor(uploaded.markdown);
      onFeedback({
        type: "success",
        text: `Ілюстрацію завантажено та вставлено у текст лекції (${uploaded.filename}).`,
      });
    },
    onError: (err) => {
      onFeedback({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося завантажити ілюстрацію до лекції."
        ),
      });
    },
  });

  const handleMediaFileSelected = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const pickedFile = event.target.files?.[0];
    event.target.value = "";
    if (!pickedFile) {
      return;
    }

    const lowerName = pickedFile.name.toLowerCase();
    const isAllowedExt = ALLOWED_MEDIA_IMAGE_EXTENSIONS.some((ext) =>
      lowerName.endsWith(ext)
    );
    if (!isAllowedExt) {
      onFeedback({
        type: "error",
        text: "Дозволено завантажувати лише растрові зображення: .png, .jpg, .jpeg, .webp, .gif.",
      });
      return;
    }

    if (pickedFile.size === 0) {
      onFeedback({
        type: "error",
        text: "Обраний файл зображення порожній.",
      });
      return;
    }

    if (pickedFile.size > MAX_MEDIA_UPLOAD_BYTES) {
      onFeedback({
        type: "error",
        text: "Розмір зображення перевищує максимально допустимі 5 МБ.",
      });
      return;
    }

    uploadCourseMediaMutation.mutate({
      targetCourseId: courseId,
      file: pickedFile,
    });
  };

  return (
    <form
      onSubmit={onSaveModuleLecture}
      data-testid="module-lecture-editor"
      className="space-y-5 p-5 sm:p-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Номер теми
          </label>
          <input
            type="number"
            min={1}
            value={moduleOrderIndex}
            onChange={(e) => onOrderIndexChange(Number(e.target.value) || 1)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-slate-700">
            Заголовок модуля (теми)
          </label>
          <input
            type="text"
            required
            value={moduleTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="module-quiz-sample-size-lecture"
            className="block text-xs font-semibold text-slate-700"
          >
            Кількість питань у тесті (випадкова вибірка)
          </label>
          <input
            id="module-quiz-sample-size-lecture"
            type="number"
            min={1}
            value={moduleQuizSampleSize}
            onChange={(e) => onQuizSampleSizeChange(e.target.value)}
            placeholder="Усі питання модуля"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Порожньо = видавати всі питання банку ({totalQuizQuestionsCount})
          </p>
        </div>
      </div>

      {/* Панель форматування Markdown та перемикач прев'ю */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-700">
              Текст лекції (Markdown):
            </span>
            <button
              type="button"
              onClick={() =>
                insertTextAtLectureCursor("## Новий розділ лекції\n")
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              + Заголовок H2
            </button>
            <button
              type="button"
              onClick={() =>
                insertTextAtLectureCursor("- Перший пункт\n- Другий пункт")
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              + Список
            </button>
            <button
              type="button"
              onClick={() =>
                insertTextAtLectureCursor(
                  "**Важливе визначення** — пояснення терміна."
                )
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
            >
              + Визначення
            </button>
            <input
              ref={mediaFileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
              onChange={handleMediaFileSelected}
              className="sr-only"
            />
            <button
              type="button"
              disabled={uploadCourseMediaMutation.isPending}
              onClick={() => mediaFileInputRef.current?.click()}
              title="Завантажити ілюстрацію (PNG, JPG, WebP, GIF до 5 МБ)"
              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60"
            >
              {uploadCourseMediaMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span>
                {uploadCourseMediaMutation.isPending
                  ? "Завантаження..."
                  : "Вставити зображення"}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowLecturePreview((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {showLecturePreview ? (
              <>
                <FileEdit className="h-3.5 w-3.5 text-blue-600" />
                <span>Лише редактор</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-blue-600" />
                <span>Показати прев&apos;ю</span>
              </>
            )}
          </button>
        </div>

        <div
          className={`grid grid-cols-1 gap-4 ${
            showLecturePreview ? "lg:grid-cols-2" : ""
          }`}
        >
          <textarea
            ref={lectureTextareaRef}
            rows={16}
            value={moduleLectureContent}
            onChange={(e) => onLectureContentChange(e.target.value)}
            placeholder="# Заголовок лекції..."
            className="w-full rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:border-blue-500 focus:outline-none"
          />

          {showLecturePreview && (
            <div className="max-h-[460px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2.5 flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Живе прев&apos;ю для студента (1-в-1)
                </span>
                <Eye className="h-3.5 w-3.5 text-slate-400" />
              </div>
              <MarkdownRenderer
                content={moduleLectureContent}
                compact
                emptyFallback="Текст лекції порожній. Введіть Markdown-розмітку ліворуч."
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          data-testid="module-lecture-save-button"
          disabled={isSavingModule}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>
            {isSavingModule ? "Збереження..." : "Зберегти лекцію та тему"}
          </span>
        </button>
      </div>
    </form>
  );
}
