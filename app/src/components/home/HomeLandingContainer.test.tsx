import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HomeLandingContainer } from "./HomeLandingContainer";

const mockReplace = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    refresh: mockRefresh,
  }),
}));

describe("HomeLandingContainer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders signed-in user info and signs out to /login", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), { status: 200 })
      );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <HomeLandingContainer
        user={{
          id: "user_alice",
          name: "Alice Chen",
          email: "alice@riselikesun.com",
        }}
      />
    );

    expect(screen.getByText("Signed in as Alice Chen")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/auth/logout", {
        method: "POST",
      });
      expect(mockReplace).toHaveBeenCalledWith("/login");
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });
  });

  it("shows error banner if sign out fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);

    render(
      <HomeLandingContainer
        user={{
          id: "user_alice",
          name: "Alice Chen",
          email: "alice@riselikesun.com",
        }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(
        screen.getByText("Could not sign out. Please try again.")
      ).toBeTruthy();
    });
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
