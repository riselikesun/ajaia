import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DashboardView } from "./DashboardView";

describe("DashboardView", () => {
  it("renders owned and shared sections clearly and forwards actions", () => {
    const onCreateClick = vi.fn();
    const onImportFileSelect = vi.fn();
    const onOpenItem = vi.fn();
    const onDeleteItem = vi.fn();
    const onSignOutClick = vi.fn();

    render(
      <DashboardView
        primaryAccountLabel="Bob Patel"
        secondaryAccountLabel="bob@riselikesun.com"
        onSignOutClick={onSignOutClick}
        onCreateClick={onCreateClick}
        onImportFileSelect={onImportFileSelect}
        ownedItems={[
          {
            id: "doc_1",
            title: "Eng Notes",
            subtitle: "Updated just now",
            badgeLabel: "Owner",
          },
        ]}
        sharedItems={[
          {
            id: "doc_2",
            title: "Launch Brief",
            subtitle: "Updated 5m ago",
            badgeLabel: "Shared by Alice Chen",
          },
        ]}
        onOpenItem={onOpenItem}
        onDeleteItem={onDeleteItem}
      />
    );

    expect(screen.getByText("My Documents")).toBeTruthy();
    expect(screen.getByText("Shared with me")).toBeTruthy();
    expect(screen.getByText("Supports .txt and .md (max 1 MB)")).toBeTruthy();
    expect(screen.getByText("Owner")).toBeTruthy();
    expect(screen.getByText("Shared by Alice Chen")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "New document" }));
    expect(onCreateClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Eng Notes/ }));
    expect(onOpenItem).toHaveBeenCalledWith("doc_1");

    fireEvent.click(screen.getByRole("button", { name: /Launch Brief/ }));
    expect(onOpenItem).toHaveBeenCalledWith("doc_2");

    // Only 1 Delete button (owned item only; shared item has no Delete)
    const deleteButtons = screen.getAllByRole("button", { name: "Delete" });
    expect(deleteButtons).toHaveLength(1);
    fireEvent.click(deleteButtons[0]);
    expect(onDeleteItem).toHaveBeenCalledWith("doc_1");

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(onSignOutClick).toHaveBeenCalledTimes(1);
  });

  it("renders empty states, inline empty-state actions, and error banner cleanly", () => {
    const onCreateClick = vi.fn();
    render(
      <DashboardView
        primaryAccountLabel="Carol Kim"
        onSignOutClick={() => {}}
        bannerMessage="Unsupported file type"
        onCreateClick={onCreateClick}
        onImportFileSelect={() => {}}
        ownedItems={[]}
        sharedItems={[]}
        onOpenItem={() => {}}
        onDeleteItem={() => {}}
      />
    );

    expect(screen.getByText("Workspace")).toBeTruthy();
    expect(screen.getByText("Unsupported file type")).toBeTruthy();
    expect(
      screen.getByText("You haven't created any documents yet")
    ).toBeTruthy();
    expect(screen.getByText("No shared documents yet")).toBeTruthy();

    // When ownedItems is empty, controls appear inside the empty section only (not duplicated top-right)
    const createButton = screen.getByRole("button", { name: "New document" });
    expect(screen.getByRole("button", { name: "Import (.txt / .md)" })).toBeTruthy();
    expect(screen.getByText("Supports .txt and .md (max 1 MB)")).toBeTruthy();

    fireEvent.click(createButton);
    expect(onCreateClick).toHaveBeenCalledTimes(1);
  });
});
