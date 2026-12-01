import { useState, type FormEvent, type ReactElement } from "react";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  Download,
  FileArchive,
  GraduationCap,
  Loader2,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import apiClient from "../../api/client";
import { extractApiErrorMessage } from "../../context/AuthContext";
import type {
  AcademicYearPreviewRead,
  AcademicYearRolloverRequest,
  AcademicYearRolloverResult,
} from "../../types/api";

const CONFIRM_PHRASE = "ЗАВЕРШИТИ НАВЧАЛЬНИЙ РІК";

function parseZipFilename(headerValue: unknown): string {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fallback = `academic_year_graduating_journals_${dateStamp}.zip`;
  if (typeof headerValue !== "string" || headerValue.trim().length === 0) {
    return fallback;
  }
  const match = /filename\s*=\s*(?:"([^"]+)"|([^;\r\n]+))/i.exec(headerValue);
  const raw = match?.[1] ?? match?.[2];
  if (raw !== undefined && raw.trim().length > 0) {
    return raw.trim();
  }
  return fallback;
}

function hasStringDetail(value: unknown): value is { detail: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "detail" in value &&
    typeof (value as Record<string, unknown>).detail === "string"
  );
}

async function extractBlobError(
  error: unknown,
  fallback: string
): Promise<string> {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (data instanceof Blob) {
      try {
        const text = await data.text();
        const parsed: unknown = JSON.parse(text);
        if (hasStringDetail(parsed) && parsed.detail.trim().length > 0) {
          return parsed.detail.trim();
        }
      } catch {
        // Резервне повідомлення
      }
    }
  }
  return extractApiErrorMessage(error, fallback);
}

