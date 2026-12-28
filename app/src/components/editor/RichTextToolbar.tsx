"use client";

import * as React from "react";
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Underline,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

export type ToolbarCommand =
  | "paragraph"
  | "h1"
  | "h2"
  | "h3"
  | "bold"
  | "italic"
  | "underline"
  | "bulletList"
  | "orderedList"
  | "undo"
  | "redo";

export interface ToolbarActiveState {
  block: "paragraph" | "h1" | "h2" | "h3";
  bold: boolean;
  italic: boolean;
  underline: boolean;
  bulletList: boolean;
  orderedList: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

export interface RichTextToolbarProps {
  activeState: ToolbarActiveState;
  disableToolbar?: boolean;
  onCommand: (command: ToolbarCommand) => void;
  className?: string;
}

interface ToolbarButtonDef {
  command: ToolbarCommand;
  label: string;
  isActive: boolean;
  disabled?: boolean;
  content: React.ReactNode;
}

/**
 * Pure rich-text formatting toolbar with UI-only props and focus-preserving mousedown.
 */
export function RichTextToolbar({
  activeState,
  disableToolbar = false,
  onCommand,
  className,
}: RichTextToolbarProps) {
  const blockButtons: ToolbarButtonDef[] = [
    {
      command: "paragraph",
      label: "Normal text",
      isActive: activeState.block === "paragraph",
      content: <span className="px-1 text-xs font-medium">Normal</span>,
    },
    {
      command: "h1",
      label: "Heading 1",
      isActive: activeState.block === "h1",
      content: <Heading1 className="size-4" aria-hidden="true" />,
    },
    {
      command: "h2",
      label: "Heading 2",
      isActive: activeState.block === "h2",
      content: <Heading2 className="size-4" aria-hidden="true" />,
    },
    {
      command: "h3",
      label: "Heading 3",
      isActive: activeState.block === "h3",
      content: <Heading3 className="size-4" aria-hidden="true" />,
    },
  ];

  const markButtons: ToolbarButtonDef[] = [
    {
      command: "bold",
      label: "Bold",
      isActive: activeState.bold,
      content: <Bold className="size-4" aria-hidden="true" />,
    },
    {
      command: "italic",
      label: "Italic",
      isActive: activeState.italic,
      content: <Italic className="size-4" aria-hidden="true" />,
    },
    {
      command: "underline",
      label: "Underline",
      isActive: activeState.underline,
      content: <Underline className="size-4" aria-hidden="true" />,
    },
  ];

  const listButtons: ToolbarButtonDef[] = [
    {
      command: "bulletList",
      label: "Bulleted list",
      isActive: activeState.bulletList,
      content: <List className="size-4" aria-hidden="true" />,
    },
    {
      command: "orderedList",
      label: "Numbered list",
      isActive: activeState.orderedList,
      content: <ListOrdered className="size-4" aria-hidden="true" />,
    },
  ];

  const historyButtons: ToolbarButtonDef[] = [
    {
      command: "undo",
      label: "Undo",
      isActive: false,
      disabled: !activeState.canUndo,
      content: <Undo2 className="size-4" aria-hidden="true" />,
    },
    {
      command: "redo",
      label: "Redo",
      isActive: false,
      disabled: !activeState.canRedo,
      content: <Redo2 className="size-4" aria-hidden="true" />,
    },
  ];

  const renderGroup = (items: ToolbarButtonDef[]) => (
    <div className="flex items-center gap-1">
      {items.map((item) => (
        <Button
          key={item.command}
          type="button"
          size="sm"
          variant={item.isActive ? "secondary" : "ghost"}
          aria-label={item.label}
          aria-pressed={item.isActive}
          title={item.label}
          disabled={disableToolbar || item.disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onCommand(item.command)}
          className={cn(
            "h-8 px-2",
            item.isActive && "bg-slate-200/80 text-foreground"
          )}
        >
          {item.content}
        </Button>
      ))}
    </div>
  );

  return (
    <div
      role="toolbar"
      aria-label="Formatting toolbar"
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-1.5 shadow-xs",
        className
      )}
    >
      {renderGroup(blockButtons)}
      <span className="h-5 w-px bg-border" aria-hidden="true" />
      {renderGroup(markButtons)}
      <span className="h-5 w-px bg-border" aria-hidden="true" />
      {renderGroup(listButtons)}
      <span className="h-5 w-px bg-border" aria-hidden="true" />
      {renderGroup(historyButtons)}
    </div>
  );
}
