import * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { UserDTO } from "@/lib/dal";
import { ShareModalContainer } from "./ShareModalContainer";

const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mockRefresh,
  }),
}));

const alice: UserDTO = {
  id: "user_alice",
  name: "Alice Chen",
  email: "alice@riselikesun.com",
};

const bob: UserDTO = {
  id: "user_bob",
  name: "Bob Patel",
  email: "bob@riselikesun.com",
};

function ControlledShareWrapper({
  initialCollabs = [],
}: {
  initialCollabs?: UserDTO[];
}) {
  const [collaborators, setCollaborators] = React.useState(initialCollabs);
  return (
    <ShareModalContainer
      isOpen
      onOpenChange={() => {}}
      documentId="doc_1"
      documentTitle="Launch Brief"
      owner={alice}
      isOwner
      collaborators={collaborators}
      onCollaboratorsChange={setCollaborators}
    />
  );
}

describe("ShareModalContainer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates email client-side and adds collaborator on 201", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ user: bob }), {
        status: 201,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<ControlledShareWrapper />);

    fireEvent.change(screen.getByLabelText("Collaborator email"), {
      target: { value: "invalid" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Share document" }));
    expect(screen.getByText("Enter a valid email address")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Collaborator email"), {
      target: { value: "bob@riselikesun.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Share document" }));

    await waitFor(() => {
      expect(screen.getByText("Bob Patel")).toBeTruthy();
      expect(screen.getByText("Shared with bob@riselikesun.com")).toBeTruthy();
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });
  });

  it("removes collaborator on DELETE and displays server errors", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), { status: 200 })
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<ControlledShareWrapper initialCollabs={[bob]} />);
    expect(screen.getByText("Bob Patel")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/documents/doc_1/shares/user_bob",
        { method: "DELETE" }
      );
      expect(screen.queryByText("Bob Patel")).toBeNull();
      expect(screen.getByText("Access removed.")).toBeTruthy();
    });
  });
});
