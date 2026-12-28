import * as React from "react";
import Link from "next/link";
import { cn } from "cn";

export interface HeaderBarProps {
  title: string;
  titleHref?: string;
  icon?: React.ReactNode;
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
  className?: string;
}

/**
 * Pure sticky top navigation shell with layout slots and zero domain knowledge.
 */
export function HeaderBar({
  title,
  titleHref,
  icon,
  leftContent,
  rightContent,
  className,
}: HeaderBarProps) {
  const brand = (
    <span className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground">
      {icon && (
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          {icon}
        </span>
      )}
      <span>{title}</span>
    </span>
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur",
        className
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          {titleHref ? (
            <Link
              href={titleHref}
              className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {brand}
            </Link>
          ) : (
            <div className="shrink-0">{brand}</div>
          )}
          {leftContent && (
            <div className="flex min-w-0 items-center gap-2">{leftContent}</div>
          )}
        </div>

        {rightContent && (
          <div className="flex shrink-0 items-center gap-3">{rightContent}</div>
        )}
      </div>
    </header>
  );
}
