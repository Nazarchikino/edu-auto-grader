import type { ReactElement } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { MarkdownRenderer } from "../../components/common/MarkdownRenderer";

export interface ModuleLectureSectionProps {
  lectureContent: string;
  hasPractical: boolean;
  onGoToQuiz: () => void;
}

export function ModuleLectureSection({
  lectureContent,
  hasPractical,
  onGoToQuiz,
}: ModuleLectureSectionProps): ReactElement {
  return (
    <section
      className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:p-8"
      data-testid="module-lecture-section"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 sm:mb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>Лекційний конспект модуля</span>
        </div>
        <span className="text-xs text-slate-500">
          {hasPractical
            ? "Ознайомтеся з матеріалом перед складанням тесту-допуску"
            : "Ознайомтеся з теоретичним матеріалом та перевірте знання у тесті самоперевірки"}
        </span>
      </div>

      <MarkdownRenderer
        content={lectureContent}
        emptyFallback="Текст лекції для цього модуля ще не додано."
      />

      <div className="mt-6 flex flex-col items-stretch justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4 sm:mt-8 sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900">
            Готові перевірити засвоєння теорії?
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
            {hasPractical
              ? "Для отримання індивідуального варіанта практичної роботи необхідно набрати щонайменше 70% у тесті-допуску."
              : "Цей модуль є теоретичним і не передбачає практичної роботи. Пройдіть тест самоперевірки (рекомендовано ≥ 70%), щоб закріпити знання."}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToQuiz}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-blue-700 sm:w-auto"
        >
          <span>
            {hasPractical
              ? "Перейти до тесту-допуску"
              : "Перейти до тесту самоперевірки"}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </section>
  );
}

export default ModuleLectureSection;
