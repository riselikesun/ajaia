import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { DocumentSummaryDTO } from "@/db/documents-repo";
import { DashboardContainer } from "./DashboardContainer";

const mockPush = vi.fn();
const mockReplace = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    refresh: mockRefresh,
  }),
}));

const alice = {
  id: "user_alice",
  name: "Alice Chen",
  email: "alice@riselikesun.com",
};

const ownedSample: DocumentSummaryDTO[] = [
  {
    id: "doc_1",
    title: "Q3 Launch Brief",
    ownerId: "user_alice",
    ownerName: "Alice Chen",
    ownerEmail: "alice@riselikesun.com",
    isOwner: true,
    shareCount: 1,
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  },
];

const sharedSample: DocumentSummaryDTO[] = [
  {
    id: "doc_2",
    title: "Eng Notes",
    ownerId: "user_bob",
    ownerName: "Bob Patel",
    ownerEmail: "bob@riselikesun.com",
    isOwner: false,
    shareCount: 1,
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  },
];

describe("DashboardContainer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders owned & shared documents and creates a new document", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ document: { id: "doc_new" } }), {
        status: 201,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <DashboardContainer
        user={alice}
        initialOwned={ownedSample}
        initialShared={sharedSample}
      />
    );

    expect(screen.getByText("Q3 Launch Brief")).toBeTruthy();
    expect(screen.getByText("Owner · Shared (1)")).toBeTruthy();
    expect(screen.getByText("Eng Notes")).toBeTruthy();
    expect(screen.getByText("Shared by Bob Patel")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "New document" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/documents",
        expect.objectContaining({ method: "POST" })
      );
      expect(mockPush).toHaveBeenCalledWith("/docs/doc_new");
    });
  });

  it("validates invalid file types client-side and uploads valid .md files", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ document: { id: "doc_imported" } }), {
        status: 201,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <DashboardContainer
        user={alice}
        initialOwned={ownedSample}
        initialShared={[]}
      />
    );

    const fileInput = screen.getByLabelText("Import (.txt / .md)", {
      selector: "input",
    }) as HTMLInputElement;

    const badFile = new File(["%PDF"], "slides.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(fileInput, { target: { files: [badFile] } });

    expect(
      screen.getByText(
        "Unsupported file type. Only .txt and .md files are supported."
      )
    ).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();

    const mdFile = new File(["# Notes"], "notes.md", {
      type: "text/markdown",
    });
    fireEvent.change(fileInput, { target: { files: [mdFile] } });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/documents/import",
        expect.objectContaining({ method: "POST" })
      );
      expect(mockPush).toHaveBeenCalledWith("/docs/doc_imported");
    });
  });

  it("deletes owned documents and updates list", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), { status: 200 })
      );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <DashboardContainer
        user={alice}
        initialOwned={ownedSample}
        initialShared={[]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/documents/doc_1", {
        method: "DELETE",
      });
      expect(screen.queryByText("Q3 Launch Brief")).toBeNull();
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });
  });
});
