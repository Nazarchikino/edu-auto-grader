import type { ReactElement } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { KeyRound, LogOut, Menu, UserCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types/api";

const ROLE_BADGE_CONFIG: Record<
  UserRole,
  { label: string; className: string }
> = {
  student: {
    label: "Студент",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  teacher: {
    label: "Викладач",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  admin: {
    label: "Адміністратор",
    className: "bg-purple-50 text-purple-700 border-purple-200",
  },
};

function resolvePageTitle(pathname: string): string {
  if (pathname.startsWith("/student/courses")) {
    return "Навчальні курси та практикум";
  }
  if (pathname.startsWith("/student/modules")) {
    return "Навчальний модуль та практична робота";
  }
  if (pathname.startsWith("/student/gradebook")) {
    return "Електронна залікова книжка";
  }
  if (
    pathname.startsWith("/teacher/courses/") &&
    pathname.endsWith("/preview")
  ) {
    return "Попередній перегляд модуля очима студента";
  }
  if (pathname.startsWith("/teacher/review-queue")) {
    return "Черга швидкої перевірки здач";
  }
  if (pathname.startsWith("/teacher/courses")) {
    return "Конструктор навчальних курсів і лекцій";
  }
  if (pathname.startsWith("/teacher/rules")) {
    return "Налаштування критеріїв автоперевірки";
  }
  if (pathname.startsWith("/teacher/journal")) {
    return "Електронний журнал групи та антиплагіат";
  }
  if (pathname.startsWith("/admin/users")) {
    return "Адміністрування користувачів та академічних груп";
  }
  if (pathname.startsWith("/admin/audit-logs")) {
    return "Журнал аудиту критичних дій";
  }
  if (pathname.startsWith("/admin/academic-year")) {
    return "Майстер завершення навчального року";
  }
  return "Вебсистема електронних посібників та автоперевірки";
}

export interface NavbarProps {
  isSidebarOpen?: boolean;
  onOpenSidebar: () => void;
  onOpenChangePassword: () => void;
}

export function Navbar({
  isSidebarOpen = false,
  onOpenSidebar,
  onOpenChangePassword,
}: NavbarProps): ReactElement | null {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (user === null) {
    return null;
  }

  const roleBadge = ROLE_BADGE_CONFIG[user.role];
  const pageTitle = resolvePageTitle(location.pathname);

  const handleLogout = (): void => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur-sm sm:gap-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          data-testid="mobile-menu-button"
          aria-expanded={isSidebarOpen}
          aria-controls="app-sidebar"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Відкрити меню навігації"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold text-slate-900 sm:text-lg">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {user.role === "student" && (
          <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 md:flex">
            <span>Група: {user.group_code ?? "—"}</span>
            <span className="text-slate-300">•</span>
            <span>Варіант за списком: №{user.list_number ?? 1}</span>
          </div>
        )}

        <div className="hidden items-center gap-2.5 sm:flex">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">
                {user.full_name}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleBadge.className}`}
              >
                <UserCheck className="h-3 w-3" />
                {roleBadge.label}
              </span>
            </div>
            <span className="text-xs text-slate-500">{user.email}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenChangePassword}
            data-testid="change-password-button"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:px-3"
            title="Змінити пароль"
            aria-label="Змінити пароль"
          >
            <KeyRound className="h-4 w-4 shrink-0" />
            <span className="hidden md:inline">Змінити пароль</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            data-testid="logout-button"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 sm:px-3"
            title="Вийти з облікового запису"
            aria-label="Вийти з облікового запису"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Вийти</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
