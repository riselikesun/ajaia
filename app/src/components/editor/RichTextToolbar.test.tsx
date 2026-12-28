import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RichTextToolbar, type ToolbarActiveState } from "./RichTextToolbar";

const baseState: ToolbarActiveState = {
  block: "paragraph",
  bold: false,
  italic: false,
  underline: false,
  bulletList: false,
  orderedList: false,
  canUndo: true,
  canRedo: false,
};

describe("RichTextToolbar", () => {
  it("reflects active formatting states and dispatches commands", () => {
    const onCommand = vi.fn();
    render(
      <RichTextToolbar
        activeState={{ ...baseState, block: "h1", bold: true }}
        onCommand={onCommand}
      />
    );

    expect(
      screen.getByRole("button", { name: "Heading 1" }).getAttribute(
        "aria-pressed"
      )
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: "Bold" }).getAttribute("aria-pressed")
    ).toBe("true");
    expect(
      (screen.getByRole("button", { name: "Redo" }) as HTMLButtonElement)
        .disabled
    ).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Italic" }));
    fireEvent.click(screen.getByRole("button", { name: "Underline" }));
    fireEvent.click(screen.getByRole("button", { name: "Bulleted list" }));
    fireEvent.click(screen.getByRole("button", { name: "Numbered list" }));
    fireEvent.click(screen.getByRole("button", { name: "Heading 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));

    expect(onCommand.mock.calls.map((c) => c[0])).toEqual([
      "italic",
      "underline",
      "bulletList",
      "orderedList",
      "h2",
      "undo",
    ]);
  });

  it("disables all buttons when disableToolbar is true", () => {
    render(
      <RichTextToolbar
        activeState={baseState}
        disableToolbar
        onCommand={() => {}}
      />
    );

    const buttons = screen.getAllByRole("button") as HTMLButtonElement[];
    for (const button of buttons) {
      expect(button.disabled).toBe(true);
    }
  });
});
