import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CalendarClock,
  Loader2,
  Save,
  Trash2,
  X,
} from "lucide-react";
import apiClient from "../../../api/client";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type {
  GroupPracticalDeadlineItemRead,
  GroupPracticalDeadlinesUpdateRequest,
  GroupPracticalDeadlineUpsertItem,
} from "../../../types/api";
import {
  dateTimeLocalToIsoUtc,
  fetchCourseGroupDeadlines,
  isoUtcToDateTimeLocal,
  type DeadlineDraftRow,
} from "./groupJournalUtils";

export interface GroupDeadlinesModalProps {
  courseId: string;
  courseTitle: string;
  groupId: string;
  groupCode: string;
  onClose: () => void;
  onSaved: (groupCode: string) => void;
}

export function GroupDeadlinesModal({
  courseId,
  courseTitle,
  groupId,
  groupCode,
  onClose,
  onSaved,
}: GroupDeadlinesModalProps): ReactElement {
  const queryClient = useQueryClient();
  const [deadlineDraftRows, setDeadlineDraftRows] = useState<
    DeadlineDraftRow[]
  >([]);
  const [deadlinesFormError, setDeadlinesFormError] = useState<string | null>(
    null
  );

  const {
    data: courseGroupDeadlines,
    isLoading: isLoadingDeadlines,
    isError: isDeadlinesError,
    error: deadlinesError,
  } = useQuery<GroupPracticalDeadlineItemRead[]>({
    queryKey: ["group-deadlines", courseId, groupId],
    queryFn: () => fetchCourseGroupDeadlines(courseId, groupId),
  });

  useEffect(() => {
    if (courseGroupDeadlines === undefined) {
      return;
    }
    setDeadlineDraftRows(
      courseGroupDeadlines.map((item) => ({
        practical_id: item.practical_id,
        module_order_index: item.module_order_index,
        module_title: item.module_title,
        practical_title: item.practical_title,
        available_from: isoUtcToDateTimeLocal(item.available_from),
        due_date: isoUtcToDateTimeLocal(item.due_date),
        hard_deadline: isoUtcToDateTimeLocal(item.hard_deadline),
        max_attempts:
          item.max_attempts !== null ? String(item.max_attempts) : "",
      }))
    );
    setDeadlinesFormError(null);
  }, [courseGroupDeadlines]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const saveDeadlinesMutation = useMutation<
    GroupPracticalDeadlineItemRead[],
    unknown,
    GroupPracticalDeadlinesUpdateRequest
  >({
    mutationFn: async (payload) => {
      const response = await apiClient.put<GroupPracticalDeadlineItemRead[]>(
        `/courses/${courseId}/groups/${groupId}/deadlines`,
        payload
      );
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["group-deadlines", courseId, groupId],
      });
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
      setDeadlinesFormError(null);
      onSaved(groupCode);
    },
    onError: (err) => {
      setDeadlinesFormError(
        extractApiErrorMessage(err, "Не вдалося зберегти дедлайни групи.")
      );
    },
  });

  const handleUpdateDeadlineRowField = (
    practicalId: string,
    field: "available_from" | "due_date" | "hard_deadline" | "max_attempts",
    value: string
  ): void => {
    setDeadlinesFormError(null);
    setDeadlineDraftRows((prev) =>
      prev.map((row) =>
        row.practical_id === practicalId ? { ...row, [field]: value } : row
      )
    );
  };

  const handleClearDeadlineRow = (practicalId: string): void => {
    setDeadlinesFormError(null);
    setDeadlineDraftRows((prev) =>
      prev.map((row) =>
        row.practical_id === practicalId
          ? {
              ...row,
              available_from: "",
              due_date: "",
              hard_deadline: "",
              max_attempts: "",
            }
          : row
      )
    );
  };

  const handleSubmitDeadlinesForm = (
    event: FormEvent<HTMLFormElement>
  ): void => {
    event.preventDefault();
    setDeadlinesFormError(null);

    const items: GroupPracticalDeadlineUpsertItem[] = [];
    for (const row of deadlineDraftRows) {
      const availableFromIso = dateTimeLocalToIsoUtc(row.available_from);
      const dueDateIso = dateTimeLocalToIsoUtc(row.due_date);
      const hardDeadlineIso = dateTimeLocalToIsoUtc(row.hard_deadline);

      if (
        availableFromIso !== null &&
        dueDateIso !== null &&
        new Date(availableFromIso).getTime() > new Date(dueDateIso).getTime()
      ) {
        setDeadlinesFormError(
          `Тема №${row.module_order_index}: дата відкриття не може бути пізнішою за м'який дедлайн.`
        );
        return;
      }
      if (
        dueDateIso !== null &&
        hardDeadlineIso !== null &&
        new Date(dueDateIso).getTime() > new Date(hardDeadlineIso).getTime()
      ) {
        setDeadlinesFormError(
          `Тема №${row.module_order_index}: м'який дедлайн не може бути пізнішим за жорстке закриття.`
        );
        return;
      }
      if (
        availableFromIso !== null &&
        hardDeadlineIso !== null &&
        new Date(availableFromIso).getTime() >
          new Date(hardDeadlineIso).getTime()
      ) {
        setDeadlinesFormError(
          `Тема №${row.module_order_index}: дата відкриття не може бути пізнішою за жорстке закриття.`
        );
        return;
      }

      let parsedMaxAttempts: number | null = null;
      if (row.max_attempts.trim().length > 0) {
        const numeric = Number(row.max_attempts.trim());
        if (!Number.isInteger(numeric) || numeric < 1) {
          setDeadlinesFormError(
            `Тема №${row.module_order_index}: ліміт спроб має бути цілим числом >= 1.`
          );
          return;
        }
        parsedMaxAttempts = numeric;
      }

      items.push({
        practical_id: row.practical_id,
        available_from: availableFromIso,
        due_date: dueDateIso,
        hard_deadline: hardDeadlineIso,
        max_attempts: parsedMaxAttempts,
      });
    }

    saveDeadlinesMutation.mutate({ deadlines: items });
  };

  return (
    <div
      data-testid="journal-deadlines-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="group-deadlines-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="group-deadlines-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Дедлайни групи {groupCode} • {courseTitle}
              </h3>
              <p className="text-xs text-slate-500">
                Налаштуйте часові вікна прийому та ліміт спроб для кожної
                практичної роботи (час у вашому локальному поясі автоматично
                зберігається у UTC).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saveDeadlinesMutation.isPending}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
            aria-label="Закрити вікно дедлайнів"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmitDeadlinesForm}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            {deadlinesFormError !== null && (
              <div
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{deadlinesFormError}</span>
              </div>
            )}

            {isLoadingDeadlines ? (
              <div className="flex items-center justify-center py-12 text-xs text-slate-500">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
                Завантаження налаштувань дедлайнів...
              </div>
            ) : isDeadlinesError ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
                {extractApiErrorMessage(
                  deadlinesError,
                  "Не вдалося завантажити дедлайни курсу для цієї групи."
                )}
              </div>
            ) : deadlineDraftRows.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                У цьому курсі ще немає практичних робіт.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      <th className="min-w-[200px] px-3 py-2.5">
                        Практична робота
                      </th>
                      <th className="min-w-[175px] px-3 py-2.5">Відкриття</th>
                      <th className="min-w-[175px] px-3 py-2.5">
                        М&apos;який дедлайн
                      </th>
                      <th className="min-w-[175px] px-3 py-2.5">
                        Жорстке закриття
                      </th>
                      <th className="w-28 px-3 py-2.5">Ліміт спроб</th>
                      <th className="w-20 px-3 py-2.5 text-right">Дії</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {deadlineDraftRows.map((row) => (
                      <tr
                        key={row.practical_id}
                        className="hover:bg-slate-50/60"
                      >
                        <td className="px-3 py-2.5 align-middle">
                          <span className="inline-flex rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                            Тема №{row.module_order_index}
                          </span>
                          <p className="mt-1 font-semibold text-slate-900">
                            {row.practical_title}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <input
                            type="datetime-local"
                            aria-label={`Відкриття для теми ${row.module_order_index}`}
                            value={row.available_from}
                            onChange={(e) =>
                              handleUpdateDeadlineRowField(
                                row.practical_id,
                                "available_from",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                          />
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <input
                            type="datetime-local"
                            aria-label={`М'який дедлайн для теми ${row.module_order_index}`}
                            value={row.due_date}
                            onChange={(e) =>
                              handleUpdateDeadlineRowField(
                                row.practical_id,
                                "due_date",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                          />
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <input
                            type="datetime-local"
                            aria-label={`Жорстке закриття для теми ${row.module_order_index}`}
                            value={row.hard_deadline}
                            onChange={(e) =>
                              handleUpdateDeadlineRowField(
                                row.practical_id,
                                "hard_deadline",
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                          />
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <input
                            type="number"
                            min={1}
                            step={1}
                            aria-label={`Ліміт спроб для теми ${row.module_order_index}`}
                            value={row.max_attempts}
                            onChange={(e) =>
                              handleUpdateDeadlineRowField(
                                row.practical_id,
                                "max_attempts",
                                e.target.value
                              )
                            }
                            placeholder="Без ліміту"
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                          />
                        </td>
                        <td className="px-3 py-2.5 text-right align-middle">
                          <button
                            type="button"
                            onClick={() =>
                              handleClearDeadlineRow(row.practical_id)
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                            title="Очистити рядок"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
            <p className="text-[11px] text-slate-500">
              Порядок дат: Відкриття ≤ М&apos;який дедлайн ≤ Жорстке закриття.
              Порожні поля означають відсутність обмежень.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={saveDeadlinesMutation.isPending}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Скасувати
              </button>
              <button
                type="submit"
                data-testid="journal-deadlines-save-button"
                disabled={
                  saveDeadlinesMutation.isPending ||
                  isLoadingDeadlines ||
                  isDeadlinesError ||
                  deadlineDraftRows.length === 0
                }
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
              >
                {saveDeadlinesMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>Зберегти дедлайни</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
