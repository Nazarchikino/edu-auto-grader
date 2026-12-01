import type { ReactElement } from "react";
import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react";
import {
  GRADING_RULE_TYPES,
  type GradingRule,
  type GradingRuleType,
  type PracticalFormat,
} from "../../../types/grading";
import { FORMAT_BADGE_CONFIG, RULE_TYPE_SPECS } from "./ruleBuilderUtils";

export interface RuleEditorCardProps {
  rule: GradingRule;
  index: number;
  totalRules: number;
  activeFormat: PracticalFormat;
  onMove: (index: number, direction: -1 | 1) => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
  onUpdate: (index: number, patch: Partial<GradingRule>) => void;
  onChangeType: (index: number, nextType: GradingRuleType) => void;
}

export function RuleEditorCard({
  rule,
  index,
  totalRules,
  activeFormat,
  onMove,
  onDuplicate,
  onDelete,
  onUpdate,
  onChangeType,
}: RuleEditorCardProps): ReactElement {
  const spec = RULE_TYPE_SPECS[rule.type];
  const isFormatMismatch = spec.format !== activeFormat;

  return (
    <article
      data-testid={`rule-card-${index}`}
      className={`rounded-2xl border bg-white p-5 shadow-xs transition-all ${
        isFormatMismatch ? "border-amber-300" : "border-slate-200"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-bold text-white">
            {index + 1}
          </span>
          <span className="font-mono text-xs font-bold text-slate-800">
            {rule.id}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${
              FORMAT_BADGE_CONFIG[spec.format].badgeClass
            }`}
          >
            .{spec.format}
          </span>
          {isFormatMismatch && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
              Увага: тип правила ({spec.format}) відрізняється від формату
              роботи ({activeFormat})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, -1)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            title="Перемістити вище"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={index === totalRules - 1}
            onClick={() => onMove(index, 1)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            title="Перемістити нижче"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(index)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            title="Дублювати правило"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(index)}
            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
            title="Видалити правило"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
        {/* Ідентифікатор правила (id) */}
        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-slate-700">
            ID правила (<code>id</code>)
          </label>
          <input
            type="text"
            required
            value={rule.id}
            onChange={(e) => onUpdate(index, { id: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Тип перевірки (type) */}
        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700">
            Стратегія парсера (<code>type</code>)
          </label>
          <select
            value={rule.type}
            onChange={(e) =>
              onChangeType(index, e.target.value as GradingRuleType)
            }
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            {GRADING_RULE_TYPES.map((ruleType) => {
              const itemSpec = RULE_TYPE_SPECS[ruleType];
              return (
                <option key={ruleType} value={ruleType}>
                  [{itemSpec.format.toUpperCase()}] {itemSpec.label} ({ruleType}
                  )
                </option>
              );
            })}
          </select>
        </div>

        {/* Вага в балах (points) */}
        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-slate-700">
            Вага критерію (<code>points</code>)
          </label>
          <input
            type="number"
            step="0.5"
            min={0.5}
            max={100}
            required
            value={rule.points}
            onChange={(e) =>
              onUpdate(index, {
                points: Number(e.target.value) || 0.5,
              })
            }
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-bold text-blue-700 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Ціль інспекції (target) */}
        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700">
            Ціль інспекції (<code>target</code>)
          </label>
          <input
            type="text"
            required
            value={rule.target}
            onChange={(e) => onUpdate(index, { target: e.target.value })}
            placeholder={spec.defaultTarget}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Підказка: {spec.targetHint}
          </p>
        </div>

        {/* Очікуване значення (expected) */}
        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700">
            Очікуваний еталон (<code>expected</code>)
          </label>
          <input
            type="text"
            required
            value={rule.expected}
            onChange={(e) => onUpdate(index, { expected: e.target.value })}
            placeholder={spec.defaultExpected}
            className="mt-1 w-full rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2 font-mono text-xs font-semibold text-emerald-950 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Підказка: {spec.expectedHint}
          </p>
        </div>

        {/* Людиночитаний опис критерію (description) */}
        <div className="sm:col-span-12">
          <label className="block text-xs font-semibold text-slate-700">
            Опис критерію для звіту студента (<code>description</code>)
          </label>
          <input
            type="text"
            required
            value={rule.description}
            onChange={(e) => onUpdate(index, { description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>
    </article>
  );
}
