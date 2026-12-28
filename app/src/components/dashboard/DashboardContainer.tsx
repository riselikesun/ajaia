"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  DashboardView,
  type DashboardListItem,
} from "@/components/dashboard/DashboardView";
import type { DocumentSummaryDTO } from "@/db/documents-repo";
import type { UserDTO } from "@/lib/dal";
import { useAsyncAction } from "@/lib/useAsyncAction";

const MAX_UPLOAD_BYTES = 1_048_576;

export interface DashboardContainerProps {
  user: UserDTO;
  initialOwned: DocumentSummaryDTO[];
  initialShared: DocumentSummaryDTO[];
}

function formatUpdatedTimestamp(epochMs: number): string {
  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(epochMs));
  return `Updated ${formatted} UTC`;
}

async function readApiError(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: string };
    return payload.error || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Business-logic container for the documents dashboard.
 * Contains zero UI layout or Tailwind classes; delegates rendering to DashboardView.
 */
export function DashboardContainer({
  user,
  initialOwned,
  initialShared,
}: DashboardContainerProps) {
  const router = useRouter();

  const [deletedIds, setDeletedIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = React.useState<string | null>(null);

  const visibleOwnedDocs = initialOwned.filter(
    (doc) => !deletedIds.has(doc.id)
  );

  const signOutAction = useAsyncAction();
  const createAction = useAsyncAction();
  const importAction = useAsyncAction();

  const clearAllErrors = () => {
    setBannerMessage(null);
    signOutAction.clearError();
    createAction.clearError();
    importAction.clearError();
  };

  const activeBanner =
    bannerMessage ??
    createAction.errorMessage ??
    importAction.errorMessage ??
    signOutAction.errorMessage;

  const handleSignOut = async () => {
    clearAllErrors();
    await signOutAction.run(async () => {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error(await readApiError(response, "Could not sign out."));
      }
      router.replace("/login");
      router.refresh();
    }, "Network error while signing out.");
  };

  const handleCreateDocument = async () => {
    clearAllErrors();
    await createAction.run(async () => {
      const response = await fetch("/api/documents", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Could not create document.")
        );
      }
      const payload = (await response.json()) as {
        document: { id: string };
      };
      router.push(`/docs/${payload.document.id}`);
    }, "Network error while creating document.");
  };

  const handleImportFile = async (file: File) => {
    clearAllErrors();

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".txt") && !lower.endsWith(".md")) {
      setBannerMessage(
        "Unsupported file type. Only .txt and .md files are supported."
      );
      return;
    }
    if (file.size <= 0) {
      setBannerMessage("Uploaded file is empty.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setBannerMessage("File size exceeds the 1 MB maximum limit.");
      return;
    }

    await importAction.run(async () => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/documents/import", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "Could not import document.")
        );
      }
      const payload = (await response.json()) as {
        document: { id: string };
      };
      router.push(`/docs/${payload.document.id}`);
    }, "Network error while importing file.");
  };

  const handleDeleteDocument = async (id: string) => {
    clearAllErrors();
    setDeletingId(id);
    try {
      const response = await fetch(`/api/documents/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setBannerMessage(
          await readApiError(response, "Could not delete document.")
        );
        return;
      }
      setDeletedIds((prev) => new Set(prev).add(id));
      router.refresh();
    } catch {
      setBannerMessage("Network error while deleting document.");
    } finally {
      setDeletingId(null);
    }
  };

  const ownedItems: DashboardListItem[] = visibleOwnedDocs.map((doc) => ({
    id: doc.id,
    title: doc.title,
    subtitle: formatUpdatedTimestamp(doc.updatedAt),
    badgeLabel:
      doc.shareCount > 0 ? `Owner · Shared (${doc.shareCount})` : "Owner",
  }));

  const sharedItems: DashboardListItem[] = initialShared.map((doc) => ({
    id: doc.id,
    title: doc.title,
    subtitle: formatUpdatedTimestamp(doc.updatedAt),
    badgeLabel: `Shared by ${doc.ownerName}`,
  }));

  return (
    <DashboardView
      primaryAccountLabel={user.name}
      secondaryAccountLabel={user.email}
      isSigningOut={signOutAction.isPending}
      onSignOutClick={handleSignOut}
      bannerMessage={activeBanner}
      onBannerDismiss={clearAllErrors}
      isCreating={createAction.isPending}
      onCreateClick={handleCreateDocument}
      isImporting={importAction.isPending}
      onImportFileSelect={handleImportFile}
      ownedItems={ownedItems}
      sharedItems={sharedItems}
      deletingItemId={deletingId}
      onOpenItem={(id) => router.push(`/docs/${id}`)}
      onDeleteItem={handleDeleteDocument}
    />
  );
}
