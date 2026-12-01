import type { ReactElement } from "react";
import { AlertTriangle, Archive, Clock, Lock } from "lucide-react";
import { PlagiarismBadge } from "../../../components/grading/PlagiarismBadge";
import type {
  AcademicGroupRead,
  GroupJournalRead,
  GroupJournalRow,
} from "../../../types/api";
import {
  COURSE_SLUG_BADGES,
  formatCompactPoints,
  formatShortDate,
  getJournalCellScoreClasses,
  type PracticalColumnMeta,
} from "./groupJournalUtils";

export interface JournalMatrixTableProps {
  journal: GroupJournalRead;
  selectedGroup: AcademicGroupRead | null;
  practicalColumnIds: readonly string[];
  practicalMetaMap: Record<string, PracticalColumnMeta>;
  filteredRows: readonly GroupJournalRow[];
  selectedSubmissionId: string | null;
  onSelectSubmission: (submissionId: string | null) => void;
}

export function JournalMatrixTable({
  journal,
  selectedGroup,
  practicalColumnIds,
  practicalMetaMap,
  filteredRows,
  selectedSubmissionId,
  onSelectSubmission,
}: JournalMatrixTableProps): ReactElement {
  return (
    <section
      data-testid="journal-matrix-table"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Відомість групи {journal.group_code} ({journal.specialty})
            </h2>
            {selectedGroup?.is_archived && (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                <Archive className="h-3 w-3" />
                Архів
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Натисніть на клітинку з оцінкою, щоб відкрити звіт автоперевірки,
            перевірити антиплагіат або вручну скоригувати бал.
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Показано студентів: {filteredRows.length} із {journal.rows.length}
        </span>
      </div>

      <div className="relative isolate max-h-[70vh] overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-left text-xs">
          <thead>
            <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <th className="sticky top-0 left-0 z-30 min-w-[230px] max-w-[280px] border-b border-r border-slate-200 bg-slate-50 px-4 py-3 text-left shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)]">
                № / ПІБ студента
              </th>
              {practicalColumnIds.map((pracId, idx) => {
                const meta = practicalMetaMap[pracId];
                const slugBadge =
                  meta !== undefined
                    ? COURSE_SLUG_BADGES[meta.courseSlug]
                    : null;

                return (
                  <th
                    key={pracId}
                    className="sticky top-0 z-20 min-w-[160px] border-b border-r border-slate-200 bg-slate-50 px-3.5 py-3 text-left"
                  >
                    <div className="flex items-center justify-between gap-1">
                      {slugBadge !== null ? (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${slugBadge.badgeClass}`}
                        >
                          {slugBadge.shortLabel}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">
                          ПР №{idx + 1}
                        </span>
                      )}
                      <div className="flex items-center gap-1.5">
                        {meta !== undefined && (
                          <span className="font-mono text-[10px] font-semibold normal-case text-slate-500">
                            /{formatCompactPoints(meta.maxScore)} б.
                          </span>
                        )}
                        {meta?.formatType !== null &&
                          meta?.formatType !== undefined && (
                            <span className="font-mono text-[10px] lowercase text-slate-400">
                              .{meta.formatType}
                            </span>
                          )}
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-1 font-bold normal-case text-slate-800">
                      {meta?.moduleTitle ?? `Практична №${idx + 1}`}
                    </p>
                    {meta?.needsRulesReview && (
                      <span
                        title="Потребує перевірки правил / ручного дооцінювання"
                        className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold normal-case text-amber-800"
                      >
                        <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600" />
                        <span>Потребує дооцінювання</span>
                      </span>
                    )}
                  </th>
                );
              })}
              <th className="sticky top-0 z-20 w-36 min-w-[9rem] border-b border-slate-200 bg-slate-50 px-4 py-3 text-center">
                Антиплагіат
              </th>
              <th className="sticky top-0 right-0 z-30 w-28 min-w-[7rem] border-b border-l border-slate-200 bg-slate-50 px-4 py-3 text-center shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.08)]">
                Сума балів
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={practicalColumnIds.length + 3}
                  className="bg-white px-6 py-10 text-center text-xs text-slate-500"
                >
                  Студентів за обраними критеріями пошуку не знайдено.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => {
                const rowFlaggedCell = row.cells.find(
                  (c) => c.is_plagiarism_flagged
                );
                const isRowFlagged = rowFlaggedCell !== undefined;
                const hasAnySubmission = row.cells.some(
                  (c) => c.submission_id !== null
                );
                const rowSurfaceClass = isRowFlagged
                  ? "bg-rose-50 group-hover:bg-rose-100"
                  : "bg-white group-hover:bg-slate-50";

                return (
                  <tr
                    key={row.student_id}
                    className={`group transition-colors ${
                      isRowFlagged
                        ? "bg-rose-50 hover:bg-rose-100"
                        : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <td
                      className={`sticky left-0 z-10 min-w-[230px] max-w-[280px] border-b border-r border-slate-200 px-4 py-3 align-middle shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] transition-colors group-last:border-b-0 ${rowSurfaceClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-6 min-w-[1.75rem] shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-100 px-1.5 font-mono text-[11px] font-bold text-slate-700">
                          {row.list_number ?? "—"}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">
                            {row.student_full_name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Варіант за списком: №{row.list_number ?? 1}
                          </p>
                        </div>
                      </div>
                    </td>

                    {row.cells.map((cell, cellIdx) => {
                      const isLastPracticalCell =
                        cellIdx === row.cells.length - 1;
                      const isSelectedCell =
                        cell.submission_id !== null &&
                        cell.submission_id === selectedSubmissionId;
                      const cellMaxScore =
                        practicalMetaMap[cell.practical_id]?.maxScore ?? 12;
                      const isManuallyAdjusted =
                        cell.final_score !== null &&
                        cell.auto_score !== null &&
                        Math.abs(cell.final_score - cell.auto_score) >= 0.01;
                      const isCreativeBonusAdded =
                        cell.final_score !== null &&
                        cell.auto_score !== null &&
                        cell.final_score - cell.auto_score >= 0.01;
                      const scoreTone =
                        cell.final_score !== null
                          ? getJournalCellScoreClasses(
                              cell.final_score,
                              cellMaxScore
                            )
                          : null;

                      return (
                        <td
                          key={cell.practical_id}
                          className={`border-b border-b-slate-200 border-r px-3 py-2.5 align-middle group-last:border-b-0 ${
                            isLastPracticalCell
                              ? "border-r-slate-200"
                              : "border-r-slate-100"
                          }`}
                        >
                          {cell.submission_id === null ? (
                            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-center text-[11px] text-slate-400">
                              Не здано
                            </div>
                          ) : (
                            <button
                              type="button"
                              data-testid={`journal-submission-cell-${cell.submission_id}`}
                              onClick={() =>
                                onSelectSubmission(cell.submission_id)
                              }
                              className={`w-full rounded-xl border p-2.5 text-left transition-all ${
                                isSelectedCell
                                  ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600"
                                  : cell.is_plagiarism_flagged
                                    ? "border-rose-300 bg-rose-50/70 hover:border-rose-400"
                                    : (scoreTone?.cellAccentClass ??
                                      "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50")
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={`font-mono text-sm font-extrabold ${
                                    cell.is_plagiarism_flagged
                                      ? "text-rose-800"
                                      : (scoreTone?.scoreTextClass ??
                                        "text-slate-900")
                                  }`}
                                >
                                  {cell.final_score?.toFixed(1) ?? "0.0"}{" "}
                                  <span className="text-[10px] font-normal text-slate-500">
                                    / {formatCompactPoints(cellMaxScore)}
                                  </span>
                                </span>
                                <div className="flex items-center gap-1">
                                  {cell.is_late && (
                                    <span
                                      title="Здано із запізненням (після м'якого дедлайну)"
                                      className="inline-flex items-center gap-0.5 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800"
                                    >
                                      <Clock className="h-3 w-3 shrink-0 text-amber-600" />
                                      <span>Запізн.</span>
                                    </span>
                                  )}
                                  {cell.is_resubmission_locked && (
                                    <span
                                      title="Оцінку затверджено викладачем — повторну здачу заблоковано"
                                      className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-slate-100 p-0.5 text-slate-700"
                                    >
                                      <Lock className="h-3 w-3 shrink-0" />
                                    </span>
                                  )}
                                  <PlagiarismBadge
                                    isFlagged={cell.is_plagiarism_flagged}
                                    reason={cell.plagiarism_reason}
                                    variant="compact"
                                  />
                                </div>
                              </div>

                              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                                {isCreativeBonusAdded &&
                                cell.final_score !== null &&
                                cell.auto_score !== null ? (
                                  <span className="font-semibold text-indigo-700">
                                    +
                                    {formatCompactPoints(
                                      cell.final_score - cell.auto_score
                                    )}{" "}
                                    творч.
                                  </span>
                                ) : isManuallyAdjusted ? (
                                  <span className="font-semibold text-amber-700">
                                    Авто: {cell.auto_score?.toFixed(1)}
                                  </span>
                                ) : (
                                  <span>Автобал</span>
                                )}
                                <span>
                                  {formatShortDate(cell.submitted_at)}
                                </span>
                              </div>
                            </button>
                          )}
                        </td>
                      );
                    })}

                    <td className="w-36 min-w-[9rem] border-b border-slate-200 px-4 py-3 text-center align-middle group-last:border-b-0">
                      {rowFlaggedCell !== undefined ? (
                        <PlagiarismBadge
                          isFlagged={true}
                          reason={rowFlaggedCell.plagiarism_reason}
                          variant="pill"
                        />
                      ) : hasAnySubmission ? (
                        <PlagiarismBadge isFlagged={false} variant="pill" />
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Немає здач
                        </span>
                      )}
                    </td>

                    <td
                      className={`sticky right-0 z-10 w-28 min-w-[7rem] border-b border-l border-slate-200 px-4 py-3 text-center align-middle shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.08)] transition-colors group-last:border-b-0 ${rowSurfaceClass}`}
                    >
                      <span className="inline-flex items-center rounded-xl bg-slate-900 px-3 py-1 font-mono text-xs font-bold text-white">
                        {row.total_score.toFixed(1)}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
