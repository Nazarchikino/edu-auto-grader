import type { ReactElement } from "react";
import { Check, Copy, Database, FileText, KeyRound, Table2 } from "lucide-react";
import { renderInlineMarkdown } from "../../components/common/MarkdownRenderer";
import { isPlainRecord } from "./moduleUtils";

const HIDDEN_WORD_PARAMETER_KEYS = new Set<string>([
  "topic",
  "level_1_task",
  "level_2_task",
  "level_3_task",
  "raw_text_to_use",
]);

const PARAMETER_DISPLAY_LABELS: Record<string, string> = {
  database_file: "Файл БД",
  tables: "Структура таблиць БД",
  focus: "Фокус роботи",
  tasks: "Завдання",
  difficulty_level: "Рівень складності",
  tasks_count: "Кількість завдань",
  task_titles: "Перелік завдань",
  sheets_count: "Кількість аркушів",
  images: "Ілюстрації-зразки",
  body_font: "Шрифт основного тексту",
  body_size: "Розмір шрифту (пт)",
  body_alignment: "Вирівнювання тексту",
  line_spacing: "Міжрядковий інтервал",
  margins: "Поля сторінки",
  min_tables: "Таблиці в документі",
  table_1: "Головна таблиця",
  table_2: "Друга таблиця",
  table_3: "Третя таблиця",
  pk_target: "Ключове поле",
  theme: "Тема",
  required_heading: "Заголовок сторінки",
  min_items: "Мінімум елементів",
};

const ALIGNMENT_DISPLAY_LABELS: Record<string, string> = {
  justify: "по ширині",
  both: "по ширині",
  center: "по центру",
  left: "по лівому краю",
  right: "по правому краю",
  distribute: "рівномірно за шириною",
};

const MARGIN_SIDE_DISPLAY_LABELS: Record<string, string> = {
  left: "ліве",
  right: "праве",
  top: "верхнє",
  bottom: "нижнє",
};

interface AccessFieldDescriptor {
  name: string;
  rawType: string | null;
  canonicalType: string | null;
  note: string | null;
}

interface AccessTableDescriptor {
  name: string;
  primaryKeys: string[];
  fields: AccessFieldDescriptor[];
}

function isPrimitiveValue(
  value: unknown
): value is string | number | boolean | null {
  return (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  );
}

function formatParameterLabel(paramKey: string): string {
  return PARAMETER_DISPLAY_LABELS[paramKey] ?? paramKey;
}

function formatScalarValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "—";
  }
  if (typeof value === "boolean") {
    return value ? "Так" : "Ні";
  }
  if (typeof value === "number" || typeof value === "string") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => formatScalarValue(item)).join(", ");
  }
  if (isPlainRecord(value)) {
    return Object.entries(value)
      .map(([k, v]) => `${k}: ${formatScalarValue(v)}`)
      .join("; ");
  }
  return String(value);
}

function formatMarginsChipDisplay(raw: string): string {
  const cleaned = raw.trim();
  if (cleaned.includes("=")) {
    const parts = cleaned
      .split(/[,;]/)
      .map((chunk) => chunk.trim())
      .filter((chunk) => chunk.includes("="))
      .map((chunk) => {
        const [sideRaw, valRaw] = chunk.split("=", 2);
        const sideKey = (sideRaw ?? "").trim().toLowerCase();
        const sideLabel = MARGIN_SIDE_DISPLAY_LABELS[sideKey] ?? sideKey;
        const valueFormatted = (valRaw ?? "")
          .trim()
          .replace(/cm$/i, " см")
          .replace(/mm$/i, " мм")
          .replace(".", ",");
        return `${sideLabel} — ${valueFormatted}`;
      });
    if (parts.length > 0) {
      return parts.join(", ");
    }
  }
  const singleMatch = /^(\d+(?:[.,]\d+)?)\s*(cm|mm)$/i.exec(cleaned);
  if (singleMatch !== null) {
    const numPart = (singleMatch[1] ?? "").replace(".", ",");
    const unitPart =
      (singleMatch[2] ?? "").toLowerCase() === "cm" ? "см" : "мм";
    return `по ${numPart} ${unitPart}`;
  }
  return cleaned;
}

