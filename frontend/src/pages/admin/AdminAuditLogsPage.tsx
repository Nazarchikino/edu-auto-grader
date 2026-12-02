import { useState, type ReactElement } from "react";
import { useQuery } from "@tanstack/react-query";
import { AuditLogsFiltersBar } from "../../features/admin/audit-logs/AuditLogsFiltersBar";
import { AuditLogsTable } from "../../features/admin/audit-logs/AuditLogsTable";
import {
  AUDIT_PAGE_LIMIT,
  fetchAuditLogs,
} from "../../features/admin/audit-logs/auditLogsUtils";
import type { AuditLogListResponse, AuditLogRead } from "../../types/api";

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
        limit: AUDIT_PAGE_LIMIT,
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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <AuditLogsFiltersBar
        actionFilter={actionFilter}
        searchInput={searchInput}
        dateFrom={dateFrom}
        dateTo={dateTo}
        hasActiveFilters={hasActiveFilters}
        isFetching={isFetching}
        onActionFilterChange={(value) => {
          setActionFilter(value);
          setOffset(0);
        }}
        onSearchInputChange={(value) => {
          setSearchInput(value);
          setOffset(0);
        }}
        onDateFromChange={(value) => {
          setDateFrom(value);
          setOffset(0);
        }}
        onDateToChange={(value) => {
          setDateTo(value);
          setOffset(0);
        }}
        onResetFilters={handleResetFilters}
        onRefresh={() => void refetch()}
      />

      <AuditLogsTable
        items={items}
        total={total}
        offset={offset}
        isLoading={isLoading}
        isError={isError}
        error={error}
        hasActiveFilters={hasActiveFilters}
        expandedLogId={expandedLogId}
        onToggleExpand={(logId) =>
          setExpandedLogId((prev) => (prev === logId ? null : logId))
        }
        onResetFilters={handleResetFilters}
        onPrevPage={() =>
          setOffset((prev) => Math.max(0, prev - AUDIT_PAGE_LIMIT))
        }
        onNextPage={() => setOffset((prev) => prev + AUDIT_PAGE_LIMIT)}
      />
    </div>
  );
}

export default AdminAuditLogsPage;
