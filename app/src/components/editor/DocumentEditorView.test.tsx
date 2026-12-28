import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DocumentEditorView } from "./DocumentEditorView";

const defaultToolbarState = {
  block: "paragraph" as const,
  bold: false,
  italic: false,
  underline: false,
  bulletList: false,
  orderedList: false,
  canUndo: false,
  canRedo: false,
};

describe("DocumentEditorView", () => {
  it("renders title input, badges, toolbar, editorSlot, and forwards user actions", () => {
    const onTitleChange = vi.fn();
    const onTitleBlur = vi.fn();
    const onSaveClick = vi.fn();
    const onShareClick = vi.fn();
    const onToolbarCommand = vi.fn();

    render(
      <DocumentEditorView
        titleValue="Product Spec"
        onTitleChange={onTitleChange}
        onTitleBlur={onTitleBlur}
        saveStatusLabel="Saved"
        onSaveClick={onSaveClick}
        accessBadgeLabel="Owner"
        shareButtonLabel="Share"
        onShareClick={onShareClick}
        toolbarActiveState={defaultToolbarState}
        onToolbarCommand={onToolbarCommand}
        editorSlot={<div>Rich editor canvas</div>}
      />
    );

    const titleInput = screen.getByLabelText(
      "Document title"
    ) as HTMLInputElement;
    expect(titleInput.value).toBe("Product Spec");
    expect(screen.getByText("Saved")).toBeTruthy();
    expect(screen.getByText("Owner")).toBeTruthy();
    expect(screen.getByText("Rich editor canvas")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /Back to documents/ }).getAttribute("href")
    ).toBe("/");

    fireEvent.change(titleInput, { target: { value: "Product Spec v2" } });
    expect(onTitleChange).toHaveBeenCalledWith("Product Spec v2");

    fireEvent.blur(titleInput);
    expect(onTitleBlur).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSaveClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(onShareClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(onToolbarCommand).toHaveBeenCalledWith("bold");
  });

  it("displays error banner with retry action", () => {
    const onBannerAction = vi.fn();
    render(
      <DocumentEditorView
        titleValue="Spec"
        onTitleChange={() => {}}
        saveStatusLabel="Save failed"
        onSaveClick={() => {}}
        accessBadgeLabel="Shared by Alice"
        shareButtonLabel="Sharing (1)"
        onShareClick={() => {}}
        bannerMessage="Could not save changes"
        bannerActionLabel="Retry"
        onBannerAction={onBannerAction}
        toolbarActiveState={defaultToolbarState}
        onToolbarCommand={() => {}}
        editorSlot={<div />}
      />
    );

    expect(screen.getByText("Could not save changes")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onBannerAction).toHaveBeenCalledTimes(1);
  });

  it("supports disabled title input and hiding the Share button", () => {
    render(
      <DocumentEditorView
        titleValue="Locked Title"
        onTitleChange={() => {}}
        disableTitleInput={true}
        saveStatusLabel="Saved"
        onSaveClick={() => {}}
        accessBadgeLabel="Shared by Alice"
        showShareButton={false}
        toolbarActiveState={defaultToolbarState}
        onToolbarCommand={() => {}}
        editorSlot={<div />}
      />
    );

    const titleInput = screen.getByLabelText(
      "Document title"
    ) as HTMLInputElement;
    expect(titleInput.disabled).toBe(true);
    expect(screen.queryByRole("button", { name: /Share/i })).toBeNull();
  });
});
