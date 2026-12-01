import type { ReactElement } from "react";
import { Loader2 } from "lucide-react";

export interface PageLoaderProps {
  label?: string;
}

export function PageLoader({
  label = "Завантаження сторінки...",
}: PageLoaderProps): ReactElement {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="page-loader"
      className="flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8"
    >
      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      <p className="mt-3 text-sm font-medium text-slate-700">{label}</p>
    </div>
  );
}

export default PageLoader;
