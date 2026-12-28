import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ShareModalView } from "./ShareModalView";

describe("ShareModalView", () => {
  it("renders invite form and remove buttons for owner", () => {
    const onEmailChange = vi.fn();
    const onAddSubmit = vi.fn();
    const onRemoveClick = vi.fn();

    render(
      <ShareModalView
        isOpen
        onOpenChange={() => {}}
        documentTitle="Launch Brief"
        ownerPrimaryLabel="Alice Chen"
        ownerSecondaryLabel="alice@riselikesun.com"
        canManageAccess
        emailValue=""
        onEmailChange={onEmailChange}
        collaborators={[
          {
            id: "user_bob",
            primaryLabel: "Bob Patel",
            secondaryLabel: "bob@riselikesun.com",
          },
        ]}
        onAddSubmit={onAddSubmit}
        onRemoveClick={onRemoveClick}
      />
    );

    expect(screen.getByText('Share "Launch Brief"')).toBeTruthy();
    expect(screen.getByText("Owner")).toBeTruthy();
    expect(screen.getByText("Bob Patel")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Collaborator email"), {
      target: { value: "carol@riselikesun.com" },
    });
    expect(onEmailChange).toHaveBeenCalledWith("carol@riselikesun.com");

    fireEvent.click(screen.getByRole("button", { name: "Share document" }));
    expect(onAddSubmit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemoveClick).toHaveBeenCalledWith("user_bob");
  });

  it("hides invite form and remove buttons when canManageAccess is false", () => {
    render(
      <ShareModalView
        isOpen
        onOpenChange={() => {}}
        documentTitle="Launch Brief"
        ownerPrimaryLabel="Alice Chen"
        ownerSecondaryLabel="alice@riselikesun.com"
        canManageAccess={false}
        emailValue=""
        onEmailChange={() => {}}
        collaborators={[
          {
            id: "user_bob",
            primaryLabel: "Bob Patel",
            secondaryLabel: "bob@riselikesun.com",
          },
        ]}
        onAddSubmit={() => {}}
        onRemoveClick={() => {}}
      />
    );

    expect(
      screen.getByText("Only the document owner can add or remove collaborators.")
    ).toBeTruthy();
    expect(screen.queryByLabelText("Collaborator email")).toBeNull();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
    expect(screen.getByText("Collaborator")).toBeTruthy();
  });
});
