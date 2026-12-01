import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export interface RouteErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  isChunkLoadError: boolean;
}

function detectChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const message = `${error.name} ${error.message}`.toLowerCase();
  return (
    message.includes("chunkloaderror") ||
    message.includes("loading chunk") ||
    message.includes("failed to fetch dynamically imported module") ||
    message.includes("importing a module script failed") ||
    message.includes("error loading dynamically imported module")
  );
}

export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  public override state: RouteErrorBoundaryState = {
    hasError: false,
    isChunkLoadError: false,
  };

  public static getDerivedStateFromError(
    error: unknown
  ): RouteErrorBoundaryState {
    return {
      hasError: true,
      isChunkLoadError: detectChunkLoadError(error),
    };
  }

  public override componentDidCatch(
    error: Error,
    errorInfo: ErrorInfo
  ): void {
    console.error("RouteErrorBoundary caught an error:", error, errorInfo);
  }

  public override componentDidUpdate(
    prevProps: RouteErrorBoundaryProps
  ): void {
    if (
      this.state.hasError &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.setState({ hasError: false, isChunkLoadError: false });
    }
  }

  private readonly handleReloadPage = (): void => {
    window.location.reload();
  };

  private readonly handleRetryRender = (): void => {
    this.setState({ hasError: false, isChunkLoadError: false });
  };

  public override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        data-testid="route-error-boundary"
        className="mx-auto my-6 max-w-xl rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-xs sm:p-8"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-600">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          {this.state.isChunkLoadError
            ? "Не вдалося завантажити модуль сторінки"
            : "Сталася помилка під час відкриття сторінки"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {this.state.isChunkLoadError
            ? "Ймовірно, щойно було оновлено версію системи або перервалося мережеве з'єднання. Оновіть сторінку, щоб завантажити актуальні файли."
            : "Спробуйте оновити сторінку або повторити перехід до потрібного розділу."}
        </p>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={this.handleReloadPage}
            data-testid="route-error-reload-button"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Оновити сторінку</span>
          </button>
          <button
            type="button"
            onClick={this.handleRetryRender}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Спробувати ще раз
          </button>
        </div>
      </div>
    );
  }
}

export default RouteErrorBoundary;
