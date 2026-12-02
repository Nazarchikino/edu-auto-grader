import type { ReactElement } from "react";
import { CheckCircle2 } from "lucide-react";
import type { AcademicYearRolloverResult } from "../../../types/api";

export interface AcademicYearResultCardProps {
  rolloverResult: AcademicYearRolloverResult;
}

export function AcademicYearResultCard({
  rolloverResult,
}: AcademicYearResultCardProps): ReactElement {
  return (
    <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-xs">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
        <div className="space-y-3">
          <div>
            <h2 className="text-base font-bold text-emerald-950">
              Перехід навчального року успішно виконано
            </h2>
            <p className="mt-0.5 text-xs text-emerald-800">
              Подію зафіксовано в журналі аудиту (
              <code>academic_year.rollover</code>). Оцінки, звіти автоперевірки
              та історія антиплагіату збережені в базі даних.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-slate-500">
                Архівовано випускних груп
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {rolloverResult.archived_groups_count}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-slate-500">
                Переведено груп (+1 курс)
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {rolloverResult.promoted_groups_count}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-slate-500">
                Видалено файлів із диска
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {rolloverResult.cleaned_files_count}
              </p>
            </div>
          </div>

          {rolloverResult.archived_group_names.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-emerald-900">
                Архівовані групи:
              </span>
              {rolloverResult.archived_group_names.map((name) => (
                <span
                  key={name}
                  className="rounded-md border border-emerald-300 bg-white px-2 py-0.5 font-semibold text-emerald-800"
                >
                  {name}
                </span>
              ))}
            </div>
          )}

          {rolloverResult.promoted_group_names.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-emerald-900">
                Переведені групи:
              </span>
              {rolloverResult.promoted_group_names.map((name) => (
                <span
                  key={name}
                  className="rounded-md border border-blue-200 bg-white px-2 py-0.5 font-semibold text-blue-800"
                >
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
