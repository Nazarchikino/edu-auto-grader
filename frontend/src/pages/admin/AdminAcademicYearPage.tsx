import { useState, type FormEvent, type ReactElement } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Archive,
  CalendarRange,
  CheckCircle2,
  GraduationCap,
  Loader2,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import apiClient from "../../api/client";
import { extractApiErrorMessage } from "../../context/AuthContext";
import { AcademicYearPreviewSection } from "../../features/admin/academic-year/AcademicYearPreviewSection";
import { AcademicYearResultCard } from "../../features/admin/academic-year/AcademicYearResultCard";
import { AcademicYearRolloverSection } from "../../features/admin/academic-year/AcademicYearRolloverSection";
import {
  ACADEMIC_YEAR_CONFIRM_PHRASE,
  extractAcademicYearBlobError,
  fetchAcademicYearPreview,
  parseZipFilename,
} from "../../features/admin/academic-year/academicYearUtils";
import type {
  AcademicYearPreviewRead,
  AcademicYearRolloverRequest,
  AcademicYearRolloverResult,
} from "../../types/api";

export function AdminAcademicYearPage(): ReactElement {
  const queryClient = useQueryClient();

  const [cleanupGraduatingFiles, setCleanupGraduatingFiles] =
    useState<boolean>(true);
  const [confirmPhraseInput, setConfirmPhraseInput] = useState<string>("");
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);
  const [hasExportedZip, setHasExportedZip] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [rolloverResult, setRolloverResult] =
    useState<AcademicYearRolloverResult | null>(null);

  const {
    data: preview,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useQuery<AcademicYearPreviewRead>({
    queryKey: ["academic-year-preview"],
    queryFn: fetchAcademicYearPreview,
  });

  const rolloverMutation = useMutation<
    AcademicYearRolloverResult,
    unknown,
    AcademicYearRolloverRequest
  >({
    mutationFn: async (payload) => {
      const response = await apiClient.post<AcademicYearRolloverResult>(
        "/admin/academic-year/rollover",
        payload
      );
      return response.data;
    },
    onSuccess: (result) => {
      setRolloverResult(result);
      setConfirmPhraseInput("");
      setFeedbackBanner({
        type: "success",
        text: `Навчальний рік успішно завершено: архівовано ${result.archived_groups_count} випускних груп, переведено ${result.promoted_groups_count} груп на курс вище.`,
      });
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ["academic-year-preview"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-groups"] }),
        queryClient.invalidateQueries({ queryKey: ["academic-groups"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] }),
      ]);
    },
    onError: (err) => {
      setFeedbackBanner({
        type: "error",
        text: extractApiErrorMessage(
          err,
          "Не вдалося виконати перехід навчального року."
        ),
      });
    },
  });

  const handleDownloadArchive = async (): Promise<void> => {
    setIsExportingZip(true);
    setFeedbackBanner(null);
    try {
      const response = await apiClient.post<Blob>(
        "/admin/academic-year/export-archive",
        {},
        { responseType: "blob", timeout: 120000 }
      );
      const filename = parseZipFilename(response.headers["content-disposition"]);
      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);

      setHasExportedZip(true);
      setFeedbackBanner({
        type: "success",
        text: `ZIP-архів відомостей випускних груп (${filename}) успішно згенеровано та завантажено.`,
      });
    } catch (err: unknown) {
      const message = await extractAcademicYearBlobError(
        err,
        "Не вдалося сформувати ZIP-архів відомостей випускників."
      );
      setFeedbackBanner({
        type: "error",
        text: message,
      });
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleSubmitRollover = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (confirmPhraseInput.trim() !== ACADEMIC_YEAR_CONFIRM_PHRASE) {
      setFeedbackBanner({
        type: "error",
        text: `Введіть точну фразу підтвердження: «${ACADEMIC_YEAR_CONFIRM_PHRASE}».`,
      });
      return;
    }
    setFeedbackBanner(null);
    rolloverMutation.mutate({
      confirm_phrase: confirmPhraseInput.trim(),
      cleanup_graduating_files: cleanupGraduatingFiles,
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Підготовка плану завершення навчального року...
        </p>
      </div>
    );
  }

  if (isError || preview === undefined) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h2 className="mt-3 text-base font-bold text-slate-900">
          Не вдалося завантажити дані навчального року
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {extractApiErrorMessage(
            error,
            "Сталася помилка при отриманні переліку груп."
          )}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4" />
          Повторити
        </button>
      </div>
    );
  }

  const isPhraseExact =
    confirmPhraseInput.trim() === ACADEMIC_YEAR_CONFIRM_PHRASE;
  const hasAnyActiveGroups =
    preview.graduating_groups.length > 0 || preview.promoting_groups.length > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Заголовок сторінки */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <CalendarRange className="h-3.5 w-3.5" />
              Щорічний регламентний перехід коледжу
            </div>
            <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
              Майстер завершення навчального року
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Виконайте 3 послідовні кроки: перевірте склад груп, завантажте
              резервний ZIP-архів відомостей випускників 4-го курсу та
              підтвердьте переведення груп на наступний курс.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Оновити
          </button>
        </div>

        {/* KPI зведення */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-800">
              <span>Випускний 4-й курс (в архів)</span>
              <GraduationCap className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {preview.graduating_groups.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Активних груп 4-го курсу до архівації
            </p>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-blue-800">
              <span>Переведення 1–3 курсів (+1)</span>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {preview.promoting_groups.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Груп для переведення (1→2, 2→3, 3→4)
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Вже в архіві</span>
              <Archive className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {preview.archived_groups_count}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Раніше архівованих випускних груп
            </p>
          </div>
        </div>

        {feedbackBanner !== null && (
          <div
            role="status"
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-semibold ${
              feedbackBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedbackBanner.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span>{feedbackBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="underline"
            >
              Закрити
            </button>
          </div>
        )}
      </section>

      {rolloverResult !== null && (
        <AcademicYearResultCard rolloverResult={rolloverResult} />
      )}

      <AcademicYearPreviewSection preview={preview} />

      <AcademicYearRolloverSection
        graduatingGroupsCount={preview.graduating_groups.length}
        hasAnyActiveGroups={hasAnyActiveGroups}
        isExportingZip={isExportingZip}
        hasExportedZip={hasExportedZip}
        cleanupGraduatingFiles={cleanupGraduatingFiles}
        confirmPhraseInput={confirmPhraseInput}
        isPhraseExact={isPhraseExact}
        isSubmittingRollover={rolloverMutation.isPending}
        onDownloadArchive={() => void handleDownloadArchive()}
        onCleanupFilesChange={setCleanupGraduatingFiles}
        onConfirmPhraseChange={setConfirmPhraseInput}
        onSubmitRollover={handleSubmitRollover}
      />
    </div>
  );
}

export default AdminAcademicYearPage;
