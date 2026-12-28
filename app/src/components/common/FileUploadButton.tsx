"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { ActionButton } from "@/components/common/ActionButton";
import { cn } from "cn";

export interface FileUploadButtonProps {
  label: string;
  loadingLabel?: string;
  accept?: string;
  helperText?: string;
  disableButton?: boolean;
  isLoading?: boolean;
  onFileSelect: (file: File) => void;
  className?: string;
}

/**
 * Pure file picker button composed around ActionButton and a hidden file input.
 */
export function FileUploadButton({
  label,
  loadingLabel,
  accept,
  helperText,
  disableButton = false,
  isLoading = false,
  onFileSelect,
  className,
}: FileUploadButtonProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        disabled={disableButton || isLoading}
        aria-label={label}
        className="sr-only"
      />
      <ActionButton
        variant="outline"
        disableButton={disableButton}
        isLoading={isLoading}
        loadingLabel={loadingLabel}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="size-4" aria-hidden="true" />
        <span>{label}</span>
      </ActionButton>
      {helperText && (
        <span className="text-xs text-muted-foreground">{helperText}</span>
      )}
    </div>
  );
}
