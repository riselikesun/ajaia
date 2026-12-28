"use client";

import * as React from "react";
import { ActionButton } from "@/components/common/ActionButton";
import { cn } from "cn";

export interface AccountBadgeActionProps {
  primaryLabel: string;
  secondaryLabel?: string;
  actionLabel: string;
  actionLoadingLabel?: string;
  disableActionButton?: boolean;
  isActionLoading?: boolean;
  onActionClick: () => void;
  className?: string;
}

function getInitials(label: string): string {
  const parts = label.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Pure UI badge displaying an initials avatar, primary/secondary text, and an action button.
 */
export function AccountBadgeAction({
  primaryLabel,
  secondaryLabel,
  actionLabel,
  actionLoadingLabel,
  disableActionButton = false,
  isActionLoading = false,
  onActionClick,
  className,
}: AccountBadgeActionProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground ring-1 ring-border"
        >
          {getInitials(primaryLabel)}
        </span>
        <div className="hidden min-w-0 flex-col text-right sm:flex">
          <span className="truncate text-sm font-medium leading-tight text-foreground">
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="truncate text-xs leading-tight text-muted-foreground">
              {secondaryLabel}
            </span>
          )}
        </div>
      </div>

      <ActionButton
        variant="outline"
        size="sm"
        disableButton={disableActionButton}
        isLoading={isActionLoading}
        loadingLabel={actionLoadingLabel}
        onClick={onActionClick}
      >
        {actionLabel}
      </ActionButton>
    </div>
  );
}
