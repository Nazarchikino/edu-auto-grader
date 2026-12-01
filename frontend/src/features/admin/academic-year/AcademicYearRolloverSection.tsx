import type { FormEvent, ReactElement } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileArchive,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { ACADEMIC_YEAR_CONFIRM_PHRASE } from "./academicYearUtils";

export interface AcademicYearRolloverSectionProps {
  graduatingGroupsCount: number;
  hasAnyActiveGroups: boolean;
  isExportingZip: boolean;
  hasExportedZip: boolean;
  cleanupGraduatingFiles: boolean;
  confirmPhraseInput: string;
  isPhraseExact: boolean;
  isSubmittingRollover: boolean;
  onDownloadArchive: () => void;
  onCleanupFilesChange: (checked: boolean) => void;
  onConfirmPhraseChange: (value: string) => void;
  onSubmitRollover: (event: FormEvent<HTMLFormElement>) => void;
}

export function AcademicYearRolloverSection({
  graduatingGroupsCount,
  hasAnyActiveGroups,
  isExportingZip,
  hasExportedZip,
  cleanupGraduatingFiles,
  confirmPhraseInput,
  isPhraseExact,
  isSubmittingRollover,
  onDownloadArchive,
  onCleanupFilesChange,
  onConfirmPhraseChange,
  onSubmitRollover,
}: AcademicYearRolloverSectionProps): ReactElement {
  return (
    <>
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
            data-testid="academic-year-export-zip-button"
            disabled={isExportingZip || graduatingGroupsCount === 0}
            onClick={onDownloadArchive}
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
      <section
        data-testid="academic-year-rollover-section"
        className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs sm:p-6"
      >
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
                очищенні видаляються лише фізичні файли{" "}
                <code>.docx/.xlsx/.accdb</code> та <code>raw_code</code>{" "}
                випускників 4-го курсу.
              </p>
            </div>

            <form onSubmit={onSubmitRollover} className="space-y-4">
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-800">
                <input
                  type="checkbox"
                  checked={cleanupGraduatingFiles}
                  onChange={(event) =>
                    onCleanupFilesChange(event.target.checked)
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
                    {ACADEMIC_YEAR_CONFIRM_PHRASE}
                  </code>
                </label>
                <input
                  id="rollover-confirm-phrase"
                  data-testid="academic-year-confirm-input"
                  type="text"
                  value={confirmPhraseInput}
                  onChange={(event) =>
                    onConfirmPhraseChange(event.target.value)
                  }
                  placeholder={ACADEMIC_YEAR_CONFIRM_PHRASE}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  data-testid="academic-year-rollover-submit-button"
                  disabled={
                    !isPhraseExact ||
                    !hasAnyActiveGroups ||
                    isSubmittingRollover
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {isSubmittingRollover ? (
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
    </>
  );
}
