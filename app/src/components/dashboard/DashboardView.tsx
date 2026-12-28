"use client";

import * as React from "react";
import { FileText, Plus } from "lucide-react";
import { AccountBadgeAction } from "@/components/common/AccountBadgeAction";
import { ActionButton } from "@/components/common/ActionButton";
import {
  AlertBanner,
  type AlertBannerVariant,
} from "@/components/common/AlertBanner";
import { DocumentRow } from "@/components/common/DocumentRow";
import { DocumentSection } from "@/components/common/DocumentSection";
import { FileUploadButton } from "@/components/common/FileUploadButton";
import { HeaderBar } from "@/components/common/HeaderBar";

export interface DashboardListItem {
  id: string;
  title: string;
  subtitle: string;
  badgeLabel: string;
}

export interface DashboardViewProps {
  primaryAccountLabel: string;
  secondaryAccountLabel?: string;
  isSigningOut?: boolean;
  onSignOutClick: () => void;
  bannerMessage?: string | null;
  bannerVariant?: AlertBannerVariant;
  onBannerDismiss?: () => void;
  isCreating?: boolean;
  onCreateClick: () => void;
  isImporting?: boolean;
  onImportFileSelect: (file: File) => void;
  ownedItems: DashboardListItem[];
  sharedItems: DashboardListItem[];
  deletingItemId?: string | null;
  disableInteractions?: boolean;
  onOpenItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

/**
 * Pure UI screen for the collaborative documents dashboard.
 * Contains zero API calls or router logic; delegates all actions via props.
 */
export function DashboardView({
  primaryAccountLabel,
  secondaryAccountLabel,
  isSigningOut = false,
  onSignOutClick,
  bannerMessage,
  bannerVariant = "error",
  onBannerDismiss,
  isCreating = false,
  onCreateClick,
  isImporting = false,
  onImportFileSelect,
  ownedItems,
  sharedItems,
  deletingItemId,
  disableInteractions = false,
  onOpenItem,
  onDeleteItem,
}: DashboardViewProps) {
  const anyBusy =
    disableInteractions || isCreating || isImporting || Boolean(deletingItemId);
  const hasOwnedDocs = ownedItems.length > 0;

  const primaryActions = (
    <>
      <ActionButton
        disableButton={anyBusy}
        isLoading={isCreating}
        loadingLabel="Creating..."
        onClick={onCreateClick}
      >
        <Plus className="size-4" aria-hidden="true" />
        <span>New document</span>
      </ActionButton>

      <FileUploadButton
        label="Import (.txt / .md)"
        loadingLabel="Importing..."
        accept=".txt,.md"
        helperText="Supports .txt and .md (max 1 MB)"
        disableButton={anyBusy}
        isLoading={isImporting}
        onFileSelect={onImportFileSelect}
      />
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <HeaderBar
        title="Ajaia Docs"
        titleHref="/"
        icon={<FileText className="size-4" aria-hidden="true" />}
        rightContent={
          <AccountBadgeAction
            primaryLabel={primaryAccountLabel}
            secondaryLabel={secondaryAccountLabel}
            actionLabel="Sign out"
            actionLoadingLabel="Signing out..."
            isActionLoading={isSigningOut}
            disableActionButton={disableInteractions}
            onActionClick={onSignOutClick}
          />
        }
      />

      <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Workspace
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Create, import, edit, and share documents with your team.
            </p>
          </div>

          {hasOwnedDocs && (
            <div className="flex flex-wrap items-start gap-3">
              {primaryActions}
            </div>
          )}
        </div>

        {bannerMessage && (
          <AlertBanner
            variant={bannerVariant}
            message={bannerMessage}
            onDismiss={onBannerDismiss}
          />
        )}

        <DocumentSection
          heading="My Documents"
          countLabel={String(ownedItems.length)}
          description="Documents you created or imported. Only owners can share or delete."
          emptyTitle="You haven't created any documents yet"
          emptyDescription="Start with a blank document or import a .txt / .md file."
          emptyAction={primaryActions}
          hasItems={hasOwnedDocs}
        >
          {ownedItems.map((item) => (
            <DocumentRow
              key={item.id}
              title={item.title}
              subtitle={item.subtitle}
              badgeLabel={item.badgeLabel}
              badgeVariant="default"
              disableRow={anyBusy}
              onOpenClick={() => onOpenItem(item.id)}
              secondaryActionLabel="Delete"
              secondaryActionLoadingLabel="Deleting..."
              isSecondaryLoading={deletingItemId === item.id}
              onSecondaryActionClick={() => onDeleteItem(item.id)}
            />
          ))}
        </DocumentSection>

        <DocumentSection
          heading="Shared with me"
          countLabel={String(sharedItems.length)}
          description="Documents shared with you by other owners."
          emptyTitle="No shared documents yet"
          emptyDescription="Documents others share with your email will appear here."
          hasItems={sharedItems.length > 0}
        >
          {sharedItems.map((item) => (
            <DocumentRow
              key={item.id}
              title={item.title}
              subtitle={item.subtitle}
              badgeLabel={item.badgeLabel}
              badgeVariant="secondary"
              disableRow={anyBusy}
              onOpenClick={() => onOpenItem(item.id)}
            />
          ))}
        </DocumentSection>
      </main>
    </div>
  );
}
