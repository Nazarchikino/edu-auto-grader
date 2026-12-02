import type { ReactElement } from "react";
import {
  AlertCircle,
  Archive,
  Award,
  CalendarClock,
  CheckCircle2,
  FileDown,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  TableProperties,
  Users,
} from "lucide-react";
import type {
  AcademicGroupRead,
  ExportFormat,
  GroupJournalRead,
} from "../../../types/api";
import type { CourseRead } from "../../../types/course";
import type { JournalStats } from "./groupJournalUtils";

export interface JournalControlsBarProps {
  visibleGroups: readonly AcademicGroupRead[];
  selectedGroup: AcademicGroupRead | null;
  selectedGroupId: string | null;
  showArchivedGroups: boolean;
  archivedGroupsCount: number;
  courses: readonly CourseRead[];
  selectedCourseId: string;
  studentSearch: string;
  onlyPlagiarismRows: boolean;
  journal: GroupJournalRead | undefined;
  journalStats: JournalStats;
  exportingFormat: ExportFormat | null;
  isFetchingJournal: boolean;
  feedbackBanner: { type: "success" | "error"; text: string } | null;
  onSelectGroup: (groupId: string | null) => void;
  onShowArchivedGroupsChange: (checked: boolean) => void;
  onSelectCourse: (courseId: string) => void;
  onStudentSearchChange: (value: string) => void;
  onOnlyPlagiarismChange: (checked: boolean) => void;
  onExportStatement: (format: ExportFormat) => void;
  onRefreshJournal: () => void;
  onOpenDeadlinesModal: () => void;
  onDismissFeedback: () => void;
}

