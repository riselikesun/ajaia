import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ActionButton } from "./ActionButton";

describe("ActionButton", () => {
  it("renders label and calls onClick when enabled", () => {
    const onClick = vi.fn();
    render(<ActionButton onClick={onClick}>Save changes</ActionButton>);

    const button = screen.getByRole("button", { name: "Save changes" });
    expect((button as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("disables interaction when disableButton is true", () => {
    const onClick = vi.fn();
    render(
      <ActionButton disableButton onClick={onClick}>
        Save changes
      </ActionButton>
    );

    const button = screen.getByRole("button", { name: "Save changes" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("shows loadingLabel and disables button when isLoading is true", () => {
    render(
      <ActionButton isLoading loadingLabel="Saving...">
        Save changes
      </ActionButton>
    );

    const button = screen.getByRole("button", { name: "Saving..." });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });
});
