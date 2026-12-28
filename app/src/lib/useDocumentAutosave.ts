"use client";

import * as React from "react";

export type SaveStatus = "saved" | "dirty" | "saving" | "error";

export interface UseDocumentAutosaveOptions {
  documentId: string;
  initialTitle: string;
  initialContentHtml: string;
  allowTitleEdit?: boolean;
  debounceMs?: number;
}

export interface UseDocumentAutosaveResult {
  title: string;
  saveStatus: SaveStatus;
  errorMessage: string | null;
  clearError: () => void;
  updateTitle: (nextTitle: string) => void;
  commitTitleOnBlur: () => void;
  updateContentHtml: (nextHtml: string) => void;
  saveNow: () => Promise<void>;
}

/**
 * Coordinates debounced auto-save, Cmd/Ctrl+S immediate save, empty-title guard,
 * in-flight edit coalescing, and beforeunload dirty-state protection.
 */
export function useDocumentAutosave({
  documentId,
  initialTitle,
  initialContentHtml,
  allowTitleEdit = true,
  debounceMs = 900,
}: UseDocumentAutosaveOptions): UseDocumentAutosaveResult {
  const [title, setTitle] = React.useState(initialTitle);
  const [saveStatus, setSaveStatus] = React.useState<SaveStatus>("saved");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const latestTitleRef = React.useRef(initialTitle);
  const latestHtmlRef = React.useRef(initialContentHtml);
  const lastSavedTitleRef = React.useRef(initialTitle);
  const lastSavedHtmlRef = React.useRef(initialContentHtml);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = React.useRef(false);
  const pendingFollowUpRef = React.useRef(false);
  const mountedRef = React.useRef(true);

  const clearScheduledTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const flushSave = React.useCallback(async () => {
    clearScheduledTimer();

    if (inFlightRef.current) {
      pendingFollowUpRef.current = true;
      return;
    }

    inFlightRef.current = true;

    try {
      do {
        pendingFollowUpRef.current = false;

        const normalizedTitle = allowTitleEdit
          ? latestTitleRef.current.trim() ||
            lastSavedTitleRef.current ||
            "Untitled Document"
          : lastSavedTitleRef.current;
        const contentToSave = latestHtmlRef.current;
        const titleChanged =
          allowTitleEdit && normalizedTitle !== lastSavedTitleRef.current;
        const contentChanged = contentToSave !== lastSavedHtmlRef.current;

        if (!titleChanged && !contentChanged) {
          if (mountedRef.current) {
            setSaveStatus("saved");
          }
          break;
        }

        if (mountedRef.current) {
          setSaveStatus("saving");
          setErrorMessage(null);
        }

        const payload = allowTitleEdit
          ? { title: normalizedTitle, contentHtml: contentToSave }
          : { contentHtml: contentToSave };

        try {
          const response = await fetch(`/api/documents/${documentId}`, {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          });

          if (!response.ok) {
            let message = "Could not save changes.";
            try {
              const payload = (await response.json()) as { error?: string };
              if (payload.error) message = payload.error;
            } catch {
              // Keep generic fallback
            }
            if (mountedRef.current) {
              setSaveStatus("error");
              setErrorMessage(message);
            }
            break;
          }

          lastSavedTitleRef.current = normalizedTitle;
          lastSavedHtmlRef.current = contentToSave;

          if (mountedRef.current) {
            const hasNewerChanges =
              (allowTitleEdit &&
                latestTitleRef.current.trim() !== normalizedTitle) ||
              latestHtmlRef.current !== contentToSave;
            setSaveStatus(hasNewerChanges ? "dirty" : "saved");
          }
        } catch {
          if (mountedRef.current) {
            setSaveStatus("error");
            setErrorMessage("Network error while saving changes.");
          }
          break;
        }
      } while (pendingFollowUpRef.current && mountedRef.current);
    } finally {
      inFlightRef.current = false;
    }
  }, [allowTitleEdit, clearScheduledTimer, documentId]);

  const scheduleSave = React.useCallback(() => {
    clearScheduledTimer();
    timerRef.current = setTimeout(() => {
      void flushSave();
    }, debounceMs);
  }, [clearScheduledTimer, debounceMs, flushSave]);

  const updateTitle = React.useCallback(
    (nextTitle: string) => {
      if (!allowTitleEdit) return;
      setTitle(nextTitle);
      latestTitleRef.current = nextTitle;
      setSaveStatus("dirty");
      setErrorMessage(null);
      if (nextTitle.trim().length > 0) {
        scheduleSave();
      }
    },
    [allowTitleEdit, scheduleSave]
  );

  const commitTitleOnBlur = React.useCallback(() => {
    if (!allowTitleEdit) return;
    const trimmed = latestTitleRef.current.trim();
    const resolved = trimmed || lastSavedTitleRef.current || "Untitled Document";
    if (resolved !== latestTitleRef.current) {
      latestTitleRef.current = resolved;
      setTitle(resolved);
    }
    if (resolved !== lastSavedTitleRef.current) {
      void flushSave();
    }
  }, [allowTitleEdit, flushSave]);

  const updateContentHtml = React.useCallback(
    (nextHtml: string) => {
      if (nextHtml === latestHtmlRef.current) return;
      latestHtmlRef.current = nextHtml;
      setSaveStatus("dirty");
      setErrorMessage(null);
      scheduleSave();
    },
    [scheduleSave]
  );

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearScheduledTimer();
    };
  }, [clearScheduledTimer]);

  React.useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (saveStatus === "dirty" || saveStatus === "saving") {
        event.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveStatus]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void flushSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flushSave]);

  return {
    title,
    saveStatus,
    errorMessage,
    clearError: () => setErrorMessage(null),
    updateTitle,
    commitTitleOnBlur,
    updateContentHtml,
    saveNow: flushSave,
  };
}
