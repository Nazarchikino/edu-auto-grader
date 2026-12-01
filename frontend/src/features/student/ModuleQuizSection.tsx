import type { ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  ListChecks,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  MarkdownRenderer,
  renderInlineMarkdown,
} from "../../components/common/MarkdownRenderer";
import type { ModuleDetailRead } from "../../types/course";
import { formatCountdownMmSs, type ShuffledQuizOption } from "./moduleUtils";
import type { ModuleQuizController } from "./useModuleQuiz";

export interface ModuleQuizSectionProps {
  module: ModuleDetailRead;
  previewMode: boolean;
  hasPractical: boolean;
  quiz: ModuleQuizController;
  onGoToLecture: () => void;
  onGoToPractical: () => void;
}

export function ModuleQuizSection({
  module,
  previewMode,
  hasPractical,
  quiz,
  onGoToLecture,
  onGoToPractical,
}: ModuleQuizSectionProps): ReactElement {
  const {
    selectedAnswers,
    shuffledOptionsMap,
    lastQuizResult,
    quizError,
    cooldownSeconds,
    isQuizOnCooldown,
    isSubmittingQuiz,
    totalQuestions,
    totalBankQuestions,
    isRandomSampleActive,
    hasMultipleChoiceQuestions,
    answeredCount,
    allQuestionsAnswered,
    handleSelectSingleOption,
    handleToggleMultipleOption,
    handleResetQuizSelection,
    handleQuizSubmit,
  } = quiz;

  return (
    <section className="space-y-5 sm:space-y-6" data-testid="module-quiz-section">
      {/* Картка результату останньої спроби (якщо щойно надіслано) */}
      {lastQuizResult !== null && (
        <div
          className={`rounded-2xl border p-4 shadow-xs sm:p-6 ${
            lastQuizResult.passed
              ? "border-emerald-300 bg-emerald-50/80"
              : "border-rose-300 bg-rose-50/80"
          }`}
          role="status"
          data-testid="quiz-result-banner"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              {lastQuizResult.passed ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 sm:h-7 sm:w-7" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600 sm:h-7 sm:w-7" />
              )}
              <div className="min-w-0">
                <h3
                  className={`text-sm font-bold sm:text-base ${
                    lastQuizResult.passed
                      ? "text-emerald-950"
                      : "text-rose-950"
                  }`}
                >
                  {lastQuizResult.passed
                    ? hasPractical
                      ? "Тест-допуск успішно складено! Практичну роботу розблоковано."
                      : "Тест самоперевірки успішно пройдено!"
                    : hasPractical
                      ? "Прохідний поріг (70%) не досягнуто. Спробуйте ще раз."
                      : "Результат нижче 70%. Рекомендуємо повторити лекцію та спробувати ще раз."}
                </h3>
                <p
                  className={`mt-1 text-xs sm:text-sm ${
                    lastQuizResult.passed ? "text-emerald-800" : "text-rose-800"
                  }`}
                >
                  Ваш результат:{" "}
                  <span className="font-bold">
                    {lastQuizResult.score_percent.toFixed(1)}%
                  </span>{" "}
                  ({lastQuizResult.correct_count} правильних відповідей із{" "}
                  {lastQuizResult.total_questions}).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {lastQuizResult.passed && hasPractical && (
                <button
                  type="button"
                  onClick={onGoToPractical}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700"
                >
                  <span>Відкрити практичну роботу</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              {lastQuizResult.passed && !hasPractical && (
                <Link
                  to="/student/courses"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-emerald-700"
                >
                  <span>Повернутися до курсів</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={handleResetQuizSelection}
                disabled={isQuizOnCooldown}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isQuizOnCooldown ? (
                  <>
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                    <span>
                      Доступно через {formatCountdownMmSs(cooldownSeconds)}
                    </span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Пройти ще раз</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:pb-5">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {hasPractical
                ? "Тест-допуск до практичної роботи"
                : "Тест самоперевірки за матеріалами лекції"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {hasPractical ? (
                <>
                  {hasMultipleChoiceQuestions
                    ? "Дайте відповідь на кожне питання (для питань із множинним вибором позначте всі правильні варіанти)."
                    : "Оберіть одну правильну відповідь для кожного питання."}{" "}
                  Прохідний бал для відкриття індивідуального варіанта —{" "}
                  <span className="font-semibold text-slate-900">≥ 70%</span>.
                </>
              ) : (
                <>
                  {hasMultipleChoiceQuestions
                    ? "Дайте відповідь на кожне питання (для питань із множинним вибором позначте всі правильні варіанти), щоб перевірити засвоєння теоретичного матеріалу (цільовий рівень — "
                    : "Оберіть одну правильну відповідь для кожного питання, щоб перевірити засвоєння теоретичного матеріалу (цільовий рівень — "}
                  <span className="font-semibold text-slate-900">≥ 70%</span>).
                </>
              )}
            </p>
            {isRandomSampleActive && (
              <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-800">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                <span>
                  Випадкова вибірка: {totalQuestions} із {totalBankQuestions}{" "}
                  питань банку
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
              <span className="text-slate-500">Відповіли: </span>
              <span className="font-bold text-slate-900">
                {answeredCount} з {totalQuestions}
              </span>
            </div>
            {module.best_quiz_score !== null && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-800">
                Найкращий бал: {module.best_quiz_score.toFixed(0)}%
              </div>
            )}
          </div>
        </div>

        {totalQuestions === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-slate-600">
              {hasPractical
                ? "Для цього модуля тестові питання не налаштовані. Практична робота доступна одразу."
                : "Для цього теоретичного модуля тестові питання ще не налаштовані."}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleQuizSubmit}
            className="mt-5 space-y-5 sm:mt-6 sm:space-y-6"
            data-testid="quiz-form"
          >
            {previewMode && (
              <div
                className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/80 p-3.5 text-xs text-indigo-950"
                role="status"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <div className="min-w-0">
                  <p className="font-bold">
                    У режимі перегляду спроби тесту не зберігаються в журнал
                  </p>
                  <p className="mt-0.5 text-indigo-900">
                    Ви можете локально проклікати варіанти відповідей, щоб
                    перевірити формулювання питань, зображення та перемішування
                    варіантів. Для перегляду стану «заблоковано / відкрито»
                    скористайтеся перемикачем симуляції допуску у верхній
                    панелі.
                  </p>
                </div>
              </div>
            )}

            {!previewMode && isQuizOnCooldown && (
              <div
                className="flex flex-col justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 sm:flex-row sm:items-center"
                role="status"
                data-testid="quiz-cooldown-banner"
              >
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="min-w-0">
                    <p className="font-bold">
                      Тимчасова пауза перед повторною спробою:{" "}
                      <span className="font-mono text-sm text-amber-900">
                        {formatCountdownMmSs(cooldownSeconds)}
                      </span>
                    </p>
                    <p className="mt-0.5 text-amber-800">
                      Повторна спроба буде доступна після завершення таймера.
                      Перечитайте конспект лекції — після розблокування варіанти
                      відповідей перемішаються.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onGoToLecture}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Перечитати лекцію</span>
                </button>
              </div>
            )}

            {quizError !== null && (
              <div
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{quizError}</span>
              </div>
            )}

            <div className="space-y-4 sm:space-y-5">
              {module.quiz_questions.map((question, qIndex) => {
                const isMultiple = question.question_type === "multiple";
                const selectedIndices = selectedAnswers[question.id] ?? [];
                const displayedOptions: ShuffledQuizOption[] =
                  shuffledOptionsMap[question.id] ??
                  question.options.map((text, index) => ({
                    text,
                    originalIndex: index,
                  }));

                return (
                  <fieldset
                    key={question.id}
                    data-testid={`quiz-question-${question.id}`}
                    data-question-index={qIndex}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5"
                  >
                    <legend className="sr-only">Питання {qIndex + 1}</legend>
                    <div className="flex items-start gap-2.5 sm:gap-3">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                        {qIndex + 1}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5 font-medium text-slate-900">
                        <MarkdownRenderer
                          content={question.question_text}
                          compact
                          className="text-slate-900"
                        />
                        {isMultiple && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                            <ListChecks className="h-3.5 w-3.5 shrink-0" />
                            <span>Оберіть усі правильні варіанти</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {displayedOptions.map((option) => {
                        const isSelected = selectedIndices.includes(
                          option.originalIndex
                        );
                        const inputId = `q-${question.id}-opt-${option.originalIndex}`;

                        return (
                          <label
                            key={inputId}
                            htmlFor={inputId}
                            data-testid={`quiz-option-${question.id}-${option.originalIndex}`}
                            className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
                              isSelected
                                ? "border-blue-600 bg-blue-50/90 font-semibold text-blue-950 shadow-2xs"
                                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            <input
                              id={inputId}
                              data-testid={`quiz-option-input-${question.id}-${option.originalIndex}`}
                              type={isMultiple ? "checkbox" : "radio"}
                              name={
                                isMultiple
                                  ? `question-${question.id}-opt-${option.originalIndex}`
                                  : `question-${question.id}`
                              }
                              checked={isSelected}
                              onChange={() =>
                                isMultiple
                                  ? handleToggleMultipleOption(
                                      question.id,
                                      option.originalIndex
                                    )
                                  : handleSelectSingleOption(
                                      question.id,
                                      option.originalIndex
                                    )
                              }
                              className={`h-5 w-5 shrink-0 border-slate-300 text-blue-600 focus:ring-blue-500 sm:h-4 sm:w-4 ${
                                isMultiple ? "rounded" : ""
                              }`}
                            />
                            <span className="min-w-0 break-words leading-snug">
                              {renderInlineMarkdown(option.text, {
                                disableLinks: true,
                              })}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}
            </div>

            <div className="flex flex-col items-stretch justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetQuizSelection}
                  disabled={answeredCount === 0 || isSubmittingQuiz}
                  data-testid="quiz-reset-button"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Очистити вибір
                </button>
                <span className="text-xs font-medium text-slate-600">
                  Відповіли:{" "}
                  <span className="font-bold text-slate-900">
                    {answeredCount} з {totalQuestions}
                  </span>
                </span>
              </div>

              <button
                type="submit"
                data-testid="quiz-submit-button"
                disabled={
                  previewMode ||
                  !allQuestionsAnswered ||
                  isQuizOnCooldown ||
                  isSubmittingQuiz
                }
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {previewMode ? (
                  <>
                    <Eye className="h-4 w-4 shrink-0" />
                    <span>Відправка тесту вимкнена в режимі перегляду</span>
                  </>
                ) : isSubmittingQuiz ? (
                  <>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    <span>Перевірка відповідей...</span>
                  </>
                ) : isQuizOnCooldown ? (
                  <>
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>
                      Надіслати тест ({formatCountdownMmSs(cooldownSeconds)})
                    </span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 shrink-0" />
                    <span>Надіслати тест</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default ModuleQuizSection;
