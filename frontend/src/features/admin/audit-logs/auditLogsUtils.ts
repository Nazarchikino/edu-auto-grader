import apiClient from "../../../api/client";
import type { AuditLogListResponse } from "../../../types/api";

export const AUDIT_PAGE_LIMIT = 50;

export interface ActionDisplayMeta {
  label: string;
  badgeClass: string;
}

export const AUDIT_ACTION_META: Record<string, ActionDisplayMeta> = {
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

export const ACTION_OPTIONS: readonly { value: string; label: string }[] =
  Object.entries(AUDIT_ACTION_META).map(([value, meta]) => ({
    value,
    label: meta.label,
  }));

export const ROLE_LABELS: Record<string, string> = {
  admin: "Адміністратор",
  teacher: "Викладач",
  student: "Студент",
};

export function formatAuditTimestamp(isoString: string): string {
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

export function dateInputToUtcIso(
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

export async function fetchAuditLogs(params: {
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
