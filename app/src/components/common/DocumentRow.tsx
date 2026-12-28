"use client";

import * as React from "react";
import { FileText } from "lucide-react";
import { ActionButton } from "@/components/common/ActionButton";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

export interface DocumentRowProps {
  title: string;
  subtitle?: string;
  badgeLabel?: string;
  badgeVariant?: "default" | "secondary" | "outline";
  onOpenClick: () => void;
  secondaryActionLabel?: string;
  secondaryActionLoadingLabel?: string;
  isSecondaryLoading?: boolean;
  disableRow?: boolean;
  onSecondaryActionClick?: () => void;
  className?: string;
}

/**
 * Pure list row card displaying a document item, status badge, and optional secondary action.
 */
export function DocumentRow({
  title,
  subtitle,
  badgeLabel,
  badgeVariant = "secondary",
  onOpenClick,
  secondaryActionLabel,
  secondaryActionLoadingLabel,
  isSecondaryLoading = false,
  disableRow = false,
  onSecondaryActionClick,
  className,
}: DocumentRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 shadow-xs transition-colors hover:border-foreground/25",
        className
      )}
    >
      <button
        type="button"
        disabled={disableRow}
        onClick={onOpenClick}
        className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
          <FileText className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-foreground">
            {title}
          </span>
          {subtitle && (
            <span className="block truncate text-xs text-muted-foreground">
              {subtitle}
            </span>
          )}
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-2.5">
        {badgeLabel && <Badge variant={badgeVariant}>{badgeLabel}</Badge>}
        {secondaryActionLabel && onSecondaryActionClick && (
          <ActionButton
            variant="ghost"
            size="sm"
            disableButton={disableRow}
            isLoading={isSecondaryLoading}
            loadingLabel={secondaryActionLoadingLabel}
            onClick={onSecondaryActionClick}
            className="text-muted-foreground hover:text-destructive"
          >
            {secondaryActionLabel}
          </ActionButton>
        )}
      </div>
    </div>
  );
}