function parseAccessTableDescriptor(
  candidate: unknown
): AccessTableDescriptor | null {
  if (!isPlainRecord(candidate)) {
    return null;
  }
  if (typeof candidate.name !== "string" || candidate.name.trim().length === 0) {
    return null;
  }
  if (!Array.isArray(candidate.fields)) {
    return null;
  }

  const primaryKeys: string[] = [];
  if (Array.isArray(candidate.primary_keys)) {
    for (const pk of candidate.primary_keys) {
      if (typeof pk === "string" && pk.trim().length > 0) {
        primaryKeys.push(pk.trim());
      }
    }
  }

  const fields: AccessFieldDescriptor[] = [];
  for (const rawField of candidate.fields) {
    if (typeof rawField === "string") {
      const trimmed = rawField.trim();
      if (trimmed.length > 0) {
        fields.push({
          name: trimmed,
          rawType: null,
          canonicalType: null,
          note: null,
        });
      }
      continue;
    }

    if (isPlainRecord(rawField) && typeof rawField.name === "string") {
      const fieldName = rawField.name.trim();
      if (fieldName.length === 0) {
        continue;
      }
      const rawType =
        typeof rawField.raw_type === "string" &&
        rawField.raw_type.trim().length > 0
          ? rawField.raw_type.trim()
          : null;
      const canonicalType =
        typeof rawField.type === "string" && rawField.type.trim().length > 0
          ? rawField.type.trim()
          : null;
      const note =
        typeof rawField.note === "string" && rawField.note.trim().length > 0
          ? rawField.note.trim()
          : null;

      if (
        note !== null &&
        note.toLowerCase().includes("первинний ключ") &&
        !primaryKeys.includes(fieldName)
      ) {
        primaryKeys.push(fieldName);
      }

      fields.push({
        name: fieldName,
        rawType,
        canonicalType,
        note,
      });
    }
  }

  return {
    name: candidate.name.trim(),
    primaryKeys,
    fields,
  };
}

function parseAccessTablesList(value: unknown): AccessTableDescriptor[] | null {
  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }
  const parsed: AccessTableDescriptor[] = [];
  for (const item of value) {
    const table = parseAccessTableDescriptor(item);
    if (table === null) {
      return null;
    }
    parsed.push(table);
  }
  return parsed;
}

function isLongStringArray(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length === 0) {
    return false;
  }
  if (!value.every((item): item is string => typeof item === "string")) {
    return false;
  }
  return value.some((item) => item.length > 42) || value.length >= 6;
}

function isInlineChipValue(value: unknown): boolean {
  if (isPrimitiveValue(value)) {
    return true;
  }
  if (
    Array.isArray(value) &&
    value.every((item) => isPrimitiveValue(item)) &&
    !isLongStringArray(value)
  ) {
    return true;
  }
  return false;
}

function formatInlineChipDisplay(paramKey: string, value: unknown): string {
  if (Array.isArray(value)) {
    if (paramKey === "images") {
      return value
        .map((item) => {
          const text = formatScalarValue(item);
          const parts = text.split("/");
          return parts[parts.length - 1] ?? text;
        })
        .join(", ");
    }
    return value.map((item) => formatScalarValue(item)).join(", ");
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    const lowered = trimmed.toLowerCase();
    if (paramKey === "body_alignment" && lowered in ALIGNMENT_DISPLAY_LABELS) {
      return ALIGNMENT_DISPLAY_LABELS[lowered] ?? trimmed;
    }
    if (paramKey === "margins") {
      return formatMarginsChipDisplay(trimmed);
    }
    if (paramKey === "line_spacing") {
      return trimmed.replace(".", ",");
    }
    if (paramKey === "min_tables") {
      if (trimmed === ">=0") {
        return "не обов'язково";
      }
      if (trimmed === ">=1") {
        return "не менше 1";
      }
    }
  }
  return formatScalarValue(value);
}

