import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DocumentRow } from "./DocumentRow";

describe("DocumentRow", () => {
  it("renders title, subtitle, badge, and fires open/secondary actions", () => {
    const onOpenClick = vi.fn();
    const onSecondaryActionClick = vi.fn();

    render(
      <DocumentRow
        title="Q3 Launch Brief"
        subtitle="Updated 2m ago"
        badgeLabel="Owner"
        onOpenClick={onOpenClick}
        secondaryActionLabel="Delete"
        onSecondaryActionClick={onSecondaryActionClick}
      />
    );

    expect(screen.getByText("Q3 Launch Brief")).toBeTruthy();
    expect(screen.getByText("Updated 2m ago")).toBeTruthy();
    expect(screen.getByText("Owner")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Q3 Launch Brief/ }));
    expect(onOpenClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onSecondaryActionClick).toHaveBeenCalledTimes(1);
  });

  it("omits secondary action when not provided and handles disableRow", () => {
    render(
      <DocumentRow
        title="Shared Note"
        badgeLabel="Shared by Alice"
        disableRow
        onOpenClick={() => {}}
      />
    );

    const openButton = screen.getByRole("button", {
      name: /Shared Note/,
    }) as HTMLButtonElement;
    expect(openButton.disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  });
});
