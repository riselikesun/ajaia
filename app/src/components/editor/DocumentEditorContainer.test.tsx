import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { DocumentDetailDTO } from "@/db/documents-repo";
import { DocumentEditorContainer } from "./DocumentEditorContainer";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
  }),
}));

const sampleDoc: DocumentDetailDTO = {
  id: "doc_launch",
  title: "Q3 Product Launch Brief",
  contentHtml: "<p>Welcome to Ajaia Docs.</p>",
  ownerId: "user_alice",
  ownerName: "Alice Chen",
  ownerEmail: "alice@riselikesun.com",
  isOwner: true,
  shareCount: 1,
  sharedWith: [
    {
      id: "user_bob",
      name: "Bob Patel",
      email: "bob@riselikesun.com",
    },
  ],
  createdAt: 1700000000000,
  updatedAt: 1700000000000,
};

describe("DocumentEditorContainer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders title, share count, toolbar, and saves title updates via PATCH", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ document: sampleDoc }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<DocumentEditorContainer initialDocument={sampleDoc} />);

    const titleInput = screen.getByLabelText(
      "Document title"
    ) as HTMLInputElement;
    expect(titleInput.value).toBe("Q3 Product Launch Brief");
    expect(screen.getByText("Saved")).toBeTruthy();
    expect(screen.getByText("Share (1)")).toBeTruthy();
    expect(screen.getByText("Owner")).toBeTruthy();

    fireEvent.change(titleInput, { target: { value: "Q3 Launch Plan" } });
    expect(screen.getByText("Unsaved changes")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/documents/doc_launch",
        expect.objectContaining({ method: "PATCH" })
      );
      expect(screen.getByText("Saved")).toBeTruthy();
    });
  });

  it("disables title renaming, hides Share controls, and renders shared-by badge for non-owners", () => {
    render(
      <DocumentEditorContainer
        initialDocument={{ ...sampleDoc, isOwner: false }}
      />
    );

    expect(screen.getByText("Shared by Alice Chen")).toBeTruthy();
    const titleInput = screen.getByLabelText(
      "Document title"
    ) as HTMLInputElement;
    expect(titleInput.disabled).toBe(true);
    expect(screen.queryByRole("button", { name: /Share/i })).toBeNull();
  });
});
