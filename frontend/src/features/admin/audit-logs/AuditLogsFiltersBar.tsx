import type { ReactElement } from "react";
import { RefreshCw, RotateCcw, Search, Shield, X } from "lucide-react";
import { ACTION_OPTIONS } from "./auditLogsUtils";

export interface AuditLogsFiltersBarProps {
  actionFilter: string;
  searchInput: string;
  dateFrom: string;
  dateTo: string;
  hasActiveFilters: boolean;
  isFetching: boolean;
  onActionFilterChange: (value: string) => void;
  onSearchInputChange: (value: string) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onResetFilters: () => void;
  onRefresh: () => void;
}

export function AuditLogsFiltersBar({
  actionFilter,
  searchInput,
  dateFrom,
  dateTo,
  hasActiveFilters,
  isFetching,
  onActionFilterChange,
  onSearchInputChange,
  onDateFromChange,
  onDateToChange,
  onResetFilters,
  onRefresh,
}: AuditLogsFiltersBarProps): ReactElement {
  return (
    <section
      data-testid="audit-logs-filters"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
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
          onClick={onRefresh}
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
            onChange={(event) => onActionFilterChange(event.target.value)}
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
              onChange={(event) => onSearchInputChange(event.target.value)}
              placeholder="email, студент, група..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            {searchInput.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchInputChange("")}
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
            onChange={(event) => onDateFromChange(event.target.value)}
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
              onChange={(event) => onDateToChange(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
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
  );
}
