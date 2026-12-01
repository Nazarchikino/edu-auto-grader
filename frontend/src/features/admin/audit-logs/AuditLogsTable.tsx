import { Fragment, type ReactElement } from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  History,
  Loader2,
} from "lucide-react";
import { extractApiErrorMessage } from "../../../context/AuthContext";
import type { AuditLogRead } from "../../../types/api";
import {
  AUDIT_ACTION_META,
  AUDIT_PAGE_LIMIT,
  ROLE_LABELS,
  formatAuditTimestamp,
} from "./auditLogsUtils";

export interface AuditLogsTableProps {
  items: readonly AuditLogRead[];
  total: number;
  offset: number;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  hasActiveFilters: boolean;
  expandedLogId: string | null;
  onToggleExpand: (logId: string) => void;
  onResetFilters: () => void;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export function AuditLogsTable({
  items,
  total,
  offset,
  isLoading,
  isError,
  error,
  hasActiveFilters,
  expandedLogId,
  onToggleExpand,
  onResetFilters,
  onPrevPage,
  onNextPage,
}: AuditLogsTableProps): ReactElement {
  const canGoPrev = offset > 0;
  const canGoNext = offset + AUDIT_PAGE_LIMIT < total;

  return (
    <section
      data-testid="audit-logs-table"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
    >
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
              onClick={onResetFilters}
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
                        onClick={() => onToggleExpand(log.id)}
                        className="cursor-pointer transition-colors hover:bg-slate-50/90"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-600">
                          {formatAuditTimestamp(log.created_at)}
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
                              onToggleExpand(log.id);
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
              Показано {offset + 1}–{Math.min(offset + items.length, total)} із{" "}
              {total} записів
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={onPrevPage}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Назад
              </button>
              <span className="font-medium text-slate-700">
                Сторінка {Math.floor(offset / AUDIT_PAGE_LIMIT) + 1} з{" "}
                {Math.max(1, Math.ceil(total / AUDIT_PAGE_LIMIT))}
              </span>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={onNextPage}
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
  );
}
