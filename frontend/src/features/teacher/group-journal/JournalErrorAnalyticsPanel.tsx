import type { ReactElement } from "react";
import { BarChart3, Download } from "lucide-react";
import type { CriterionErrorStat } from "../../../types/api";

export interface JournalErrorAnalyticsPanelProps {
  groupCode: string;
  errorStats: readonly CriterionErrorStat[];
  isExporting: boolean;
  onExportXlsx: () => void;
}

export function JournalErrorAnalyticsPanel({
  groupCode,
  errorStats,
  isExporting,
  onExportXlsx,
}: JournalErrorAnalyticsPanelProps): ReactElement {
  return (
    <section
      data-testid="journal-error-analytics-panel"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <span>Аналітика типових помилок студентів групи по критеріях</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Рейтинг правил автоперевірки з найвищим відсотком невиконання серед
            усіх здач групи {groupCode}.
          </p>
        </div>

        <button
          type="button"
          disabled={isExporting}
          onClick={onExportXlsx}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Download className="h-3.5 w-3.5 text-blue-600" />
          <span>Вивантажити аналітику в .XLSX</span>
        </button>
      </div>

      {errorStats.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">
          Для обраної групи ще немає достатньої кількості здач для побудови
          статистики помилок.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {errorStats.map((stat) => {
            const isHighFailure = stat.failure_rate_percent >= 50;

            return (
              <div
                key={stat.rule_id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800">
                      {stat.rule_id}
                    </span>
                    <h3 className="mt-1 text-xs font-bold text-slate-900">
                      {stat.description}
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                      isHighFailure
                        ? "bg-rose-100 text-rose-800"
                        : stat.failure_rate_percent > 0
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {stat.failure_rate_percent.toFixed(1)}% помилок
                  </span>
                </div>

                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full transition-all ${
                      isHighFailure
                        ? "bg-rose-500"
                        : stat.failure_rate_percent > 0
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                    }`}
                    style={{
                      width: `${Math.min(100, stat.failure_rate_percent)}%`,
                    }}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    Провалено спроб:{" "}
                    <strong className="text-slate-700">
                      {stat.failure_count}
                    </strong>
                  </span>
                  <span>
                    Усього перевірок:{" "}
                    <strong className="text-slate-700">
                      {stat.total_attempts}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
