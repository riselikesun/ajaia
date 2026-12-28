import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FileUploadButton } from "./FileUploadButton";

describe("FileUploadButton", () => {
  it("renders trigger button, helper text, and forwards selected file", () => {
    const onFileSelect = vi.fn();
    render(
      <FileUploadButton
        label="Import (.txt / .md)"
        accept=".txt,.md"
        helperText="Supports .txt and .md (max 1 MB)"
        onFileSelect={onFileSelect}
      />
    );

    expect(screen.getByText("Supports .txt and .md (max 1 MB)")).toBeTruthy();

    const input = screen.getByLabelText("Import (.txt / .md)", {
      selector: "input",
    }) as HTMLInputElement;
    expect(input.accept).toBe(".txt,.md");

    const file = new File(["# Hello"], "notes.md", { type: "text/markdown" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFileSelect).toHaveBeenCalledWith(file);
  });

  it("disables trigger button during loading", () => {
    render(
      <FileUploadButton
        label="Import (.txt / .md)"
        loadingLabel="Importing..."
        isLoading
        onFileSelect={() => {}}
      />
    );

    const button = screen.getByRole("button", {
      name: "Importing...",
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });
});
