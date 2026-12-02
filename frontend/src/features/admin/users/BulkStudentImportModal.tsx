import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type ReactElement,
} from "react";
import { useMutation } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  AcademicGroupRead,
  StudentImportResponse,
} from "../../../types/api";
import {
  VARIANT_FORMULA_NOTE,
  downloadCredentialsReportTxt,
  formatFileSize,
  importStudentsFile,
  isSupportedImportFileName,
} from "./adminUsersUtils";

export interface BulkStudentImportModalProps {
  groups: readonly AcademicGroupRead[];
  studentsCountByGroup: Record<string, number>;
  initialGroupId: string;
  onClose: () => void;
  onImportSuccess: (report: StudentImportResponse) => Promise<void>;
}

export function BulkStudentImportModal({
  groups,
  studentsCountByGroup,
  initialGroupId,
  onClose,
  onImportSuccess,
}: BulkStudentImportModalProps): ReactElement {
  const [importGroupId, setImportGroupId] = useState<string>(initialGroupId);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importFormError, setImportFormError] = useState<string | null>(null);
  const [importResult, setImportResult] =
    useState<StudentImportResponse | null>(null);
  const [isImportDragOver, setIsImportDragOver] = useState<boolean>(false);
  const importFileInputRef = useRef<HTMLInputElement | null>(null);

  const importStudentsMutation = useMutation({
    mutationFn: async ({
      groupId,
      file,
    }: {
      groupId: string;
      file: File;
    }): Promise<StudentImportResponse> => importStudentsFile(groupId, file),
    onSuccess: async (report) => {
      setImportFormError(null);
      setImportResult(report);
      await onImportSuccess(report);
    },
    onError: (error: unknown) => {
      setImportFormError(
        extractApiErrorMessage(
          error,
          "Не вдалося виконати масовий імпорт студентів."
        )
      );
    },
  });

  const resetImportForAnotherFile = (): void => {
    setImportResult(null);
    setImportFile(null);
    setImportFormError(null);
    setIsImportDragOver(false);
    if (importFileInputRef.current !== null) {
      importFileInputRef.current.value = "";
    }
  };

  const handleSelectImportFile = (file: File | null): void => {
    setImportFormError(null);
    if (file === null) {
      setImportFile(null);
      return;
    }
    if (!isSupportedImportFileName(file.name)) {
      setImportFile(null);
      setImportFormError(
        "Підтримуються лише файли відомостей у форматах .docx або .txt."
      );
      return;
    }
    if (file.size === 0) {
      setImportFile(null);
      setImportFormError("Обраний файл порожній.");
      return;
    }
    setImportFile(file);
  };

  const handleImportFileInputChange = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const selected = event.target.files?.[0] ?? null;
    handleSelectImportFile(selected);
  };

  const handleImportDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsImportDragOver(true);
  };

  const handleImportDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsImportDragOver(false);
  };

  const handleImportDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsImportDragOver(false);
    const droppedFile = event.dataTransfer.files?.[0] ?? null;
    handleSelectImportFile(droppedFile);
  };

  const handleSubmitImportForm = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setImportFormError(null);

    if (importGroupId.trim().length === 0) {
      setImportFormError("Оберіть академічну групу для імпорту студентів.");
      return;
    }
    if (importFile === null) {
      setImportFormError("Оберіть файл відомості у форматі .docx або .txt.");
      return;
    }

    importStudentsMutation.mutate({
      groupId: importGroupId,
      file: importFile,
    });
  };

  return (
    <div
      data-testid="admin-bulk-import-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="import-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Імпорт студентів (.docx / .txt)
              </h3>
              <p className="text-xs text-slate-500">
                Масове завантаження відомості коледжу з алфавітним сортуванням
                та автоматичною прив&apos;язкою варіантів
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={importStudentsMutation.isPending}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
            aria-label="Закрити вікно імпорту"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          {importResult === null ? (
            <form onSubmit={handleSubmitImportForm} className="space-y-5">
              {importFormError !== null && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{importFormError}</span>
                </div>
              )}

              {groups.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                  У довіднику ще немає жодної академічної групи. Спочатку
                  створіть групу, щоб імпортувати до неї студентів.
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="import-students-group"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Цільова академічна група *
                  </label>
                  <select
                    id="import-students-group"
                    value={importGroupId}
                    onChange={(event) => setImportGroupId(event.target.value)}
                    required
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {groups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.code} — {group.course_year} курс (
                        {group.specialty}) • зараз{" "}
                        {studentsCountByGroup[group.id] ?? 0} студ.
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Завантаження файлу (.docx або .txt) */}
              <div>
                <label
                  htmlFor="import-students-file"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Файл відомості або списку студентів (.docx / .txt) *
                </label>
                <div
                  onDragOver={handleImportDragOver}
                  onDragLeave={handleImportDragLeave}
                  onDrop={handleImportDrop}
                  className={`mt-1.5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-7 text-center transition-colors ${
                    isImportDragOver
                      ? "border-emerald-500 bg-emerald-50/70"
                      : importFile !== null
                        ? "border-emerald-300 bg-emerald-50/30"
                        : "border-slate-300 bg-slate-50/60 hover:border-slate-400"
                  }`}
                >
                  <input
                    ref={importFileInputRef}
                    id="import-students-file"
                    type="file"
                    accept=".docx,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                    onChange={handleImportFileInputChange}
                    className="sr-only"
                  />

                  {importFile === null ? (
                    <>
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-emerald-600 shadow-sm">
                        <FileText className="h-5 w-5" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-slate-800">
                        Перетягніть файл сюди або оберіть з комп&apos;ютера
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Підтримуються таблиці Microsoft Word (.docx) та текстові
                        списки UTF-8 (.txt) до 10 МБ
                      </p>
                      <label
                        htmlFor="import-students-file"
                        className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-100"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Обрати файл (.docx / .txt)
                      </label>
                    </>
                  ) : (
                    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-left shadow-sm">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {importFile.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatFileSize(importFile.size)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setImportFile(null);
                          if (importFileInputRef.current !== null) {
                            importFileInputRef.current.value = "";
                          }
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Прибрати обраний файл"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Пам'ятка про підтримувані формати та сортування */}
              <div className="space-y-2 rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-xs leading-relaxed text-slate-700">
                <p className="font-semibold text-blue-900">
                  Підтримувані формати та правила нумерації:
                </p>
                <ul className="list-disc space-y-1 pl-4">
                  <li>
                    <strong>Відомість коледжу (.docx):</strong> таблиця з
                    колонками{" "}
                    <code className="rounded bg-white px-1 py-0.5 text-[11px]">
                      ПІБ | Логін | E-mail | Пароль | Дод. інформація
                    </code>
                    . Якщо заповнено лише <strong>Логін</strong>, пошта
                    формується як{" "}
                    <code className="rounded bg-white px-1 py-0.5 text-[11px]">
                      {"{login}@kpefk.com.ua"}
                    </code>
                    .
                  </li>
                  <li>
                    <strong>Текстовий список (.txt, UTF-8):</strong> один
                    студент на рядок у форматі{" "}
                    <code className="rounded bg-white px-1 py-0.5 text-[11px]">
                      ПІБ; email; пароль
                    </code>
                    ,{" "}
                    <code className="rounded bg-white px-1 py-0.5 text-[11px]">
                      ПІБ; email
                    </code>{" "}
                    або просто{" "}
                    <code className="rounded bg-white px-1 py-0.5 text-[11px]">
                      ПІБ
                    </code>{" "}
                    (email та 8-символьний пароль згенеруються автоматично).
                  </li>
                  <li>
                    <strong>Алфавітне сортування:</strong> усі валідні записи
                    автоматично сортуються за українською абеткою (з коректним
                    порядком <strong>Ґ, Є, І, Ї</strong>) перед присвоєнням{" "}
                    <strong>№ у списку</strong> (індивідуальний варіант кожної
                    практичної обчислюється автоматично за формулою{" "}
                    <code className="rounded bg-white px-1 py-0.5 text-[11px]">
                      ((№ - 1) mod K) + 1
                    </code>
                    ); дублікати e-mail пропускаються без переривання імпорту.
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={importStudentsMutation.isPending}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  data-testid="admin-bulk-import-submit-button"
                  disabled={
                    importStudentsMutation.isPending ||
                    groups.length === 0 ||
                    importFile === null
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {importStudentsMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {importStudentsMutation.isPending
                    ? "Імпортування..."
                    : "Імпортувати студентів"}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Зведена статистика імпорту */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Академічна група
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {importResult.group_code}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                    Створено
                  </p>
                  <p className="mt-1 text-lg font-bold text-emerald-800">
                    {importResult.created_count}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                    Пропущено
                  </p>
                  <p className="mt-1 text-lg font-bold text-amber-800">
                    {importResult.skipped_count}
                  </p>
                </div>
              </div>

              {/* Попередження про збереження паролів + кнопка завантаження звіту */}
              <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5 text-xs text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div className="space-y-1">
                    <p>
                      Список студентів відсортовано за українською абеткою та
                      збережено в базі даних. Збережіть звіт облікових даних
                      зараз, оскільки паролі в системі зберігаються у
                      захешованому вигляді.
                    </p>
                    <p className="text-emerald-800">{VARIANT_FORMULA_NOTE}.</p>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="admin-bulk-import-download-report-button"
                  onClick={() => downloadCredentialsReportTxt(importResult)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  Завантажити звіт облікових даних (.txt)
                </button>
              </div>

              {/* Таблиця створених студентів */}
              {importResult.created.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <div className="max-h-80 overflow-x-auto overflow-y-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                      <thead className="sticky top-0 bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-3.5 py-2.5">№ у списку</th>
                          <th className="px-3.5 py-2.5">ПІБ</th>
                          <th className="px-3.5 py-2.5">E-mail</th>
                          <th className="px-3.5 py-2.5">Пароль</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {importResult.created.map((student) => (
                          <tr
                            key={student.user_id}
                            className="hover:bg-slate-50/80"
                          >
                            <td className="whitespace-nowrap px-3.5 py-2.5">
                              <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                                №{student.list_number}
                              </span>
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-slate-900">
                              {student.full_name}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-slate-700">
                              {student.email}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2.5">
                              <code className="rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-900">
                                {student.temp_password}
                              </code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-xs text-slate-600">
                  Жодного нового облікового запису не створено (усі рядки були
                  пропущені).
                </div>
              )}

              {/* Пропущені записи / дублікати / помилки */}
              {importResult.skipped.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>
                      Пропущені записи та попередження (
                      {importResult.skipped.length})
                    </span>
                  </div>
                  <ul className="mt-2.5 max-h-40 space-y-1.5 overflow-y-auto text-xs text-amber-900">
                    {importResult.skipped.map((item, idx) => (
                      <li
                        key={`${item.row_number}-${item.email ?? idx}`}
                        className="rounded-lg border border-amber-200/70 bg-white/80 px-3 py-2"
                      >
                        <span className="font-semibold">
                          Рядок #{item.row_number}
                        </span>
                        {item.full_name !== null && (
                          <span> • {item.full_name}</span>
                        )}
                        {item.email !== null && (
                          <span className="font-mono text-slate-600">
                            {" "}
                            ({item.email})
                          </span>
                        )}
                        <span className="block text-amber-800">
                          {item.reason}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={resetImportForAnotherFile}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Upload className="h-4 w-4" />
                  Імпортувати ще файл
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
                >
                  Готово
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
