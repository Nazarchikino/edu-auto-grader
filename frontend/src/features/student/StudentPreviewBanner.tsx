import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, FlaskConical, Lock, Unlock } from "lucide-react";

export interface StudentPreviewBannerProps {
  teacherEditorReturnTo: string;
  hasPractical: boolean;
  previewVariant: number;
  totalVariants: number;
  simulateQuizPassed: boolean;
  onChangePreviewVariant: (nextVariant: number) => void;
  onChangeSimulateQuizPassed: (passed: boolean) => void;
}

export function StudentPreviewBanner({
  teacherEditorReturnTo,
  hasPractical,
  previewVariant,
  totalVariants,
  simulateQuizPassed,
  onChangePreviewVariant,
  onChangeSimulateQuizPassed,
}: StudentPreviewBannerProps): ReactElement {
  return (
    <div
      className="rounded-2xl border border-indigo-400/50 bg-slate-900 p-4 text-white shadow-md sm:p-5"
      role="region"
      aria-label="Панель керування режимом попереднього перегляду очима студента"
      data-testid="student-preview-banner"
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-xs">
            <Eye className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-white sm:text-base">
                Режим попереднього перегляду очима студента
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                <FlaskConical className="h-3 w-3 shrink-0" />
                Dry-Run / Без запису в журнал
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-300">
              Перевіряйте відображення лекції, ілюстрацій, тесту-допуску,
              індивідуальних варіантів, україномовних критеріїв та 12-бальної
              шкали без створення студентського акаунта.
            </p>
          </div>
        </div>

        <Link
          to={teacherEditorReturnTo}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-slate-500 hover:bg-slate-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Повернутися до редактора курсу</span>
        </Link>
      </div>

      <div className="mt-4 flex flex-col flex-wrap gap-3 border-t border-slate-800 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        {hasPractical && (
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="preview-variant-select"
              className="text-xs font-semibold text-slate-200"
            >
              Варіант студента:
            </label>
            <select
              id="preview-variant-select"
              value={Math.min(previewVariant, totalVariants)}
              onChange={(event) => {
                const nextVariant = Number(event.target.value) || 1;
                onChangePreviewVariant(nextVariant);
              }}
              className="min-h-[40px] rounded-xl border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white focus:border-indigo-400 focus:outline-none"
            >
              {Array.from({ length: totalVariants }, (_, idx) => {
                const num = idx + 1;
                return (
                  <option key={num} value={num}>
                    Варіант {num} із {totalVariants}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-300">
            Симуляція допуску:
          </span>
          <div
            className="inline-flex flex-wrap rounded-xl border border-slate-700 bg-slate-800 p-0.5"
            role="group"
            aria-label="Симуляція статусу тесту-допуску"
          >
            <button
              type="button"
              onClick={() => onChangeSimulateQuizPassed(false)}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                !simulateQuizPassed
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Lock className="h-3 w-3 shrink-0" />
              <span>Тест ще не складено (заблоковано)</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeSimulateQuizPassed(true)}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                simulateQuizPassed
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Unlock className="h-3 w-3 shrink-0" />
              <span>Тест складено (доступ відкрито)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentPreviewBanner;
