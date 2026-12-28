"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { HomeLandingView } from "@/components/home/HomeLandingView";
import type { UserDTO } from "@/lib/dal";

export interface HomeLandingContainerProps {
  user: UserDTO;
}

/**
 * Business-logic container for Feature 1's authenticated home view.
 * Handles sign-out API call and navigation, delegating all UI rendering to HomeLandingView.
 */
export function HomeLandingContainer({ user }: HomeLandingContainerProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleSignOut = async () => {
    setErrorMessage(null);
    setIsSigningOut(true);

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setErrorMessage("Could not sign out. Please try again.");
        return;
      }
      router.replace("/login");
      router.refresh();
    } catch {
      setErrorMessage("Network error while signing out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <HomeLandingView
      primaryAccountLabel={user.name}
      secondaryAccountLabel={user.email}
      headerActionLabel="Sign out"
      headerActionLoadingLabel="Signing out..."
      isHeaderActionLoading={isSigningOut}
      onHeaderActionClick={handleSignOut}
      bannerMessage={errorMessage}
      onBannerDismiss={() => setErrorMessage(null)}
      panelHeading={`Signed in as ${user.name}`}
      panelDescription="Authentication and session persistence are active."
      panelItems={[
        {
          label: "Account",
          detail: user.email,
          badgeText: "Active",
        },
        {
          label: "Session mechanism",
          detail: "Stateless HS256 JWT (HttpOnly cookie)",
          badgeText: "Verified",
        },
      ]}
    />
  );
}
