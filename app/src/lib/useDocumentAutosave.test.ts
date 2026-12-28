import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useDocumentAutosave } from "./useDocumentAutosave";

describe("useDocumentAutosave", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("debounces content and title edits and sends PATCH on flush", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() =>
      useDocumentAutosave({
        documentId: "doc_1",
        initialTitle: "Draft",
        initialContentHtml: "<p>Initial</p>",
        debounceMs: 500,
      })
    );

    expect(result.current.saveStatus).toBe("saved");

    act(() => {
      result.current.updateTitle("Updated Draft");
      result.current.updateContentHtml("<p>Updated</p>");
    });
    expect(result.current.saveStatus).toBe("dirty");
    expect(fetchMock).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/documents/doc_1",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({
          title: "Updated Draft",
          contentHtml: "<p>Updated</p>",
        }),
      })
    );
    expect(result.current.saveStatus).toBe("saved");
  });

  it("surfaces error state on failed save and restores empty title on blur", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Save rejected" }), {
        status: 500,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() =>
      useDocumentAutosave({
        documentId: "doc_1",
        initialTitle: "Safe Title",
        initialContentHtml: "<p>Initial</p>",
      })
    );

    act(() => {
      result.current.updateTitle("   ");
    });
    act(() => {
      result.current.commitTitleOnBlur();
    });
    expect(result.current.title).toBe("Safe Title");

    act(() => {
      result.current.updateContentHtml("<p>Modified</p>");
    });

    await act(async () => {
      await result.current.saveNow();
    });

    expect(result.current.saveStatus).toBe("error");
    expect(result.current.errorMessage).toBe("Save rejected");
  });

  it("omits title from PATCH payload and ignores title edits when allowTitleEdit is false", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() =>
      useDocumentAutosave({
        documentId: "doc_shared",
        initialTitle: "Owner Title",
        initialContentHtml: "<p>Initial</p>",
        allowTitleEdit: false,
        debounceMs: 400,
      })
    );

    act(() => {
      result.current.updateTitle("Unauthorized Rename");
      result.current.commitTitleOnBlur();
      result.current.updateContentHtml("<p>Collaborator edit</p>");
    });

    expect(result.current.title).toBe("Owner Title");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(400);
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/documents/doc_shared",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({
          contentHtml: "<p>Collaborator edit</p>",
        }),
      })
    );
    expect(result.current.saveStatus).toBe("saved");
  });
});
