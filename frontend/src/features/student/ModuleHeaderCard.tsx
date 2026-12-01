import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileCode2,
  HelpCircle,
  Lock,
  Unlock,
} from "lucide-react";
import type { ModuleDetailRead } from "../../types/course";
import type { ModuleSectionTab } from "./moduleUtils";

export interface ModuleHeaderCardProps {
  module: ModuleDetailRead;
  previewMode: boolean;
  backLinkTo: string;
  backLinkLabel: string;
  hasPractical: boolean;
  effectiveQuizPassed: boolean;
  effectivePracticalUnlocked: boolean;
  activeTab: ModuleSectionTab;
  totalQuestions: number;
  totalBankQuestions: number;
  isRandomSampleActive: boolean;
  onSelectTab: (tab: ModuleSectionTab) => void;
}

export function ModuleHeaderCard({
  module,
  previewMode,
  backLinkTo,
  backLinkLabel,
  hasPractical,
  effectiveQuizPassed,
  effectivePracticalUnlocked,
  activeTab,
  totalQuestions,
  totalBankQuestions,
  isRandomSampleActive,
  onSelectTab,
}: ModuleHeaderCardProps): ReactElement {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={backLinkTo}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>{backLinkLabel}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {effectiveQuizPassed ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              {hasPractical
                ? "Тест-допуск складено"
                : "Тест самоперевірки пройдено"}
              {!previewMode && module.best_quiz_score !== null
                ? ` (${module.best_quiz_score.toFixed(0)}%)`
                : ""}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              <HelpCircle className="h-3.5 w-3.5 shrink-0" />
              {hasPractical
                ? "Тест-допуск: потрібен результат ≥ 70%"
                : "Тест самоперевірки: рекомендовано ≥ 70%"}
              {!previewMode && module.best_quiz_score !== null
                ? ` (найкращий: ${module.best_quiz_score.toFixed(0)}%)`
                : ""}
            </span>
          )}

          {hasPractical ? (
            effectivePracticalUnlocked ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <Unlock className="h-3.5 w-3.5 shrink-0" />
                Практична робота відкрита
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                Практична заблокована
              </span>
            )
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              Теоретичний модуль
            </span>
          )}
        </div>
      </div>

      <div className="mt-4">
        <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
          Тема №{module.order_index}
        </span>
        <h1 className="mt-2 break-words text-lg font-bold text-slate-900 sm:text-2xl">
          {module.title}
        </h1>
      </div>

      <div
        className={`mt-5 grid grid-cols-1 gap-2 border-t border-slate-100 pt-4 sm:mt-6 ${
          hasPractical ? "sm:grid-cols-3" : "sm:grid-cols-2"
        }`}
        role="tablist"
        aria-label="Етапи навчального модуля"
      >
        <button
          type="button"
          role="tab"
          data-testid="module-tab-lecture"
          aria-selected={activeTab === "lecture"}
          onClick={() => onSelectTab("lecture")}
          className={`flex min-h-[56px] items-center gap-3 rounded-xl border p-3 text-left transition-colors sm:p-3.5 ${
            activeTab === "lecture"
              ? "border-blue-600 bg-blue-50/70 text-blue-900"
              : "border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              activeTab === "lecture"
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Крок 1
            </p>
            <p className="truncate text-sm font-semibold">Теоретична лекція</p>
          </div>
        </button>

        <button
          type="button"
          role="tab"
          data-testid="module-tab-quiz"
          aria-selected={activeTab === "quiz"}
          onClick={() => onSelectTab("quiz")}
          className={`flex min-h-[56px] items-center gap-3 rounded-xl border p-3 text-left transition-colors sm:p-3.5 ${
            activeTab === "quiz"
              ? "border-blue-600 bg-blue-50/70 text-blue-900"
              : "border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              activeTab === "quiz"
                ? "bg-blue-600 text-white"
                : effectiveQuizPassed
                  ? "bg-emerald-100 text-emerald-700"
                  : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Крок 2 •{" "}
              {isRandomSampleActive
                ? `${totalQuestions} із ${totalBankQuestions} питань`
                : `${totalQuestions} питань`}
            </p>
            <p className="truncate text-sm font-semibold">
              {hasPractical ? "Тест-допуск (≥ 70%)" : "Тест самоперевірки"}
            </p>
          </div>
        </button>

        {hasPractical && (
          <button
            type="button"
            role="tab"
            data-testid="module-tab-practical"
            aria-selected={activeTab === "practical"}
            onClick={() => onSelectTab("practical")}
            className={`flex min-h-[56px] items-center gap-3 rounded-xl border p-3 text-left transition-colors sm:p-3.5 ${
              activeTab === "practical"
                ? "border-blue-600 bg-blue-50/70 text-blue-900"
                : "border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                activeTab === "practical"
                  ? "bg-blue-600 text-white"
                  : effectivePracticalUnlocked
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-slate-200 text-slate-500"
              }`}
            >
              {effectivePracticalUnlocked ? (
                <FileCode2 className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Крок 3 •{" "}
                {effectivePracticalUnlocked ? "Розблоковано" : "Заблоковано"}
              </p>
              <p className="truncate text-sm font-semibold">Практична робота</p>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}

export default ModuleHeaderCard;
