import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Code2,
  Database,
  Eye,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Info,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { extractApiErrorMessage } from "../../context/AuthContext";
import { RuleDryRunPanel } from "../../features/teacher/rule-builder/RuleDryRunPanel";
import { RuleListEditor } from "../../features/teacher/rule-builder/RuleListEditor";
import { FORMAT_BADGE_CONFIG } from "../../features/teacher/rule-builder/ruleBuilderUtils";
import { useRuleBuilder } from "../../features/teacher/rule-builder/useRuleBuilder";
import type { PracticalFormat } from "../../types/grading";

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

export function RuleBuilderPage(): ReactElement {
  const rb = useRuleBuilder();

  if (rb.isLoadingCourses) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
        <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          Завантаження візуального редактора правил автоперевірки...
        </p>
      </div>
    );
  }

  if (rb.isCoursesError) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          Не вдалося завантажити перелік практичних робіт
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          {extractApiErrorMessage(
            rb.coursesError,
            "Сталася помилка під час завантаження курсів."
          )}
        </p>
        <button
          type="button"
          onClick={() => void rb.refetchCourses()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4" />
          Спробувати знову
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Шапка візуального конструктора правил */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Ядро детермінованої автоперевірки • JSONB Конструктор правил
            </div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Візуальний редактор критеріїв оцінювання практичних робіт
            </h1>
            <p className="max-w-3xl text-sm text-slate-600">
              Налаштовуйте декларативні правила перевірки документів{" "}
              <span className="font-semibold text-slate-800">
                Word (<code>.docx</code>), Excel (<code>.xlsx</code>), Access (
                <code>.accdb</code>) та HTML5 DOM
              </span>{" "}
              із зазначенням цільового селектора/комірки, очікуваного еталона та
              ваги в балах.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {rb.activeCatalogEntry !== null && (
              <Link
                to={`/teacher/courses/${rb.activeCatalogEntry.courseId}/modules/${rb.activeCatalogEntry.moduleId}/preview`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <Eye className="h-4 w-4 text-emerald-600" />
                <span>Очима студента</span>
              </Link>
            )}

            <Link
              to="/teacher/courses"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <BookOpenCheck className="h-4 w-4 text-blue-600" />
              <span>До конструктора курсів</span>
            </Link>

            <button
              type="button"
              onClick={() => rb.setShowJsonInspector((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                rb.showJsonInspector
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <FileCode2 className="h-4 w-4" />
              <span>
                {rb.showJsonInspector ? "Сховати JSONB" : "Інспектор JSONB"}
              </span>
            </button>
          </div>
        </div>

        {/* Повідомлення про збереження або помилку */}
        {rb.feedbackBanner !== null && (
          <div
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
              rb.feedbackBanner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
            role="status"
          >
            <div className="flex items-center gap-2">
              {rb.feedbackBanner.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span className="font-semibold">{rb.feedbackBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => rb.setFeedbackBanner(null)}
              className="text-xs font-bold underline"
            >
              Закрити
            </button>
          </div>
        )}

        {/* Вибір практичної роботи */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {rb.practicalCatalog.map((entry) => {
            const isSelected = entry.practicalId === rb.selectedPracticalId;
            const fmtMeta = FORMAT_BADGE_CONFIG[entry.practicalFormat];

            return (
              <button
                key={entry.practicalId}
                type="button"
                onClick={() => rb.handleSelectPractical(entry.practicalId)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/50 shadow-xs ring-1 ring-blue-600"
                    : "border-slate-200 bg-slate-50/60 hover:border-blue-300 hover:bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${fmtMeta.badgeClass}`}
                    >
                      {renderFormatIcon(entry.practicalFormat)}
                      <span>.{entry.practicalFormat}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      Тема №{entry.moduleOrderIndex}
                    </span>
                  </div>
                  <h2 className="mt-2 line-clamp-2 text-sm font-bold text-slate-900">
                    {entry.moduleTitle}
                  </h2>
                  {entry.needsRulesReview && (
                    <span
                      title="Стартові правила потребують перевірки викладачем або додаткової ручної оцінки"
                      className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                    >
                      <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600" />
                      <span>Потребує перевірки</span>
                    </span>
                  )}
                </div>
                <p className="mt-2 truncate text-[11px] text-slate-500">
                  {entry.courseTitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {rb.selectedPracticalId === null ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <Info className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Практичні роботи відсутні
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Створіть практичну роботу в конструкторі курсів, щоб налаштувати для
            неї критерії автоперевірки.
          </p>
        </div>
      ) : rb.isLoadingPractical ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="mt-2.5 text-xs font-medium text-slate-600">
            Завантаження правил практичної роботи...
          </p>
        </div>
      ) : rb.isPracticalError || rb.practicalDetail === undefined ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-xs">
          <p className="text-sm font-semibold text-rose-700">
            {extractApiErrorMessage(
              rb.practicalError,
              "Не вдалося завантажити дані практичної роботи."
            )}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <RuleListEditor
            practicalDetail={rb.practicalDetail}
            activeFormat={rb.activeFormat}
            rulesDraft={rb.rulesDraft}
            recommendedRuleSpecs={rb.recommendedRuleSpecs}
            totalDraftPoints={rb.totalDraftPoints}
            maxScore={rb.maxScore}
            isPointsBalanced={rb.isPointsBalanced}
            isOverMaxScore={rb.isOverMaxScore}
            manualBonusReserve={rb.manualBonusReserve}
            syncMaxScore={rb.syncMaxScore}
            showJsonInspector={rb.showJsonInspector}
            rawJsonInput={rb.rawJsonInput}
            isSavingRules={rb.isSavingRules}
            isSyncingMaxScore={rb.isSyncingMaxScore}
            onSyncMaxScoreChange={rb.setSyncMaxScore}
            onRawJsonInputChange={rb.setRawJsonInput}
            onApplyRawJson={rb.handleApplyRawJson}
            onSyncMaxScoreNow={rb.handleSyncMaxScoreNow}
            onAddRuleFromSpec={rb.handleAddRuleFromSpec}
            onAddDefaultRule={rb.handleAddDefaultRule}
            onResetDraft={() =>
              rb.setRulesDraft(rb.practicalDetail?.grading_rules ?? [])
            }
            onMoveRule={rb.handleMoveRule}
            onDuplicateRule={rb.handleDuplicateRule}
            onDeleteRule={rb.handleDeleteRule}
            onUpdateRule={rb.handleUpdateRule}
            onChangeRuleType={rb.handleChangeRuleType}
            onSaveRules={rb.handleSaveRules}
          />

          <RuleDryRunPanel
            key={rb.practicalDetail.id}
            practicalDetail={rb.practicalDetail}
            activeCatalogEntry={rb.activeCatalogEntry}
            activeFormat={rb.activeFormat}
            rulesDraft={rb.rulesDraft}
          />
        </div>
      )}
    </div>
  );
}

export default RuleBuilderPage;
