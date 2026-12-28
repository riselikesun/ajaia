import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FormField } from "./FormField";

describe("FormField", () => {
  it("renders label, helper text, and fires onChange with typed value", () => {
    const onChange = vi.fn();
    render(
      <FormField
        id="doc-title"
        label="Document title"
        value=""
        onChange={onChange}
        helperText="Keep it concise"
        required
      />
    );

    const input = screen.getByLabelText(/Document title/) as HTMLInputElement;
    expect(input.required).toBe(true);
    expect(screen.getByText("Keep it concise")).toBeTruthy();

    fireEvent.change(input, { target: { value: "Roadmap" } });
    expect(onChange).toHaveBeenCalledWith("Roadmap");
  });

  it("displays errorMessage with alert role and marks input invalid", () => {
    render(
      <FormField
        id="email"
        label="Email"
        value="bad"
        onChange={() => {}}
        helperText="Should stay hidden on error"
        errorMessage="Enter a valid email"
      />
    );

    const input = screen.getByLabelText("Email");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Enter a valid email");
    expect(screen.queryByText("Should stay hidden on error")).toBeNull();
  });

  it("disables input when disableInput is true", () => {
    render(
      <FormField
        id="readonly"
        label="Locked"
        value="Value"
        onChange={() => {}}
        disableInput
      />
    );

    const input = screen.getByLabelText("Locked") as HTMLInputElement;
    expect(input.disabled).toBe(true);
  });

  it("toggles password visibility locally when type is password", () => {
    render(
      <FormField
        id="secret"
        label="Password"
        type="password"
        value="secret123"
        onChange={() => {}}
      />
    );

    const input = screen.getByLabelText("Password") as HTMLInputElement;
    expect(input.type).toBe("password");

    fireEvent.click(screen.getByRole("button", { name: "Show value" }));
    expect(input.type).toBe("text");

    fireEvent.click(screen.getByRole("button", { name: "Hide value" }));
    expect(input.type).toBe("password");
  });
});
