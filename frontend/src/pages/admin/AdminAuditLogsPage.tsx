import { Fragment, useState, type ReactElement } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  History,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  X,
} from "lucide-react";
import apiClient from "../../api/client";
import { extractApiErrorMessage } from "../../context/AuthContext";
import type { AuditLogListResponse, AuditLogRead } from "../../types/api";

const PAGE_LIMIT = 50;

interface ActionDisplayMeta {
  label: string;
  badgeClass: string;
}

const AUDIT_ACTION_META: Record<string, ActionDisplayMeta> = {
  "submission.manual_grade": {
    label: "Ручне оцінювання здачі",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
  },
  "practical.rules_update": {
    label: "Оновлення правил перевірки",
    badgeClass: "border-indigo-200 bg-indigo-50 text-indigo-700",
  },
  "module.delete": {
    label: "Видалення модуля",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
  },
  "practical.delete": {
    label: "Видалення практичної",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
  },
  "user.delete": {
    label: "Видалення користувача",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-800",
  },
  "user.reset_password": {
    label: "Скидання пароля",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  "user.update": {
    label: "Зміна ролі / групи користувача",
    badgeClass: "border-purple-200 bg-purple-50 text-purple-700",
  },
  "group.delete": {
    label: "Видалення групи",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
  },
  "group.courses_update": {
    label: "Призначення курсів групі",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  "academic_year.rollover": {
    label: "Завершення навчального року",
    badgeClass: "border-amber-300 bg-amber-100 text-amber-900",
  },
};

const ACTION_OPTIONS: readonly { value: string; label: string }[] =
  Object.entries(AUDIT_ACTION_META).map(([value, meta]) => ({
    value,
    label: meta.label,
  }));

const ROLE_LABELS: Record<string, string> = {
  admin: "Адміністратор",
  teacher: "Викладач",
  student: "Студент",
};

function formatTimestamp(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return parsed.toLocaleString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function dateInputToUtcIso(
  dateStr: string,
  endOfDay: boolean
): string | undefined {
  const trimmed = dateStr.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  const suffix = endOfDay ? "T23:59:59.999Z" : "T00:00:00.000Z";
  const parsed = new Date(`${trimmed}${suffix}`);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }
  return parsed.toISOString();
}

async function fetchAuditLogs(params: {
  action: string;
  search: string;
  dateFrom: string;
  dateTo: string;
  limit: number;
  offset: number;
}): Promise<AuditLogListResponse> {
  const queryParams: Record<string, string | number> = {
    limit: params.limit,
    offset: params.offset,
  };
  if (params.action !== "all") {
    queryParams.action = params.action;
  }
  if (params.search.trim().length > 0) {
    queryParams.search = params.search.trim();
  }
  const fromIso = dateInputToUtcIso(params.dateFrom, false);
  if (fromIso !== undefined) {
    queryParams.date_from = fromIso;
  }
  const toIso = dateInputToUtcIso(params.dateTo, true);
  if (toIso !== undefined) {
    queryParams.date_to = toIso;
  }

  const response = await apiClient.get<AuditLogListResponse>(
    "/admin/audit-logs",
    { params: queryParams }
  );
  return response.data;
}

export function AdminAuditLogsPage(): ReactElement {
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [searchInput, setSearchInput] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [offset, setOffset] = useState<number>(0);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useQuery<AuditLogListResponse>({
    queryKey: [
      "admin-audit-logs",
      actionFilter,
      searchInput,
      dateFrom,
      dateTo,
      offset,
    ],
    queryFn: () =>
      fetchAuditLogs({
        action: actionFilter,
        search: searchInput,
        dateFrom,
        dateTo,
        limit: PAGE_LIMIT,
        offset,
      }),
  });

  const items: AuditLogRead[] = data?.items ?? [];
  const total = data?.total ?? 0;
  const hasActiveFilters =
    actionFilter !== "all" ||
    searchInput.trim().length > 0 ||
    dateFrom.length > 0 ||
    dateTo.length > 0;

  const handleResetFilters = (): void => {
    setActionFilter("all");
    setSearchInput("");
    setDateFrom("");
    setDateTo("");
    setOffset(0);
  };

  const canGoPrev = offset > 0;
  const canGoNext = offset + PAGE_LIMIT < total;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Шапка */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
              <Shield className="h-3.5 w-3.5" />
              Безпека та прозорість адміністрування
            </div>
            <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
              Журнал аудиту критичних дій
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Незмінний реєстр ручного оцінювання, змін правил перевірки,
              видалень, скидань паролів та завершень навчального року.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-60 lg:self-auto"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Оновити
          </button>
        </div>

        {/* Панель фільтрів */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="audit-action-filter"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Тип дії
            </label>
            <select
              id="audit-action-filter"
              value={actionFilter}
              onChange={(event) => {
                setActionFilter(event.target.value);
                setOffset(0);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="all">Усі критичні дії</option>
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="audit-search-input"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Пошук за email або описом
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="audit-search-input"
                type="text"
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value);
                  setOffset(0);
                }}
                placeholder="email, студент, група..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
              {searchInput.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setOffset(0);
                  }}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Очистити пошук"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="audit-date-from"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Дата від
            </label>
            <input
              id="audit-date-from"
              type="date"
              value={dateFrom}
              onChange={(event) => {
                setDateFrom(event.target.value);
                setOffset(0);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="audit-date-to"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Дата до
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="audit-date-to"
                type="date"
                value={dateTo}
                onChange={(event) => {
                  setDateTo(event.target.value);
                  setOffset(0);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  title="Скинути фільтри"
                  className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Таблиця журналу аудиту */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="mt-3 text-xs font-medium text-slate-600">
              Завантаження записів журналу аудиту...
            </p>
          </div>
        ) : isError ? (
          <div className="p-8 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {extractApiErrorMessage(
                error,
                "Не вдалося завантажити журнал аудиту."
              )}
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <History className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Подій за заданими фільтрами не знайдено
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Скинути фільтри
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Час</th>
                    <th className="px-4 py-3.5">Виконавець</th>
                    <th className="px-4 py-3.5">Дія</th>
                    <th className="px-4 py-3.5">Опис події</th>
                    <th className="px-4 py-3.5 text-right">Деталі</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {items.map((log) => {
                    const actionMeta = AUDIT_ACTION_META[log.action] ?? {
                      label: log.action,
                      badgeClass:
                        "border-slate-200 bg-slate-100 text-slate-700",
                    };
                    const isExpanded = expandedLogId === log.id;
                    const roleLabel =
                      ROLE_LABELS[log.actor_role] ?? log.actor_role;

                    return (
                      <Fragment key={log.id}>
                        <tr
                          onClick={() =>
                            setExpandedLogId(isExpanded ? null : log.id)
                          }
                          className="cursor-pointer transition-colors hover:bg-slate-50/90"
                        >
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-600">
                            {formatTimestamp(log.created_at)}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">
                              {log.actor_email}
                            </p>
                            <span className="text-[11px] text-slate-500">
                              {roleLabel}
                              {log.actor_id === null ? " (акаунт видалено)" : ""}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${actionMeta.badgeClass}`}
                            >
                              {actionMeta.label}
                            </span>
                            <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                              {log.action}
                            </p>
                          </td>
                          <td className="max-w-md px-4 py-3 text-slate-800">
                            {log.summary}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setExpandedLogId(isExpanded ? null : log.id);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              {isExpanded ? (
                                <>
                                  Сховати
                                  <ChevronUp className="h-3.5 w-3.5" />
                                </>
                              ) : (
                                <>
                                  Деталі
                                  <ChevronDown className="h-3.5 w-3.5" />
                                </>
                              )}
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-slate-50/80">
                            <td colSpan={5} className="px-4 py-3.5">
                              <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
                                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
                                  <span>
                                    <strong>Сутність:</strong>{" "}
                                    <code>{log.entity_type}</code>
                                  </span>
                                  <span>
                                    <strong>ID сутності:</strong>{" "}
                                    <code>{log.entity_id ?? "—"}</code>
                                  </span>
                                  <span>
                                    <strong>ID виконавця:</strong>{" "}
                                    <code>{log.actor_id ?? "—"}</code>
                                  </span>
                                </div>
                                <pre className="max-h-60 overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-[11px] text-slate-100">
                                  {JSON.stringify(log.details, null, 2)}
                                </pre>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Пагінація */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Показано {offset + 1}–{Math.min(offset + items.length, total)}{" "}
                із {total} записів
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() =>
                    setOffset((prev) => Math.max(0, prev - PAGE_LIMIT))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Назад
                </button>
                <span className="font-medium text-slate-700">
                  Сторінка {Math.floor(offset / PAGE_LIMIT) + 1} з{" "}
                  {Math.max(1, Math.ceil(total / PAGE_LIMIT))}
                </span>
                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() => setOffset((prev) => prev + PAGE_LIMIT)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  Далі
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default AdminAuditLogsPage;
