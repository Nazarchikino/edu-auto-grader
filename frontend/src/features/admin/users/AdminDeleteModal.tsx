import type { ReactElement } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import type { DeleteTarget } from "./adminUsersUtils";

export interface AdminDeleteModalProps {
  target: DeleteTarget;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function AdminDeleteModal({
  target,
  isDeleting,
  onCancel,
  onConfirm,
}: AdminDeleteModalProps): ReactElement {
  return (
    <div
      data-testid="admin-delete-confirm-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <Trash2 className="h-5 w-5" />
          </div>
          <div>
            <h3
              id="delete-modal-title"
              className="text-base font-bold text-slate-900"
            >
              {target.kind === "user"
                ? "Видалити обліковий запис?"
                : "Видалити академічну групу?"}
            </h3>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {target.title}
            </p>
            <p className="text-xs text-slate-500">{target.description}</p>
          </div>
        </div>

        {target.warning !== undefined && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{target.warning}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Скасувати
          </button>
          <button
            type="button"
            data-testid="admin-delete-confirm-button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Підтвердити видалення
          </button>
        </div>
      </div>
    </div>
  );
}
