import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Eye,
  Plus,
  Trash2,
} from "lucide-react";
import type { CourseRead, ModuleCreate } from "../../../types/course";
import {
  parseOptionalQuizSampleSize,
  type CourseDeleteTarget,
  type FeedbackBanner,
} from "./courseEditorUtils";

export interface CourseModulesSidebarProps {
  activeCourse: CourseRead;
  selectedModuleId: string | null;
  isCreatingModule: boolean;
  isReorderingModules: boolean;
  onSelectModule: (moduleId: string) => void;
  onCreateModule: (payload: ModuleCreate, onCreated?: () => void) => void;
  onMoveModule: (index: number, direction: -1 | 1) => void;
  onOpenDeleteModal: (target: CourseDeleteTarget) => void;
  onFeedback: (banner: FeedbackBanner) => void;
}

const DEFAULT_NEW_LECTURE =
  "# Назва теми лекції\n\n## 1. Теоретичні відомості\nОпишіть ключові поняття та алгоритми роботи.";

export function CourseModulesSidebar({
  activeCourse,
  selectedModuleId,
  isCreatingModule,
  isReorderingModules,
  onSelectModule,
  onCreateModule,
  onMoveModule,
  onOpenDeleteModal,
  onFeedback,
}: CourseModulesSidebarProps): ReactElement {
  const [isAddingModule, setIsAddingModule] = useState<boolean>(false);
  const [newModuleOrder, setNewModuleOrder] = useState<number>(
    activeCourse.modules.length + 1
  );
  const [newModuleTitle, setNewModuleTitle] = useState<string>("");
  const [newModuleQuizSampleSize, setNewModuleQuizSampleSize] =
    useState<string>("");
  const [newModuleLecture, setNewModuleLecture] =
    useState<string>(DEFAULT_NEW_LECTURE);

  useEffect(() => {
    setNewModuleOrder(activeCourse.modules.length + 1);
  }, [activeCourse.id, activeCourse.modules.length]);

  const handleCreateModuleSubmit = (
    event: FormEvent<HTMLFormElement>
  ): void => {
    event.preventDefault();
    if (newModuleTitle.trim().length < 3) {
      onFeedback({
        type: "error",
        text: "Введіть назву нового модуля (щонайменше 3 символи).",
      });
      return;
    }
    const parsedSample = parseOptionalQuizSampleSize(newModuleQuizSampleSize);
    if (!parsedSample.valid) {
      onFeedback({
        type: "error",
        text: parsedSample.error,
      });
      return;
    }
    onCreateModule(
      {
        order_index: Math.max(1, newModuleOrder),
        title: newModuleTitle.trim(),
        lecture_content:
          newModuleLecture.trim().length > 0
            ? newModuleLecture
            : `# ${newModuleTitle.trim()}`,
        quiz_sample_size: parsedSample.value,
      },
      () => {
        setIsAddingModule(false);
        setNewModuleTitle("");
        setNewModuleQuizSampleSize("");
      }
    );
  };

  return (
    <aside
      data-testid="course-modules-sidebar"
      className="space-y-3 lg:sticky lg:top-20 lg:col-span-4 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:p-0.5 lg:pr-1.5"
    >
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Модулі курсу ({activeCourse.modules.length})
            </h2>
            <p className="text-xs text-slate-500">Лекція + тест + практична</p>
          </div>
          <button
            type="button"
            onClick={() => setIsAddingModule((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Додати модуль</span>
          </button>
        </div>

        {selectedModuleId !== null && (
          <Link
            to={`/teacher/courses/${activeCourse.id}/modules/${selectedModuleId}/preview`}
            data-testid="course-editor-preview-link"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
            title="Відкрити обраний модуль у режимі попереднього перегляду очима студента"
          >
            <Eye className="h-3.5 w-3.5 text-emerald-600" />
            <span>Очима студента</span>
          </Link>
        )}
      </div>

      {isAddingModule && (
        <form
          onSubmit={handleCreateModuleSubmit}
          className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50/50 p-4 shadow-xs"
        >
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
            Новий навчальний модуль
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Порядок №
              </label>
              <input
                type="number"
                min={1}
                value={newModuleOrder}
                onChange={(e) => setNewModuleOrder(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700">
                Назва теми модуля
              </label>
              <input
                type="text"
                required
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="Назва теми..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700">
              Кількість питань у тесті (випадкова вибірка)
            </label>
            <input
              type="number"
              min={1}
              value={newModuleQuizSampleSize}
              onChange={(e) => setNewModuleQuizSampleSize(e.target.value)}
              placeholder="Усі питання модуля"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700">
              Початковий текст лекції (Markdown)
            </label>
            <textarea
              rows={3}
              value={newModuleLecture}
              onChange={(e) => setNewModuleLecture(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddingModule(false)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isCreatingModule}
              className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Створити
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {activeCourse.modules.map((mod, modIndex) => {
          const isSelected = selectedModuleId === mod.id;
          const isFirstModule = modIndex === 0;
          const isLastModule = modIndex === activeCourse.modules.length - 1;
          return (
            <div
              key={mod.id}
              className={`group relative rounded-2xl border transition-all ${
                isSelected
                  ? "border-blue-600 bg-blue-50/40 shadow-xs ring-1 ring-blue-600"
                  : "border-slate-200 bg-white hover:border-blue-300"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectModule(mod.id)}
                className="w-full p-4 pr-24 text-left"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    Тема №{mod.order_index}
                  </span>
                  {mod.practical_format !== null ? (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-700">
                      .{mod.practical_format}
                    </span>
                  ) : (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      Без практичної
                    </span>
                  )}
                  {mod.quiz_sample_size !== null && (
                    <span
                      title="Випадкова вибірка питань тесту-допуску"
                      className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700"
                    >
                      Вибірка: {mod.quiz_sample_size}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  {mod.title}
                </h3>
                {mod.practical_id !== null &&
                  mod.practical_needs_rules_review && (
                    <span
                      title="Потребує перевірки правил / ручного дооцінювання"
                      className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                    >
                      <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600" />
                      <span>
                        Потребує перевірки правил / ручного дооцінювання
                      </span>
                    </span>
                  )}
              </button>

              <div className="absolute right-2 top-3 flex items-center gap-0.5">
                <button
                  type="button"
                  disabled={isFirstModule || isReorderingModules}
                  onClick={() => onMoveModule(modIndex, -1)}
                  title="Перемістити вище"
                  aria-label={`Перемістити модуль «${mod.title}» вище`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isLastModule || isReorderingModules}
                  onClick={() => onMoveModule(modIndex, 1)}
                  title="Перемістити нижче"
                  aria-label={`Перемістити модуль «${mod.title}» нижче`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenDeleteModal({
                      kind: "module",
                      courseId: activeCourse.id,
                      moduleId: mod.id,
                      orderIndex: mod.order_index,
                      title: mod.title,
                      practicalId: mod.practical_id,
                      hasPractical: mod.practical_id !== null,
                    })
                  }
                  title="Видалити модуль"
                  aria-label={`Видалити модуль «${mod.title}»`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus:border-rose-300 focus:bg-rose-50 focus:text-rose-600 focus:outline-none"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
