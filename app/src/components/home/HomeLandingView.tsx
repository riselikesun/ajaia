"use client";

import * as React from "react";
import { FileText } from "lucide-react";
import { AccountBadgeAction } from "@/components/common/AccountBadgeAction";
import { AlertBanner } from "@/components/common/AlertBanner";
import { HeaderBar } from "@/components/common/HeaderBar";
import { InfoPanel, type InfoPanelItem } from "@/components/common/InfoPanel";

export interface HomeLandingViewProps {
  primaryAccountLabel: string;
  secondaryAccountLabel?: string;
  headerActionLabel: string;
  headerActionLoadingLabel?: string;
  disableHeaderActionButton?: boolean;
  isHeaderActionLoading?: boolean;
  onHeaderActionClick: () => void;
  bannerMessage?: string | null;
  onBannerDismiss?: () => void;
  panelHeading: string;
  panelDescription?: string;
  panelItems?: InfoPanelItem[];
}

/**
 * Pure UI landing shell for the authenticated workspace (Feature 1).
 * Composes HeaderBar, AccountBadgeAction, AlertBanner, and InfoPanel with zero business logic.
 */
export function HomeLandingView({
  primaryAccountLabel,
  secondaryAccountLabel,
  headerActionLabel,
  headerActionLoadingLabel,
  disableHeaderActionButton = false,
  isHeaderActionLoading = false,
  onHeaderActionClick,
  bannerMessage,
  onBannerDismiss,
  panelHeading,
  panelDescription,
  panelItems,
}: HomeLandingViewProps) {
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
            actionLabel={headerActionLabel}
            actionLoadingLabel={headerActionLoadingLabel}
            disableActionButton={disableHeaderActionButton}
            isActionLoading={isHeaderActionLoading}
            onActionClick={onHeaderActionClick}
          />
        }
      />

      <main className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-10 sm:px-6">
        {bannerMessage && (
          <AlertBanner
            variant="error"
            message={bannerMessage}
            onDismiss={onBannerDismiss}
          />
        )}
        <InfoPanel
          heading={panelHeading}
          description={panelDescription}
          items={panelItems}
        />
      </main>
    </div>
  );
}
