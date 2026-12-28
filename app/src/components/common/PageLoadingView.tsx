import { Loader2 } from "lucide-react";
import { cn } from "cn";

export interface PageLoadingViewProps {
  message?: string;
  className?: string;
}

/**
 * Pure centered loading fallback for Suspense boundaries.
 */
export function PageLoadingView({
  message = "Loading...",
  className,
}: PageLoadingViewProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-sm text-muted-foreground",
        className
      )}
    >
      <Loader2 className="size-5 animate-spin text-foreground" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
