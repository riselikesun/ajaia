"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

export interface FormFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "password";
  placeholder?: string;
  disableInput?: boolean;
  required?: boolean;
  autoComplete?: string;
  errorMessage?: string;
  helperText?: string;
  className?: string;
}

/**
 * Pure labeled input field built on shadcn Label & Input, with optional password visibility toggle.
 */
export function FormField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  disableInput = false,
  required = false,
  autoComplete,
  errorMessage,
  helperText,
  className,
}: FormFieldProps) {
  const [showSecret, setShowSecret] = React.useState(false);
  const isPasswordType = type === "password";
  const resolvedType = isPasswordType && showSecret ? "text" : type;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="text-foreground">
        {label}
        {required && (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </Label>

      <div className="relative">
        <Input
          id={id}
          type={resolvedType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disableInput}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={Boolean(errorMessage)}
          className={cn("h-9 bg-background", isPasswordType && "pr-9")}
        />

        {isPasswordType && (
          <button
            type="button"
            onClick={() => setShowSecret((prev) => !prev)}
            disabled={disableInput}
            aria-label={showSecret ? "Hide value" : "Show value"}
            className="absolute inset-y-0 right-0 flex items-center px-2.5 text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            {showSecret ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {errorMessage ? (
        <p className="text-xs text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : helperText ? (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      ) : null}
    </div>
  );
}
