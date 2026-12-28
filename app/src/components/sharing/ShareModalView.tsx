"use client";

import * as React from "react";
import { UserPlus } from "lucide-react";
import { ActionButton } from "@/components/common/ActionButton";
import {
  AlertBanner,
  type AlertBannerVariant,
} from "@/components/common/AlertBanner";
import { FormField } from "@/components/common/FormField";
import { ModalDialog } from "@/components/common/ModalDialog";
import { Badge } from "@/components/ui/badge";

export interface ShareCollaboratorItem {
  id: string;
  primaryLabel: string;
  secondaryLabel: string;
}

export interface ShareModalViewProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  documentTitle: string;
  ownerPrimaryLabel: string;
  ownerSecondaryLabel: string;
  canManageAccess: boolean;
  emailValue: string;
  onEmailChange: (value: string) => void;
  emailErrorMessage?: string;
  bannerMessage?: string | null;
  bannerVariant?: AlertBannerVariant;
  onBannerDismiss?: () => void;
  isAdding?: boolean;
  disableAddForm?: boolean;
  onAddSubmit: () => void;
  collaborators: ShareCollaboratorItem[];
  removingId?: string | null;
  onRemoveClick: (id: string) => void;
}

/**
 * Pure UI dialog for sharing a document and viewing collaborators.
 */
export function ShareModalView({
  isOpen,
  onOpenChange,
  documentTitle,
  ownerPrimaryLabel,
  ownerSecondaryLabel,
  canManageAccess,
  emailValue,
  onEmailChange,
  emailErrorMessage,
  bannerMessage,
  bannerVariant = "error",
  onBannerDismiss,
  isAdding = false,
  disableAddForm = false,
  onAddSubmit,
  collaborators,
  removingId,
  onRemoveClick,
}: ShareModalViewProps) {
  return (
    <ModalDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={`Share "${documentTitle}"`}
      description={
        canManageAccess
          ? "Grant another registered user access to view and edit this document."
          : "Only the document owner can add or remove collaborators."
      }
    >
      <div className="flex flex-col gap-4">
        {bannerMessage && (
          <AlertBanner
            variant={bannerVariant}
            message={bannerMessage}
            onDismiss={onBannerDismiss}
          />
        )}

        {canManageAccess && (
          <form
            noValidate
            className="flex flex-col gap-2.5"
            onSubmit={(event) => {
              event.preventDefault();
              onAddSubmit();
            }}
          >
            <FormField
              id="share-collaborator-email"
              label="Collaborator email"
              type="email"
              value={emailValue}
              placeholder="bob@riselikesun.com"
              disableInput={disableAddForm || isAdding}
              errorMessage={emailErrorMessage}
              onChange={onEmailChange}
            />
            <ActionButton
              type="submit"
              fullWidth
              disableButton={disableAddForm}
              isLoading={isAdding}
              loadingLabel="Sharing..."
            >
              <UserPlus className="size-4" aria-hidden="true" />
              <span>Share document</span>
            </ActionButton>
          </form>
        )}

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            People with access
          </p>

          <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-muted/20 px-3">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {ownerPrimaryLabel}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {ownerSecondaryLabel}
                </p>
              </div>
              <Badge variant="default">Owner</Badge>
            </div>

            {collaborators.map((collab) => (
              <div
                key={collab.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {collab.primaryLabel}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {collab.secondaryLabel}
                  </p>
                </div>

                {canManageAccess ? (
                  <ActionButton
                    variant="ghost"
                    size="sm"
                    disableButton={Boolean(removingId)}
                    isLoading={removingId === collab.id}
                    loadingLabel="Removing..."
                    onClick={() => onRemoveClick(collab.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    Remove
                  </ActionButton>
                ) : (
                  <Badge variant="secondary">Collaborator</Badge>
                )}
              </div>
            ))}
          </div>

          {collaborators.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Not shared with anyone else yet.
            </p>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
