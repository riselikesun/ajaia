"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

export type AlertBannerVariant = "error" | "success" | "info";

export interface AlertBannerProps {
  message: string;
  variant?: AlertBannerVariant;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  className?: string;
}

const VARIANT_STYLES: Record<AlertBannerVariant, string> = {
  error: "border-destructive/30 bg-destructive/5 text-destructive",
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  info: "border-sky-200 bg-sky-50 text-sky-900",
};

/**
 * Pure status banner built on shadcn Alert supporting error, success, and info variants.
 */
export function AlertBanner({
  message,
  variant = "info",
  actionLabel,
  onAction,
  onDismiss,
  className,
}: AlertBannerProps) {
  const Icon =
    variant === "error"
      ? AlertCircle
      : variant === "success"
        ? CheckCircle2
        : Info;

  return (
    <Alert
      variant={variant === "error" ? "destructive" : "default"}
      className={cn(
        VARIANT_STYLES[variant],
        actionLabel && onDismiss && "has-data-[slot=alert-action]:pr-24",
        className
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      <AlertDescription className="text-current">{message}</AlertDescription>

      {(actionLabel || onDismiss) && (
        <AlertAction className="flex items-center gap-1">
          {actionLabel && onAction && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onAction}
              className="text-current hover:bg-black/5"
            >
              {actionLabel}
            </Button>
          )}
          {onDismiss && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={onDismiss}
              aria-label="Dismiss banner"
              className="text-current hover:bg-black/5"
            >
              <X className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </AlertAction>
      )}
    </Alert>
  );
}
