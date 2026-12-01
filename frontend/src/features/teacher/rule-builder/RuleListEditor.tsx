import type { FormEvent, ReactElement } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Database,
  FileSpreadsheet,
  FileText,
  Plus,
  RotateCcw,
  Save,
  Scale,
  Sparkles,
  Target,
} from "lucide-react";
import type { PracticalTeacherRead } from "../../../types/course";
import type {
  GradingRule,
  GradingRuleType,
  PracticalFormat,
} from "../../../types/grading";
import { RuleEditorCard } from "./RuleEditorCard";
import {
  FORMAT_BADGE_CONFIG,
  formatPointsCompact,
  type RuleTypeSpec,
} from "./ruleBuilderUtils";

function renderFormatIcon(format: PracticalFormat): ReactElement {
  switch (format) {
    case "docx":
      return <FileText className="h-4 w-4 text-blue-600" />;
    case "xlsx":
      return <FileSpreadsheet className="h-4 w-4 text-emerald-600" />;
    case "accdb":
      return <Database className="h-4 w-4 text-amber-600" />;
    case "html":
      return <Code2 className="h-4 w-4 text-violet-600" />;
  }
}

export interface RuleListEditorProps {
  practicalDetail: PracticalTeacherRead;
  activeFormat: PracticalFormat;
  rulesDraft: readonly GradingRule[];
  recommendedRuleSpecs: readonly RuleTypeSpec[];
  totalDraftPoints: number;
  maxScore: number;
  isPointsBalanced: boolean;
  isOverMaxScore: boolean;
  manualBonusReserve: number;
  syncMaxScore: boolean;
  showJsonInspector: boolean;
  rawJsonInput: string;
  isSavingRules: boolean;
  isSyncingMaxScore: boolean;
  onSyncMaxScoreChange: (checked: boolean) => void;
  onRawJsonInputChange: (value: string) => void;
  onApplyRawJson: () => void;
  onSyncMaxScoreNow: () => void;
  onAddRuleFromSpec: (spec: RuleTypeSpec) => void;
  onAddDefaultRule: () => void;
  onResetDraft: () => void;
  onMoveRule: (index: number, direction: -1 | 1) => void;
  onDuplicateRule: (index: number) => void;
  onDeleteRule: (index: number) => void;
  onUpdateRule: (index: number, patch: Partial<GradingRule>) => void;
  onChangeRuleType: (index: number, nextType: GradingRuleType) => void;
  onSaveRules: (event: FormEvent<HTMLFormElement>) => void;
}