function renderGenericObjectCard(
  record: Record<string, unknown>,
  cardKey: string
): ReactElement {
  return (
    <div
      key={cardKey}
      className="rounded-lg border border-indigo-200/80 bg-white p-3 text-xs shadow-2xs"
    >
      <dl className="space-y-1.5">
        {Object.entries(record).map(([nestedKey, nestedVal]) => (
          <div
            key={`${cardKey}-${nestedKey}`}
            className="flex flex-col gap-0.5 sm:flex-row sm:gap-2"
          >
            <dt className="shrink-0 font-semibold text-indigo-800">
              {formatParameterLabel(nestedKey)}:
            </dt>
            <dd className="min-w-0 break-words text-slate-700">
              {formatScalarValue(nestedVal)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export interface VariantParametersSectionProps {
  parameters: Record<string, unknown>;
  copiedRawText: boolean;
  onCopyRawText: (text: string) => void;
}

export function VariantParametersSection({
  parameters,
  copiedRawText,
  onCopyRawText,
}: VariantParametersSectionProps): ReactElement | null {
  const rawTextCandidate = parameters.raw_text_to_use;
  const rawTextToUse =
    typeof rawTextCandidate === "string" && rawTextCandidate.trim().length > 0
      ? rawTextCandidate
      : null;

  const visibleEntries = Object.entries(parameters).filter(
    ([paramKey]) => !HIDDEN_WORD_PARAMETER_KEYS.has(paramKey)
  );

  const inlineChipEntries = visibleEntries.filter(([, value]) =>
    isInlineChipValue(value)
  );
  const structuredEntries = visibleEntries.filter(
    ([, value]) => !isInlineChipValue(value)
  );

  if (rawTextToUse === null && visibleEntries.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 space-y-4 border-t border-indigo-200/70 pt-4">
      {rawTextToUse !== null && (
        <div className="rounded-xl border border-indigo-200 bg-white/90 p-3.5 shadow-2xs sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                Текст/Дані для копіювання
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCopyRawText(rawTextToUse)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                copiedRawText
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-indigo-200 bg-indigo-50 text-indigo-800 hover:border-indigo-300 hover:bg-indigo-100"
              }`}
            >
              {copiedRawText ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Скопійовано!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Скопіювати текст у буфер</span>
                </>
              )}
            </button>
          </div>
          <pre className="mt-2.5 max-h-64 max-w-full overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-slate-50/80 p-3 font-sans text-xs leading-relaxed text-slate-800 sm:p-3.5 sm:text-sm">
            {rawTextToUse}
          </pre>
        </div>
      )}

      {visibleEntries.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-indigo-900">
            Контрольні параметри варіанта:
          </p>

          {inlineChipEntries.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {inlineChipEntries.map(([paramKey, paramValue]) => (
                <span
                  key={paramKey}
                  className="inline-flex max-w-full flex-wrap items-center gap-1.5 break-words rounded-lg border border-indigo-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-800"
                >
                  <span className="font-semibold text-indigo-700">
                    {formatParameterLabel(paramKey)}:
                  </span>
                  <span className="break-words">
                    {formatInlineChipDisplay(paramKey, paramValue)}
                  </span>
                </span>
              ))}
            </div>
          )}

          {structuredEntries.map(([paramKey, paramValue]) => {
            const accessTables = parseAccessTablesList(paramValue);
            if (accessTables !== null) {
              return (
                <div key={paramKey} className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900">
                    <Database className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    <span>{formatParameterLabel(paramKey)}:</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {accessTables.map((table) => {
                      const pkSet = new Set(
                        table.primaryKeys.map((pk) => pk.toLowerCase())
                      );
                      return (
                        <div
                          key={table.name}
                          className="rounded-xl border border-indigo-200/80 bg-white p-3.5 shadow-2xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                            <div className="flex min-w-0 items-center gap-1.5 text-sm font-bold text-slate-900">
                              <Table2 className="h-4 w-4 shrink-0 text-indigo-600" />
                              <span className="break-words">{table.name}</span>
                            </div>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                              {table.fields.length} полів
                            </span>
                          </div>

                          {table.primaryKeys.length > 0 && (
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800">
                                <KeyRound className="h-3 w-3 text-amber-600" />
                                Ключові поля:
                              </span>
                              {table.primaryKeys.map((pk) => (
                                <span
                                  key={`${table.name}-pk-${pk}`}
                                  className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900"
                                >
                                  {pk}
                                </span>
                              ))}
                            </div>
                          )}

                          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                            {table.fields.map((field, fieldIdx) => {
                              const isPrimaryKey = pkSet.has(
                                field.name.toLowerCase()
                              );
                              const typeLabel =
                                field.rawType !== null &&
                                field.canonicalType !== null
                                  ? `${field.rawType} (${field.canonicalType})`
                                  : (field.rawType ?? field.canonicalType);

                              return (
                                <li
                                  key={`${table.name}-f-${fieldIdx}-${field.name}`}
                                  className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 rounded-md bg-slate-50/80 px-2.5 py-1"
                                >
                                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                                    {isPrimaryKey && (
                                      <KeyRound
                                        className="h-3 w-3 shrink-0 text-amber-600"
                                        aria-label="Ключове поле"
                                      />
                                    )}
                                    <span className="break-words">
                                      {field.name}
                                    </span>
                                  </span>
                                  {typeLabel !== null && (
                                    <span className="font-mono text-[11px] text-indigo-700">
                                      {typeLabel}
                                    </span>
                                  )}
                                  {field.note !== null && (
                                    <span className="w-full text-[11px] italic text-slate-500">
                                      {field.note}
                                    </span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            }

            if (isLongStringArray(paramValue)) {
              return (
                <div
                  key={paramKey}
                  className="rounded-xl border border-indigo-200/80 bg-white p-3.5 shadow-2xs"
                >
                  <p className="text-xs font-semibold text-indigo-900">
                    {formatParameterLabel(paramKey)}:
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
                    {paramValue.map((entry, idx) => (
                      <li key={`${paramKey}-item-${idx}`} className="break-words">
                        {renderInlineMarkdown(entry)}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }

            if (Array.isArray(paramValue)) {
              return (
                <div key={paramKey} className="space-y-2">
                  <p className="text-xs font-semibold text-indigo-900">
                    {formatParameterLabel(paramKey)}:
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {paramValue.map((item, idx) =>
                      isPlainRecord(item) ? (
                        renderGenericObjectCard(item, `${paramKey}-${idx}`)
                      ) : (
                        <div
                          key={`${paramKey}-${idx}`}
                          className="break-words rounded-lg border border-indigo-200/80 bg-white px-3 py-2 text-xs text-slate-700"
                        >
                          {formatScalarValue(item)}
                        </div>
                      )
                    )}
                  </div>
                </div>
              );
            }

            if (isPlainRecord(paramValue)) {
              return (
                <div key={paramKey} className="space-y-1.5">
                  <p className="text-xs font-semibold text-indigo-900">
                    {formatParameterLabel(paramKey)}:
                  </p>
                  {renderGenericObjectCard(paramValue, paramKey)}
                </div>
              );
            }

            return (
              <div
                key={paramKey}
                className="break-words rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs text-slate-800"
              >
                <span className="font-semibold text-indigo-700">
                  {formatParameterLabel(paramKey)}:{" "}
                </span>
                <span>{formatScalarValue(paramValue)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default VariantParametersSection;
