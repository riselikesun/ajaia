import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AlertBanner } from "./AlertBanner";

describe("AlertBanner", () => {
  it("renders message and triggers action and dismiss callbacks", () => {
    const onAction = vi.fn();
    const onDismiss = vi.fn();
    render(
      <AlertBanner
        variant="error"
        message="Something failed"
        actionLabel="Retry"
        onAction={onAction}
        onDismiss={onDismiss}
      />
    );

    expect(screen.getByRole("alert").textContent).toContain("Something failed");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onAction).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss banner" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("supports success and info variants without action buttons", () => {
    const { rerender } = render(
      <AlertBanner variant="success" message="Saved cleanly" />
    );
    expect(screen.getByText("Saved cleanly")).toBeTruthy();

    rerender(<AlertBanner variant="info" message="Read-only preview" />);
    expect(screen.getByText("Read-only preview")).toBeTruthy();
  });
});