export function RuleListEditor({
  practicalDetail,
  activeFormat,
  rulesDraft,
  recommendedRuleSpecs,
  totalDraftPoints,
  maxScore,
  isPointsBalanced,
  isOverMaxScore,
  manualBonusReserve,
  syncMaxScore,
  showJsonInspector,
  rawJsonInput,
  isSavingRules,
  isSyncingMaxScore,
  onSyncMaxScoreChange,
  onRawJsonInputChange,
  onApplyRawJson,
  onSyncMaxScoreNow,
  onAddRuleFromSpec,
  onAddDefaultRule,
  onResetDraft,
  onMoveRule,
  onDuplicateRule,
  onDeleteRule,
  onUpdateRule,
  onChangeRuleType,
  onSaveRules,
}: RuleListEditorProps): ReactElement {
  const formatBadge = FORMAT_BADGE_CONFIG[activeFormat];

  return (
    <form
      onSubmit={onSaveRules}
      data-testid="rule-list-editor"
      className="space-y-6"
    >
      {/* Інформаційний банер про необхідність перевірки стартових правил */}
      {practicalDetail.needs_rules_review && (
        <div
          role="status"
          data-testid="rule-needs-review-banner"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-xs text-amber-950 shadow-xs"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-950">
              Стартові правила потребують перевірки викладачем або додаткової
              ручної оцінки
            </p>
            <p className="leading-relaxed text-amber-900">
              Ця практична робота містить візуальні, творчі або розширені
              елементи, які не повністю оцінюються парсером. Перевірте критерії
              нижче та збережіть правила, щоб підтвердити їх (вимкніть
              автосинхронізацію <code>max_score</code>, якщо частину балів ви
              плануєте виставляти вручну).
            </p>
          </div>
        </div>
      )}

      {/* Панель балансу балів та швидких шаблонів правил */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${formatBadge.badgeClass}`}
              >
                {renderFormatIcon(activeFormat)}
                <span>{formatBadge.label}</span>
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Варіантів: {practicalDetail.variants.length}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              {practicalDetail.title}
            </h2>
            <p className="text-xs text-slate-600">
              {practicalDetail.instructions}
            </p>
          </div>

          {/* Індикатор суми балів за правилами vs max_score */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                isOverMaxScore
                  ? "border-amber-300 bg-amber-50/80 text-amber-950"
                  : isPointsBalanced
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                    : "border-indigo-200 bg-indigo-50/70 text-indigo-950"
              }`}
            >
              <Scale
                className={`h-5 w-5 shrink-0 ${
                  isOverMaxScore
                    ? "text-amber-600"
                    : isPointsBalanced
                      ? "text-emerald-600"
                      : "text-indigo-600"
                }`}
              />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider">
                  Сума балів правил / Макс. бал
                </p>
                <p className="font-mono text-base font-extrabold">
                  {totalDraftPoints.toFixed(1)} / {maxScore.toFixed(1)} б.
                </p>
                {manualBonusReserve > 0 && !isOverMaxScore && (
                  <p className="mt-0.5 text-[11px] font-medium text-indigo-800">
                    Резерв для ручної оцінки викладача (творче завдання): +
                    {formatPointsCompact(manualBonusReserve)} б.
                  </p>
                )}
              </div>
            </div>

            {isOverMaxScore && totalDraftPoints > 0 && (
              <button
                type="button"
                disabled={isSyncingMaxScore}
                onClick={onSyncMaxScoreNow}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-50"
                title="Встановити max_score практичної роботи рівним сумі балів усіх правил"
              >
                <Scale className="h-3.5 w-3.5" />
                <span>Вирівняти макс. бал ({totalDraftPoints.toFixed(1)})</span>
              </button>
            )}
          </div>
        </div>

        {/* Швидкі шаблони правил для поточного парсера */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>
                Швидке додавання типового критерію для{" "}
                <code>.{activeFormat}</code>:
              </span>
            </span>
            <span className="text-[11px] text-slate-400">
              Натисніть на шаблон, щоб додати правило до списку
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {recommendedRuleSpecs.map((spec) => (
              <button
                key={spec.type}
                type="button"
                onClick={() => onAddRuleFromSpec(spec)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
              >
                <Plus className="h-3.5 w-3.5 text-blue-600" />
                <span>{spec.label}</span>
                <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                  +{spec.defaultPoints} б.
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Інспектор сирого JSONB (якщо увімкнено) */}
      {showJsonInspector && (
        <section className="rounded-2xl border border-slate-300 bg-slate-900 p-5 text-slate-100 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                JSONB Контракт <code>grading_rules</code>
              </h3>
              <p className="text-xs text-slate-400">
                Ви можете відредагувати або вставити JSON-масив правил напряму
                та натиснути «Застосувати JSON до форми».
              </p>
            </div>
            <button
              type="button"
              onClick={onApplyRawJson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Застосувати JSON до форми</span>
            </button>
          </div>
          <textarea
            rows={12}
            value={rawJsonInput}
            onChange={(e) => onRawJsonInputChange(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300 focus:border-blue-500 focus:outline-none"
          />
        </section>
      )}

      {/* Список візуальних карток правил автоперевірки */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="text-sm font-bold text-slate-900">
            Активні правила автоперевірки ({rulesDraft.length})
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetDraft}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Скинути зміни</span>
            </button>

            <button
              type="button"
              onClick={onAddDefaultRule}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Додати правило</span>
            </button>
          </div>
        </div>

        {rulesDraft.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Target className="mx-auto h-10 w-10 text-slate-400" />
            <h4 className="mt-3 text-base font-bold text-slate-900">
              Правила автоперевірки ще не додані
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Оберіть один із готових шаблонів вище або натисніть «Додати
              правило».
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {rulesDraft.map((rule, index) => (
              <RuleEditorCard
                key={`${index}-${rule.id}`}
                rule={rule}
                index={index}
                totalRules={rulesDraft.length}
                activeFormat={activeFormat}
                onMove={onMoveRule}
                onDuplicate={onDuplicateRule}
                onDelete={onDeleteRule}
                onUpdate={onUpdateRule}
                onChangeType={onChangeRuleType}
              />
            ))}
          </div>
        )}
      </section>

      {/* Нижня панель збереження правил */}
      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur-xs">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <div>
            Усього правил:{" "}
            <span className="font-bold text-slate-900">
              {rulesDraft.length}
            </span>{" "}
            • Сума балів:{" "}
            <span className="font-mono font-bold text-blue-700">
              {totalDraftPoints.toFixed(1)} б.
            </span>
            {!syncMaxScore && (
              <span className="ml-1.5 font-medium text-indigo-700">
                • Резерв для ручної оцінки викладача (творче завдання): +
                {formatPointsCompact(manualBonusReserve)} б. (макс. бал
                залишиться {maxScore.toFixed(1)} б.)
              </span>
            )}
            {syncMaxScore && manualBonusReserve > 0 && (
              <span className="ml-1.5 font-medium text-amber-700">
                (увага: max_score зменшиться з {maxScore.toFixed(1)} до{" "}
                {totalDraftPoints.toFixed(1)} б.)
              </span>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
            <input
              type="checkbox"
              data-testid="rule-sync-max-score-checkbox"
              checked={syncMaxScore}
              onChange={(e) => onSyncMaxScoreChange(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            <span>
              Автоматично синхронізувати <code>max_score</code> із сумою балів
              правил
            </span>
          </label>
        </div>

        <button
          type="submit"
          data-testid="rule-save-button"
          disabled={isSavingRules}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>
            {isSavingRules
              ? "Збереження правил у БД..."
              : "Зберегти правила автоперевірки"}
          </span>
        </button>
      </div>
    </form>
  );
}
