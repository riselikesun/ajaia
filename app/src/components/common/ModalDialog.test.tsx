import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ModalDialog } from "./ModalDialog";

describe("ModalDialog", () => {
  it("renders title, description, and children when open", () => {
    render(
      <ModalDialog
        isOpen
        onOpenChange={() => {}}
        title="Dialog Title"
        description="Dialog description"
      >
        <div>Body content</div>
      </ModalDialog>
    );

    expect(screen.getByText("Dialog Title")).toBeTruthy();
    expect(screen.getByText("Dialog description")).toBeTruthy();
    expect(screen.getByText("Body content")).toBeTruthy();
  });

  it("hides content when closed and triggers onOpenChange on close click", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <ModalDialog
        isOpen={false}
        onOpenChange={onOpenChange}
        title="Hidden Title"
      >
        <div>Hidden body</div>
      </ModalDialog>
    );

    expect(screen.queryByText("Hidden Title")).toBeNull();

    rerender(
      <ModalDialog isOpen onOpenChange={onOpenChange} title="Visible Title">
        <div>Body</div>
      </ModalDialog>
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });
});
