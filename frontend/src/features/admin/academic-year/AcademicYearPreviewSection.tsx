import type { ReactElement } from "react";
import { ArrowRight } from "lucide-react";
import type { AcademicYearPreviewRead } from "../../../types/api";

export interface AcademicYearPreviewSectionProps {
  preview: AcademicYearPreviewRead;
}

export function AcademicYearPreviewSection({
  preview,
}: AcademicYearPreviewSectionProps): ReactElement {
  return (
    <section
      data-testid="academic-year-preview-section"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
          1
        </span>
        <h2 className="text-base font-bold text-slate-900">
          Огляд плану архівації та переведення академічних груп
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Таблиця випускних груп 4-го курсу */}
        <div className="overflow-hidden rounded-xl border border-amber-200">
          <div className="border-b border-amber-200 bg-amber-50/70 px-4 py-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Випускні групи 4-го курсу → Архів (
              {preview.graduating_groups.length})
            </h3>
          </div>
          {preview.graduating_groups.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-slate-500">
              Активних груп 4-го курсу наразі немає.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                  <tr>
                    <th className="px-3.5 py-2.5">Група</th>
                    <th className="px-3.5 py-2.5 text-center">Студентів</th>
                    <th className="px-3.5 py-2.5 text-center">Здач</th>
                    <th className="px-3.5 py-2.5 text-center">Файлів</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {preview.graduating_groups.map((grp) => (
                    <tr key={grp.id}>
                      <td className="px-3.5 py-2.5">
                        <p className="font-bold text-slate-900">{grp.name}</p>
                        <p className="max-w-[200px] truncate text-[11px] text-slate-500">
                          {grp.specialty}
                        </p>
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-semibold text-slate-700">
                        {grp.student_count}
                      </td>
                      <td className="px-3.5 py-2.5 text-center text-slate-600">
                        {grp.submissions_count}
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-semibold text-amber-800">
                        {grp.files_count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Таблиця груп 1–3 курсів */}
        <div className="overflow-hidden rounded-xl border border-blue-200">
          <div className="border-b border-blue-200 bg-blue-50/70 px-4 py-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Активні групи 1–3 курсів → Переведення (
              {preview.promoting_groups.length})
            </h3>
          </div>
          {preview.promoting_groups.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-slate-500">
              Активних груп 1–3 курсів наразі немає.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                  <tr>
                    <th className="px-3.5 py-2.5">Група</th>
                    <th className="px-3.5 py-2.5 text-center">Перехід</th>
                    <th className="px-3.5 py-2.5 text-center">Студентів</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {preview.promoting_groups.map((grp) => (
                    <tr key={grp.id}>
                      <td className="px-3.5 py-2.5">
                        <p className="font-bold text-slate-900">{grp.name}</p>
                        <p className="max-w-[200px] truncate text-[11px] text-slate-500">
                          {grp.specialty}
                        </p>
                      </td>
                      <td className="px-3.5 py-2.5 text-center">
                        <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-bold text-blue-700">
                          {grp.current_course_year}
                          <ArrowRight className="h-3 w-3" />
                          {grp.next_course_year} курс
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-semibold text-slate-700">
                        {grp.student_count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
