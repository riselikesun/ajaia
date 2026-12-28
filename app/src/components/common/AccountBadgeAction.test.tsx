import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AccountBadgeAction } from "./AccountBadgeAction";

describe("AccountBadgeAction", () => {
  it("renders initials from multi-word label and triggers action click", () => {
    const onActionClick = vi.fn();
    render(
      <AccountBadgeAction
        primaryLabel="Alice Chen"
        secondaryLabel="alice@riselikesun.com"
        actionLabel="Sign out"
        onActionClick={onActionClick}
      />
    );

    expect(screen.getByText("AC")).toBeTruthy();
    expect(screen.getByText("Alice Chen")).toBeTruthy();
    expect(screen.getByText("alice@riselikesun.com")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(onActionClick).toHaveBeenCalledTimes(1);
  });

  it("derives two-letter initials from a single word and handles loading state", () => {
    render(
      <AccountBadgeAction
        primaryLabel="Bob"
        actionLabel="Sign out"
        actionLoadingLabel="Signing out..."
        isActionLoading
        onActionClick={() => {}}
      />
    );

    expect(screen.getByText("BO")).toBeTruthy();
    const button = screen.getByRole("button", { name: "Signing out..." });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });
});
