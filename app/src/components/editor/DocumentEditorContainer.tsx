"use client";

import * as React from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { DocumentEditorView } from "@/components/editor/DocumentEditorView";
import type {
  ToolbarActiveState,
  ToolbarCommand,
} from "@/components/editor/RichTextToolbar";
import { ShareModalContainer } from "@/components/sharing/ShareModalContainer";
import type { DocumentDetailDTO } from "@/db/documents-repo";
import type { UserDTO } from "@/lib/dal";
import {
  useDocumentAutosave,
  type SaveStatus,
} from "@/lib/useDocumentAutosave";

export interface DocumentEditorContainerProps {
  initialDocument: DocumentDetailDTO;
}

const DEFAULT_TOOLBAR_STATE: ToolbarActiveState = {
  block: "paragraph",
  bold: false,
  italic: false,
  underline: false,
  bulletList: false,
  orderedList: false,
  canUndo: false,
  canRedo: false,
};

const SAVE_STATUS_META: Record<
  SaveStatus,
  {
    label: string;
    variant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  saved: { label: "Saved", variant: "outline" },
  dirty: { label: "Unsaved changes", variant: "secondary" },
  saving: { label: "Saving...", variant: "secondary" },
  error: { label: "Save failed", variant: "destructive" },
};

/**
 * Business-logic container managing Tiptap editor instance, debounced auto-save,
 * title persistence, and ShareModal state with zero UI markup.
 */
export function DocumentEditorContainer({
  initialDocument,
}: DocumentEditorContainerProps) {
  const [isShareOpen, setIsShareOpen] = React.useState(false);
  const [collaborators, setCollaborators] = React.useState<UserDTO[]>(
    initialDocument.sharedWith
  );

  const autosave = useDocumentAutosave({
    documentId: initialDocument.id,
    initialTitle: initialDocument.title,
    initialContentHtml: initialDocument.contentHtml,
    allowTitleEdit: initialDocument.isOwner,
  });

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        blockquote: false,
        codeBlock: false,
        code: false,
        horizontalRule: false,
        strike: false,
        link: false,
      }),
    ],
    content: initialDocument.contentHtml,
    onUpdate: ({ editor: activeEditor }) => {
      autosave.updateContentHtml(activeEditor.getHTML());
    },
  });

  const toolbarActiveState = useEditorState({
    editor,
    selector: ({ editor: activeEditor }): ToolbarActiveState => {
      if (!activeEditor) return DEFAULT_TOOLBAR_STATE;

      const block = activeEditor.isActive("heading", { level: 1 })
        ? "h1"
        : activeEditor.isActive("heading", { level: 2 })
          ? "h2"
          : activeEditor.isActive("heading", { level: 3 })
            ? "h3"
            : "paragraph";

      return {
        block,
        bold: activeEditor.isActive("bold"),
        italic: activeEditor.isActive("italic"),
        underline: activeEditor.isActive("underline"),
        bulletList: activeEditor.isActive("bulletList"),
        orderedList: activeEditor.isActive("orderedList"),
        canUndo: activeEditor.can().undo(),
        canRedo: activeEditor.can().redo(),
      };
    },
  });

  const handleToolbarCommand = (command: ToolbarCommand) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    const handlers: Record<ToolbarCommand, () => void> = {
      paragraph: () => chain.setParagraph().run(),
      h1: () => chain.toggleHeading({ level: 1 }).run(),
      h2: () => chain.toggleHeading({ level: 2 }).run(),
      h3: () => chain.toggleHeading({ level: 3 }).run(),
      bold: () => chain.toggleBold().run(),
      italic: () => chain.toggleItalic().run(),
      underline: () => chain.toggleUnderline().run(),
      bulletList: () => chain.toggleBulletList().run(),
      orderedList: () => chain.toggleOrderedList().run(),
      undo: () => chain.undo().run(),
      redo: () => chain.redo().run(),
    };
    handlers[command]();
  };

  const statusMeta = SAVE_STATUS_META[autosave.saveStatus];
  const shareCount = collaborators.length;

  return (
    <DocumentEditorView
      titleValue={autosave.title}
      onTitleChange={autosave.updateTitle}
      onTitleBlur={autosave.commitTitleOnBlur}
      disableTitleInput={!initialDocument.isOwner}
      saveStatusLabel={statusMeta.label}
      saveStatusVariant={statusMeta.variant}
      isSaving={autosave.saveStatus === "saving"}
      disableSaveButton={autosave.saveStatus === "saved"}
      onSaveClick={() => void autosave.saveNow()}
      accessBadgeLabel={
        initialDocument.isOwner
          ? "Owner"
          : `Shared by ${initialDocument.ownerName}`
      }
      accessBadgeVariant={initialDocument.isOwner ? "default" : "secondary"}
      showShareButton={initialDocument.isOwner}
      shareButtonLabel={shareCount > 0 ? `Share (${shareCount})` : "Share"}
      onShareClick={() => setIsShareOpen(true)}
      bannerMessage={autosave.errorMessage}
      bannerActionLabel={autosave.errorMessage ? "Retry" : undefined}
      onBannerAction={
        autosave.errorMessage ? () => void autosave.saveNow() : undefined
      }
      onBannerDismiss={autosave.clearError}
      toolbarActiveState={toolbarActiveState ?? DEFAULT_TOOLBAR_STATE}
      disableToolbar={!editor}
      onToolbarCommand={handleToolbarCommand}
      editorSlot={<EditorContent editor={editor} />}
      shareDialogSlot={
        initialDocument.isOwner ? (
          <ShareModalContainer
            isOpen={isShareOpen}
            onOpenChange={setIsShareOpen}
            documentId={initialDocument.id}
            documentTitle={autosave.title.trim() || initialDocument.title}
            owner={{
              id: initialDocument.ownerId,
              name: initialDocument.ownerName,
              email: initialDocument.ownerEmail,
            }}
            isOwner={initialDocument.isOwner}
            collaborators={collaborators}
            onCollaboratorsChange={setCollaborators}
          />
        ) : null
      }
    />
  );
}
