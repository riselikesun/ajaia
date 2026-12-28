import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

export interface DocumentSectionProps {
  heading: string;
  countLabel?: string;
  description?: string;
  emptyTitle: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  hasItems: boolean;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Pure section layout with heading, item count badge, and empty-state card.
 */
export function DocumentSection({
  heading,
  countLabel,
  description,
  emptyTitle,
  emptyDescription,
  emptyAction,
  hasItems,
  children,
  className,
}: DocumentSectionProps) {
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {heading}
          </h2>
          {countLabel && <Badge variant="outline">{countLabel}</Badge>}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>

      {hasItems ? (
        <div className="flex flex-col gap-2.5">{children}</div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-card/60 px-6 py-8 text-center">
          <p className="text-sm font-medium text-foreground">{emptyTitle}</p>
          {emptyDescription && (
            <p className="mt-1 text-xs text-muted-foreground">
              {emptyDescription}
            </p>
          )}
          {emptyAction && (
            <div className="mt-4 flex flex-wrap items-start justify-center gap-3">
              {emptyAction}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
