import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { HomeLandingView } from "./HomeLandingView";

describe("HomeLandingView", () => {
  it("renders account header, info panel items, and forwards action clicks", () => {
    const onHeaderActionClick = vi.fn();

    render(
      <HomeLandingView
        primaryAccountLabel="Alice Chen"
        secondaryAccountLabel="alice@riselikesun.com"
        headerActionLabel="Sign out"
        onHeaderActionClick={onHeaderActionClick}
        panelHeading="Workspace Ready"
        panelDescription="Authenticated landing page"
        panelItems={[
          { label: "Session", detail: "Active", badgeText: "Verified" },
        ]}
      />
    );

    expect(screen.getByText("Ajaia Docs")).toBeTruthy();
    expect(screen.getByText("Alice Chen")).toBeTruthy();
    expect(screen.getByText("alice@riselikesun.com")).toBeTruthy();
    expect(screen.getByText("Workspace Ready")).toBeTruthy();
    expect(screen.getByText("Authenticated landing page")).toBeTruthy();
    expect(screen.getByText("Verified")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(onHeaderActionClick).toHaveBeenCalledTimes(1);
  });

  it("disables header action button during loading", () => {
    render(
      <HomeLandingView
        primaryAccountLabel="Alice Chen"
        headerActionLabel="Sign out"
        headerActionLoadingLabel="Signing out..."
        isHeaderActionLoading
        disableHeaderActionButton
        onHeaderActionClick={() => {}}
        panelHeading="Workspace"
      />
    );

    const button = screen.getByRole("button", {
      name: "Signing out...",
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("renders optional error banner and dismiss callback", () => {
    const onBannerDismiss = vi.fn();
    render(
      <HomeLandingView
        primaryAccountLabel="Alice Chen"
        headerActionLabel="Sign out"
        onHeaderActionClick={() => {}}
        bannerMessage="Could not sign out"
        onBannerDismiss={onBannerDismiss}
        panelHeading="Workspace"
      />
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "Could not sign out"
    );
    fireEvent.click(screen.getByRole("button", { name: "Dismiss banner" }));
    expect(onBannerDismiss).toHaveBeenCalledTimes(1);
  });
});
