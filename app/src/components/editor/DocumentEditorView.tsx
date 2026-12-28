"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Save, Users } from "lucide-react";
import { ActionButton } from "@/components/common/ActionButton";
import { AlertBanner } from "@/components/common/AlertBanner";
import {
  RichTextToolbar,
  type ToolbarActiveState,
  type ToolbarCommand,
} from "@/components/editor/RichTextToolbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface DocumentEditorViewProps {
  backHref?: string;
  titleValue: string;
  onTitleChange: (value: string) => void;
  onTitleBlur?: () => void;
  disableTitleInput?: boolean;
  saveStatusLabel: string;
  saveStatusVariant?: "default" | "secondary" | "outline" | "destructive";
  isSaving?: boolean;
  disableSaveButton?: boolean;
  onSaveClick: () => void;
  accessBadgeLabel: string;
  accessBadgeVariant?: "default" | "secondary" | "outline";
  showShareButton?: boolean;
  shareButtonLabel?: string;
  onShareClick?: () => void;
  bannerMessage?: string | null;
  bannerActionLabel?: string;
  onBannerAction?: () => void;
  onBannerDismiss?: () => void;
  toolbarActiveState: ToolbarActiveState;
  disableToolbar?: boolean;
  onToolbarCommand: (command: ToolbarCommand) => void;
  editorSlot: React.ReactNode;
  shareDialogSlot?: React.ReactNode;
}

/**
 * Pure UI screen for the document editor workspace.
 * Contains zero API calls, zero Tiptap instance ownership, and zero router logic.
 */
export function DocumentEditorView({
  backHref = "/",
  titleValue,
  onTitleChange,
  onTitleBlur,
  disableTitleInput = false,
  saveStatusLabel,
  saveStatusVariant = "outline",
  isSaving = false,
  disableSaveButton = false,
  onSaveClick,
  accessBadgeLabel,
  accessBadgeVariant = "secondary",
  showShareButton = true,
  shareButtonLabel = "Share",
  onShareClick,
  bannerMessage,
  bannerActionLabel,
  onBannerAction,
  onBannerDismiss,
  toolbarActiveState,
  disableToolbar = false,
  onToolbarCommand,
  editorSlot,
  shareDialogSlot,
}: DocumentEditorViewProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100/80">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <Link
              href={backHref}
              aria-label="Back to documents"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Docs</span>
            </Link>

            <Input
              aria-label="Document title"
              value={titleValue}
              onChange={(event) => onTitleChange(event.target.value)}
              onBlur={onTitleBlur}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.currentTarget.blur();
                }
              }}
              disabled={disableTitleInput}
              placeholder="Untitled Document"
              maxLength={120}
              className="h-9 max-w-sm border-transparent bg-transparent px-2 text-base font-semibold shadow-none hover:border-border focus-visible:border-ring focus-visible:bg-background disabled:cursor-default disabled:bg-transparent disabled:opacity-100 disabled:hover:border-transparent"
            />

            <Badge variant={saveStatusVariant} className="shrink-0">
              {saveStatusLabel}
            </Badge>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Badge variant={accessBadgeVariant} className="hidden sm:inline-flex">
              {accessBadgeLabel}
            </Badge>

            <ActionButton
              variant="outline"
              size="sm"
              disableButton={disableSaveButton}
              isLoading={isSaving}
              loadingLabel="Saving..."
              onClick={onSaveClick}
            >
              <Save className="size-4" aria-hidden="true" />
              <span>Save</span>
            </ActionButton>

            {showShareButton && (
              <ActionButton variant="default" size="sm" onClick={onShareClick}>
                <Users className="size-4" aria-hidden="true" />
                <span>{shareButtonLabel}</span>
              </ActionButton>
            )}
          </div>
        </div>

        <div className="border-t border-border/70 bg-slate-50/90 px-4 py-2 sm:px-6">
          <div className="mx-auto flex max-w-5xl justify-center">
            <RichTextToolbar
              activeState={toolbarActiveState}
              disableToolbar={disableToolbar}
              onCommand={onToolbarCommand}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6">
        {bannerMessage && (
          <AlertBanner
            variant="error"
            message={bannerMessage}
            actionLabel={bannerActionLabel}
            onAction={onBannerAction}
            onDismiss={onBannerDismiss}
          />
        )}

        <div className="ajaia-editor-prose min-h-[600px] rounded-xl border border-border bg-white px-6 py-8 shadow-sm sm:px-12 sm:py-10">
          {editorSlot}
        </div>
      </main>

      {shareDialogSlot}
    </div>
  );
}
