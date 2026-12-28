"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";

export interface ActionButtonProps
  extends VariantProps<typeof buttonVariants> {
  children: React.ReactNode;
  type?: "button" | "submit" | "reset";
  disableButton?: boolean;
  isLoading?: boolean;
  loadingLabel?: string;
  fullWidth?: boolean;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * Pure button wrapper around shadcn Button with UI-only loading and disabled states.
 */
export function ActionButton({
  children,
  variant = "default",
  size = "default",
  type = "button",
  disableButton = false,
  isLoading = false,
  loadingLabel,
  fullWidth = false,
  onClick,
  className,
  ariaLabel,
}: ActionButtonProps) {
  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      disabled={disableButton || isLoading}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(fullWidth && "w-full", className)}
    >
      {isLoading && <Loader2 className="animate-spin" aria-hidden="true" />}
      {isLoading && loadingLabel ? <span>{loadingLabel}</span> : children}
    </Button>
  );
}
