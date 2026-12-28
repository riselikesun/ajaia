import * as React from "react";
import { cn } from "cn";

export interface CenteredPageShellProps {
  brandTitle?: string;
  brandIcon?: React.ReactNode;
  children: React.ReactNode;
  footerText?: string;
  className?: string;
}

/**
 * Pure centered page layout shell with optional top brand mark and bottom caption.
 */
export function CenteredPageShell({
  brandTitle,
  brandIcon,
  children,
  footerText,
  className,
}: CenteredPageShellProps) {
  return (
    <div
      className={cn(
        "flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10",
        className
      )}
    >
      {brandTitle && (
        <div className="mb-6 flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground">
          {brandIcon && (
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              {brandIcon}
            </span>
          )}
          <span>{brandTitle}</span>
        </div>
      )}

      <div className="flex w-full max-w-md justify-center">{children}</div>

      {footerText && (
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {footerText}
        </p>
      )}
    </div>
  );
}
