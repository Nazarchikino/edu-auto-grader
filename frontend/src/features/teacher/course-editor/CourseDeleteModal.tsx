import type { ReactElement } from "react";
import { AlertCircle, AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import type { CourseDeleteTarget } from "./courseEditorUtils";

export interface CourseDeleteModalProps {
  target: CourseDeleteTarget;
  isDeleting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function CourseDeleteModal({
  target,
  isDeleting,
  errorMessage,
  onClose,
  onConfirm,
}: CourseDeleteModalProps): ReactElement {
  return (
    <div
      data-testid="course-delete-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-delete-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="course-delete-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {target.kind === "module"
                  ? "Видалити модуль курсу?"
                  : "Видалити практичну роботу?"}
              </h3>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {target.kind === "module"
                  ? `Тема №${target.orderIndex}: «${target.title}»`
                  : `«${target.title}»`}
              </p>
              {target.kind === "practical" && (
                <p className="mt-0.5 text-xs text-slate-500">
                  Модуль: {target.moduleTitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Закрити вікно підтвердження"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            {target.kind === "module"
              ? `Дія незворотна. Буде остаточно видалено текст лекції, питання й спроби тесту-допуску${
                  target.hasPractical ? ", прикріплену практичну роботу" : ""
                }, а також усі пов'язані здачі, файли та оцінки студентів. Решта модулів курсу буде автоматично перенумерована.`
              : "Дія незворотна. Буде остаточно видалено практичну роботу, її варіанти, правила автоперевірки, а також усі пов'язані здачі, завантажені файли та оцінки студентів. Лекція та тест-допуск цього модуля залишаться недоторканими."}
          </span>
        </div>

        {errorMessage !== null && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Скасувати
          </button>
          <button
            type="button"
            data-testid="course-delete-confirm-button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Видалення...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-3.5 w-3.5" />
                <span>Підтвердити видалення</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