export function JournalControlsBar({
  visibleGroups,
  selectedGroup,
  selectedGroupId,
  showArchivedGroups,
  archivedGroupsCount,
  courses,
  selectedCourseId,
  studentSearch,
  onlyPlagiarismRows,
  journal,
  journalStats,
  exportingFormat,
  isFetchingJournal,
  feedbackBanner,
  onSelectGroup,
  onShowArchivedGroupsChange,
  onSelectCourse,
  onStudentSearchChange,
  onOnlyPlagiarismChange,
  onExportStatement,
  onRefreshJournal,
  onOpenDeadlinesModal,
  onDismissFeedback,
}: JournalControlsBarProps): ReactElement {
  return (
    <div data-testid="journal-controls-bar" className="space-y-6">
      {/* Шапка журналу групи та кнопки експорту відомості (.xlsx / .pdf) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <TableProperties className="h-3.5 w-3.5" />
              Електронний журнал групи • Антиплагіат • Експорт у
              kpefk.lcloud.in.ua
            </div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Зведена відомість успішності та контроль доброчесності
            </h1>
            <p className="max-w-3xl text-sm text-slate-600">
              Переглядайте автоматично виставлені оцінки студентів групи,
              контролюйте збіги SHA-256 та метаданих{" "}
              <code>docProps/core.xml</code>, виконуйте ручне коригування балів
              і завантажуйте відомості у форматах{" "}
              <span className="font-semibold text-slate-800">
                .xlsx та .pdf
              </span>
              .
            </p>
          </div>

          {/* Кнопки експорту .xlsx та .pdf */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="journal-export-xlsx-button"
              disabled={selectedGroupId === null || exportingFormat !== null}
              onClick={() => onExportStatement("xlsx")}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 shadow-2xs transition-colors hover:bg-emerald-100 disabled:opacity-60"
            >
              {exportingFormat === "xlsx" ? (
                <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
              ) : (
                <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
              )}
              <span>Експорт .XLSX</span>
            </button>

            <button
              type="button"
              data-testid="journal-export-pdf-button"
              disabled={selectedGroupId === null || exportingFormat !== null}
              onClick={() => onExportStatement("pdf")}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-slate-800 disabled:opacity-60"
            >
              {exportingFormat === "pdf" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              <span>Експорт .PDF</span>
            </button>

            <button
              type="button"
              onClick={onRefreshJournal}
              disabled={isFetchingJournal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              title="Оновити дані журналу"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetchingJournal ? "animate-spin" : ""}`}
              />
              <span>Оновити</span>
            </button>
          </div>
        </div>

        {/* Повідомлення про результат дії */}
        {feedbackBanner !== null && (
          <div
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
              feedbackBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
            role="status"
          >
            <div className="flex items-center gap-2">
              {feedbackBanner.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span className="font-semibold">{feedbackBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={onDismissFeedback}
              className="text-xs font-bold underline"
            >
              Закрити
            </button>
          </div>
        )}

        {/* 4 KPI-картки групи */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Академічна група</span>
              <Users className="h-4 w-4 text-blue-600" />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <p className="text-2xl font-bold text-slate-900">
                {journal?.group_code ?? selectedGroup?.code ?? "—"}
              </p>
              {selectedGroup?.is_archived && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                  <Archive className="h-3 w-3" />
                  Архів
                </span>
              )}
            </div>
            <p className="mt-1 truncate text-xs text-slate-500">
              Студентів у списку: {journalStats.totalStudents}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Здача практичних робіт</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {journalStats.submittedCells}{" "}
              <span className="text-sm font-normal text-slate-500">
                / {journalStats.totalCells}
              </span>
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700">
              Заповненість відомості: {journalStats.completionPercent}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Середній сумарний бал</span>
              <Award className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {journalStats.avgStudentScore.toFixed(1)}{" "}
              <span className="text-sm font-normal text-slate-500">б.</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Середня сума балів на студента
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Моніторинг антиплагіату</span>
              {journalStats.flaggedCells > 0 ? (
                <ShieldAlert className="h-4 w-4 text-rose-600" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              )}
            </div>
            <p
              className={`mt-2 text-2xl font-bold ${
                journalStats.flaggedCells > 0
                  ? "text-rose-700"
                  : "text-emerald-700"
              }`}
            >
              {journalStats.flaggedCells}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {journalStats.flaggedCells > 0
                ? "Здач із підозрою на плагіат"
                : "Збігів SHA-256 / core.xml немає"}
            </p>
          </div>
        </div>
      </section>

      {/* Панель фільтрів журналу */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            {/* Вибір групи */}
            <div>
              <label
                htmlFor="group-select"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Академічна група
              </label>
              <select
                id="group-select"
                data-testid="journal-group-select"
                value={selectedGroupId ?? ""}
                onChange={(e) => onSelectGroup(e.target.value || null)}
                className="mt-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                {visibleGroups.length === 0 ? (
                  <option value="">Активних груп немає</option>
                ) : (
                  visibleGroups.map((grp) => (
                    <option key={grp.id} value={grp.id}>
                      {grp.code} — {grp.specialty} ({grp.course_year} курс)
                      {grp.is_archived ? " • Архів" : ""}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="self-end">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <input
                  type="checkbox"
                  data-testid="journal-show-archived-checkbox"
                  checked={showArchivedGroups}
                  onChange={(e) => onShowArchivedGroupsChange(e.target.checked)}
                  className="h-4 w-4 rounded accent-slate-700"
                />
                <Archive className="h-3.5 w-3.5 text-slate-500" />
                <span>
                  Показувати архівні групи
                  {archivedGroupsCount > 0 ? ` (${archivedGroupsCount})` : ""}
                </span>
              </label>
            </div>

            {/* Фільтр за навчальним курсом */}
            <div>
              <label
                htmlFor="course-filter-select"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Навчальна дисципліна
              </label>
              <select
                id="course-filter-select"
                data-testid="journal-course-select"
                value={selectedCourseId}
                onChange={(e) => onSelectCourse(e.target.value)}
                className="mt-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="all">Усі дисципліни (Зведена відомість)</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Кнопка налаштування дедлайнів для обраної групи та курсу */}
            <div className="self-end">
              <button
                type="button"
                data-testid="journal-deadlines-button"
                disabled={
                  selectedGroupId === null || selectedCourseId === "all"
                }
                onClick={onOpenDeadlinesModal}
                title={
                  selectedCourseId === "all"
                    ? "Оберіть конкретну навчальну дисципліну, щоб налаштувати дедлайни групи"
                    : "Налаштувати дати відкриття, дедлайни та ліміт спроб для обраної групи"
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 shadow-2xs transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
              >
                <CalendarClock className="h-4 w-4" />
                <span>Дедлайни групи</span>
              </button>
            </div>
          </div>

          {/* Пошук студента та прапорець плагіату */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => onStudentSearchChange(e.target.value)}
                placeholder="Пошук за ПІБ або № у списку..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <input
                type="checkbox"
                checked={onlyPlagiarismRows}
                onChange={(e) => onOnlyPlagiarismChange(e.target.checked)}
                className="h-4 w-4 rounded accent-rose-600"
              />
              <span>Лише підозра на плагіат</span>
            </label>
          </div>
        </div>
      </section>
    </div>
  );
}