async function fetchAcademicYearPreview(): Promise<AcademicYearPreviewRead> {
  const response = await apiClient.get<AcademicYearPreviewRead>(
    "/admin/academic-year/preview"
  );
  return response.data;
}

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
      const message = await extractBlobError(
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
    if (confirmPhraseInput.trim() !== CONFIRM_PHRASE) {
      setFeedbackBanner({
        type: "error",
        text: `Введіть точну фразу підтвердження: «${CONFIRM_PHRASE}».`,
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

  const isPhraseExact = confirmPhraseInput.trim() === CONFIRM_PHRASE;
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

      {/* Підсумковий звіт після успішного rollover */}
      {rolloverResult !== null && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div className="space-y-3">
              <div>
                <h2 className="text-base font-bold text-emerald-950">
                  Перехід навчального року успішно виконано
                </h2>
                <p className="mt-0.5 text-xs text-emerald-800">
                  Подію зафіксовано в журналі аудиту (
                  <code>academic_year.rollover</code>). Оцінки, звіти
                  автоперевірки та історія антиплагіату збережені в базі даних.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    Архівовано випускних груп
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {rolloverResult.archived_groups_count}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    Переведено груп (+1 курс)
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {rolloverResult.promoted_groups_count}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    Видалено файлів із диска
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {rolloverResult.cleaned_files_count}
                  </p>
                </div>
              </div>

              {rolloverResult.archived_group_names.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-semibold text-emerald-900">
                    Архівовані групи:
                  </span>
                  {rolloverResult.archived_group_names.map((name) => (
                    <span
                      key={name}
                      className="rounded-md border border-emerald-300 bg-white px-2 py-0.5 font-semibold text-emerald-800"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              )}

              {rolloverResult.promoted_group_names.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-semibold text-emerald-900">
                    Переведені групи:
                  </span>
                  {rolloverResult.promoted_group_names.map((name) => (
                    <span
                      key={name}
                      className="rounded-md border border-blue-200 bg-white px-2 py-0.5 font-semibold text-blue-800"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* КРОК 1: Огляд груп */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            1
          </span>
          <h2 className="text-base font-bold text-slate-900">
            Огляд плану архівації та переведення академічних груп
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Таблиця випускних груп 4-го курсу */}
          <div className="overflow-hidden rounded-xl border border-amber-200">
            <div className="border-b border-amber-200 bg-amber-50/70 px-4 py-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Випускні групи 4-го курсу → Архів (
                {preview.graduating_groups.length})
              </h3>
            </div>
            {preview.graduating_groups.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-slate-500">
                Активних груп 4-го курсу наразі немає.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                    <tr>
                      <th className="px-3.5 py-2.5">Група</th>
                      <th className="px-3.5 py-2.5 text-center">Студентів</th>
                      <th className="px-3.5 py-2.5 text-center">Здач</th>
                      <th className="px-3.5 py-2.5 text-center">Файлів</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {preview.graduating_groups.map((grp) => (
                      <tr key={grp.id}>
                        <td className="px-3.5 py-2.5">
                          <p className="font-bold text-slate-900">{grp.name}</p>
                          <p className="max-w-[200px] truncate text-[11px] text-slate-500">
                            {grp.specialty}
                          </p>
                        </td>
                        <td className="px-3.5 py-2.5 text-center font-semibold text-slate-700">
                          {grp.student_count}
                        </td>
                        <td className="px-3.5 py-2.5 text-center text-slate-600">
                          {grp.submissions_count}
                        </td>
                        <td className="px-3.5 py-2.5 text-center font-semibold text-amber-800">
                          {grp.files_count}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Таблиця груп 1–3 курсів */}
          <div className="overflow-hidden rounded-xl border border-blue-200">
            <div className="border-b border-blue-200 bg-blue-50/70 px-4 py-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
                Активні групи 1–3 курсів → Переведення (
                {preview.promoting_groups.length})
              </h3>
            </div>
            {preview.promoting_groups.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-slate-500">
                Активних груп 1–3 курсів наразі немає.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                    <tr>
                      <th className="px-3.5 py-2.5">Група</th>
                      <th className="px-3.5 py-2.5 text-center">Перехід</th>
                      <th className="px-3.5 py-2.5 text-center">Студентів</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {preview.promoting_groups.map((grp) => (
                      <tr key={grp.id}>
                        <td className="px-3.5 py-2.5">
                          <p className="font-bold text-slate-900">{grp.name}</p>
                          <p className="max-w-[200px] truncate text-[11px] text-slate-500">
                            {grp.specialty}
                          </p>
                        </td>
                        <td className="px-3.5 py-2.5 text-center">
                          <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-bold text-blue-700">
                            {grp.current_course_year}
                            <ArrowRight className="h-3 w-3" />
                            {grp.next_course_year} курс
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 text-center font-semibold text-slate-700">
                          {grp.student_count}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* КРОК 2: Експорт ZIP-архіву відомостей випускників */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              2
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Експорт архіву відомостей випускників
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Перед перенесенням 4-го курсу в архів рекомендується завантажити
                єдиний ZIP-архів зі зведеними відомостями успішності усіх
                випускних груп у форматах <code>.xlsx</code> та{" "}
                <code>.pdf</code>.
              </p>
              {hasExportedZip && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  ZIP-архів відомостей випускників завантажено.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={
              isExportingZip || preview.graduating_groups.length === 0
            }
            onClick={() => void handleDownloadArchive()}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isExportingZip ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileArchive className="h-4 w-4" />
            )}
            <span>
              Завантажити ZIP-архів відомостей випускників (.xlsx + .pdf)
            </span>
            {!isExportingZip && <Download className="h-3.5 w-3.5" />}
          </button>
        </div>
      </section>

      {/* КРОК 3: Підтвердження та виконання */}
      <section className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
            3
          </span>
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Підтвердження завершення навчального року
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Дія виконується атомарно в одній транзакції БД: усі активні
                групи 4-го курсу отримають статус <strong>«Архів»</strong>, а
                групи 1–3 курсів будуть автоматично переведені на наступний курс
                (1→2, 2→3, 3→4).
              </p>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Оцінки, звіти автоперевірки, коментарі викладачів та SHA-256
                хеші антиплагіату <strong>ніколи не видаляються</strong> — при
                очищенні видаляються лише фізичні файли <code>.docx/.xlsx/.accdb</code> та{" "}
                <code>raw_code</code> випускників 4-го курсу.
              </p>
            </div>

            <form onSubmit={handleSubmitRollover} className="space-y-4">
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-800">
                <input
                  type="checkbox"
                  checked={cleanupGraduatingFiles}
                  onChange={(event) =>
                    setCleanupGraduatingFiles(event.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 rounded accent-rose-600"
                />
                <span>
                  <strong>
                    Очистити фізичні файли та HTML-код випускників 4-го курсу
                  </strong>{" "}
                  для звільнення дискового простору (рекомендовано після
                  збереження ZIP-архіву).
                </span>
              </label>

              <div className="max-w-md">
                <label
                  htmlFor="rollover-confirm-phrase"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Для підтвердження введіть точно:{" "}
                  <code className="rounded bg-rose-50 px-1.5 py-0.5 font-bold text-rose-700">
                    {CONFIRM_PHRASE}
                  </code>
                </label>
                <input
                  id="rollover-confirm-phrase"
                  type="text"
                  value={confirmPhraseInput}
                  onChange={(event) =>
                    setConfirmPhraseInput(event.target.value)
                  }
                  placeholder={CONFIRM_PHRASE}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={
                    !isPhraseExact ||
                    !hasAnyActiveGroups ||
                    rolloverMutation.isPending
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {rolloverMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldAlert className="h-4 w-4" />
                  )}
                  <span>Завершити навчальний рік</span>
                </button>

                {!hasAnyActiveGroups && (
                  <span className="text-xs text-slate-500">
                    Немає активних груп для архівації або переведення.
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminAcademicYearPage;
