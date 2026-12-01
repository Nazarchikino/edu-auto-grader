import { useState, type FormEvent, type ReactElement } from "react";
import { AlertCircle, KeyRound, Loader2, UserCog, X } from "lucide-react";
import {
  USER_ROLES,
  type AcademicGroupRead,
  type UserCreate,
  type UserRead,
  type UserRole,
  type UserUpdate,
} from "../../../types/api";
import { ROLE_META, type UserModalState } from "./adminUsersUtils";

export interface UserFormModalProps {
  modal: UserModalState;
  users: readonly UserRead[];
  groups: readonly AcademicGroupRead[];
  defaultGroupId: string;
  currentAdminId: string | null;
  isSaving: boolean;
  serverError: string | null;
  onClearServerError: () => void;
  onClose: () => void;
  onCreateUser: (payload: UserCreate) => void;
  onUpdateUser: (userId: string, payload: UserUpdate) => void;
}

export function UserFormModal({
  modal,
  users,
  groups,
  defaultGroupId,
  currentAdminId,
  isSaving,
  serverError,
  onClearServerError,
  onClose,
  onCreateUser,
  onUpdateUser,
}: UserFormModalProps): ReactElement {
  const targetUser = modal.targetUser;
  const initialRole: UserRole =
    modal.mode === "edit" && targetUser !== null
      ? targetUser.role
      : (modal.defaultRole ?? "student");

  const [fullName, setFullName] = useState<string>(
    modal.mode === "edit" && targetUser !== null ? targetUser.full_name : ""
  );
  const [email, setEmail] = useState<string>(
    modal.mode === "edit" && targetUser !== null ? targetUser.email : ""
  );
  const [role, setRole] = useState<UserRole>(initialRole);
  const [groupId, setGroupId] = useState<string>(
    modal.mode === "edit" && targetUser !== null
      ? (targetUser.group_id ?? "")
      : defaultGroupId
  );
  const [listNumber, setListNumber] = useState<string>(
    modal.mode === "edit" &&
      targetUser !== null &&
      targetUser.list_number !== null
      ? String(targetUser.list_number)
      : ""
  );
  const [password, setPassword] = useState<string>("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const isEditingSelf =
    modal.mode === "edit" &&
    targetUser !== null &&
    currentAdminId !== null &&
    targetUser.id === currentAdminId;

  const displayedError = validationError ?? serverError;

  const suggestNextListNumber = (): void => {
    if (groupId === "") {
      setListNumber("1");
      return;
    }
    let maxNumber = 0;
    for (const item of users) {
      if (
        item.role === "student" &&
        item.group_id === groupId &&
        item.list_number !== null &&
        item.id !== targetUser?.id
      ) {
        if (item.list_number > maxNumber) {
          maxNumber = item.list_number;
        }
      }
    }
    const nextNumber = Math.min(maxNumber + 1, 100);
    setListNumber(String(nextNumber));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setValidationError(null);
    onClearServerError();

    const cleanedFullName = fullName.trim();
    const cleanedEmail = email.trim().toLowerCase();
    const cleanedPassword = password.trim();

    if (cleanedFullName.length === 0) {
      setValidationError("Вкажіть ПІБ користувача.");
      return;
    }
    if (cleanedEmail.length < 3 || !cleanedEmail.includes("@")) {
      setValidationError("Вкажіть коректну електронну пошту.");
      return;
    }

    let parsedListNumber: number | null = null;
    if (role === "student" && listNumber.trim().length > 0) {
      const numeric = Number(listNumber.trim());
      if (!Number.isInteger(numeric) || numeric < 1 || numeric > 100) {
        setValidationError(
          "Порядковий номер у списку має бути цілим числом від 1 до 100."
        );
        return;
      }
      parsedListNumber = numeric;
    }

    const resolvedGroupId: string | null =
      role === "student" && groupId !== "" ? groupId : null;

    if (modal.mode === "create") {
      if (cleanedPassword.length < 6) {
        setValidationError("Пароль має містити щонайменше 6 символів.");
        return;
      }
      onCreateUser({
        full_name: cleanedFullName,
        email: cleanedEmail,
        role,
        group_id: resolvedGroupId,
        list_number: role === "student" ? parsedListNumber : null,
        password: cleanedPassword,
      });
      return;
    }

    if (modal.mode === "edit" && targetUser !== null) {
      if (cleanedPassword.length > 0 && cleanedPassword.length < 6) {
        setValidationError("Новий пароль має містити щонайменше 6 символів.");
        return;
      }
      const payload: UserUpdate = {
        full_name: cleanedFullName,
        email: cleanedEmail,
        role,
        group_id: resolvedGroupId,
        list_number: role === "student" ? parsedListNumber : null,
      };
      if (cleanedPassword.length > 0) {
        payload.password = cleanedPassword;
      }
      onUpdateUser(targetUser.id, payload);
    }
  };

  return (
    <div
      data-testid="admin-user-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UserCog className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="user-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {modal.mode === "create"
                  ? "Новий обліковий запис"
                  : "Редагування користувача"}
              </h3>
              <p className="text-xs text-slate-500">
                {modal.mode === "create"
                  ? "Створіть акаунт студента, викладача або адміністратора"
                  : targetUser?.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Закрити вікно"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {displayedError !== null && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{displayedError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-user-fullname"
              className="block text-xs font-semibold text-slate-700"
            >
              Прізвище, ім&apos;я та по батькові *
            </label>
            <input
              id="admin-user-fullname"
              type="text"
              required
              maxLength={255}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Наприклад, Коваленко Андрій Петрович"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="admin-user-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Електронна пошта *
              </label>
              <input
                id="admin-user-email"
                type="email"
                required
                maxLength={255}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="user@kpefk.lcloud.in.ua"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-user-role"
                className="block text-xs font-semibold text-slate-700"
              >
                Роль у системі *
              </label>
              <select
                id="admin-user-role"
                value={role}
                disabled={isEditingSelf}
                onChange={(event) => setRole(event.target.value as UserRole)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
              >
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_META[r].label}
                  </option>
                ))}
              </select>
              {isEditingSelf && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Власну роль адміністратора змінити неможливо.
                </p>
              )}
            </div>
          </div>

          {role === "student" && (
            <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
              <p className="text-xs font-semibold text-blue-900">
                Параметри навчання студента
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-user-group"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Академічна група
                  </label>
                  <select
                    id="admin-user-group"
                    value={groupId}
                    onChange={(event) => setGroupId(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="">— Не призначено —</option>
                    {groups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.code} ({group.course_year} курс)
                        {group.is_archived ? " — Архів" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-user-list-number"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      № у списку (1–100)
                    </label>
                    <button
                      type="button"
                      onClick={suggestNextListNumber}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Вільний №
                    </button>
                  </div>
                  <input
                    id="admin-user-list-number"
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    value={listNumber}
                    onChange={(event) => setListNumber(event.target.value)}
                    placeholder="Наприклад, 5"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-600">
                Порядковий номер у списку автоматично визначає персональний
                варіант практичної роботи за формулою{" "}
                <code className="rounded bg-white px-1 py-0.5 text-[10px] text-blue-800">
                  ((list_number || 1) - 1) % total_variants + 1
                </code>
                .
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-user-password"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <KeyRound className="h-3.5 w-3.5 text-slate-400" />
              {modal.mode === "create"
                ? "Пароль для входу *"
                : "Новий пароль (необов'язково)"}
            </label>
            <input
              id="admin-user-password"
              type="password"
              required={modal.mode === "create"}
              minLength={modal.mode === "create" ? 6 : undefined}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={
                modal.mode === "create"
                  ? "Щонайменше 6 символів"
                  : "Залиште порожнім, щоб не змінювати пароль"
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              data-testid="admin-user-save-button"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {modal.mode === "create" ? "Створити акаунт" : "Зберегти зміни"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
