"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { AlertBannerVariant } from "@/components/common/AlertBanner";
import { ShareModalView } from "@/components/sharing/ShareModalView";
import type { UserDTO } from "@/lib/dal";
import { shareDocSchema } from "@/lib/validation";

export interface ShareModalContainerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  documentId: string;
  documentTitle: string;
  owner: UserDTO;
  isOwner: boolean;
  collaborators: UserDTO[];
  onCollaboratorsChange: (nextCollaborators: UserDTO[]) => void;
}

/**
 * Business-logic container for document sharing.
 * Contains zero UI layout; delegates rendering entirely to ShareModalView.
 */
export function ShareModalContainer({
  isOpen,
  onOpenChange,
  documentId,
  documentTitle,
  owner,
  isOwner,
  collaborators,
  onCollaboratorsChange,
}: ShareModalContainerProps) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | undefined>();
  const [bannerMessage, setBannerMessage] = React.useState<string | null>(null);
  const [bannerVariant, setBannerVariant] =
    React.useState<AlertBannerVariant>("error");
  const [isAdding, setIsAdding] = React.useState(false);
  const [removingId, setRemovingId] = React.useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setEmailError(undefined);
      setBannerMessage(null);
    }
    onOpenChange(nextOpen);
  };

  const handleAddSubmit = async () => {
    setBannerMessage(null);

    const parsed = shareDocSchema.safeParse({ email });
    if (!parsed.success) {
      setEmailError(
        parsed.error.issues[0]?.message ?? "Enter a valid email address"
      );
      return;
    }

    setEmailError(undefined);
    setIsAdding(true);

    try {
      const response = await fetch(`/api/documents/${documentId}/shares`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: parsed.data.email }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        user?: UserDTO;
        error?: string;
      };

      if (!response.ok || !payload.user) {
        setBannerVariant("error");
        setBannerMessage(payload.error || "Could not share document.");
        return;
      }

      const addedUser = payload.user;
      const alreadyListed = collaborators.some((c) => c.id === addedUser.id);
      if (!alreadyListed) {
        onCollaboratorsChange([...collaborators, addedUser]);
      }

      setEmail("");
      setBannerVariant("success");
      setBannerMessage(`Shared with ${addedUser.email}`);
      router.refresh();
    } catch {
      setBannerVariant("error");
      setBannerMessage("Network error while sharing document.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemove = async (userId: string) => {
    setBannerMessage(null);
    setRemovingId(userId);

    try {
      const response = await fetch(
        `/api/documents/${documentId}/shares/${userId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setBannerVariant("error");
        setBannerMessage(payload.error || "Could not remove collaborator.");
        return;
      }

      onCollaboratorsChange(collaborators.filter((c) => c.id !== userId));
      setBannerVariant("success");
      setBannerMessage("Access removed.");
      router.refresh();
    } catch {
      setBannerVariant("error");
      setBannerMessage("Network error while removing collaborator.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <ShareModalView
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      documentTitle={documentTitle}
      ownerPrimaryLabel={owner.name}
      ownerSecondaryLabel={owner.email}
      canManageAccess={isOwner}
      emailValue={email}
      onEmailChange={(val) => {
        setEmail(val);
        if (emailError) setEmailError(undefined);
      }}
      emailErrorMessage={emailError}
      bannerMessage={bannerMessage}
      bannerVariant={bannerVariant}
      onBannerDismiss={() => setBannerMessage(null)}
      isAdding={isAdding}
      onAddSubmit={handleAddSubmit}
      collaborators={collaborators.map((c) => ({
        id: c.id,
        primaryLabel: c.name,
        secondaryLabel: c.email,
      }))}
      removingId={removingId}
      onRemoveClick={handleRemove}
    />
  );
}
