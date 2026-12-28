import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthContainer } from "./AuthContainer";

const mockReplace = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    refresh: mockRefresh,
  }),
}));

describe("AuthContainer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows client validation errors without calling fetch on invalid inputs", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    render(<AuthContainer />);
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByText("Enter a valid email address")).toBeTruthy();
    expect(screen.getByText("Password is required")).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("surfaces server error banner on failed login and navigates on success", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Invalid email or password" }), {
          status: 401,
          headers: { "content-type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: {
              id: "user_alice",
              name: "Alice Chen",
              email: "alice@riselikesun.com",
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        )
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<AuthContainer />);

    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: "alice@riselikesun.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password/), {
      target: { value: "wrongpass" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(screen.getByText("Invalid email or password")).toBeTruthy();
    });
    expect(mockReplace).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^Password/), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/");
      expect(mockRefresh).toHaveBeenCalledTimes(1);
    });
  });

  it("submits signup payload and navigates on 201", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: { id: "user_new", name: "Dave", email: "dave@riselikesun.com" },
        }),
        { status: 201, headers: { "content-type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<AuthContainer />);
    fireEvent.click(screen.getByRole("tab", { name: "Create account" }));

    fireEvent.change(screen.getByLabelText(/Full name/), {
      target: { value: "Dave" },
    });
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: "dave@riselikesun.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password/), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/auth/signup",
        expect.objectContaining({ method: "POST" })
      );
      expect(mockReplace).toHaveBeenCalledWith("/");
    });

    // Next.js 16 <Activity> keeps mounted route state across navigations; verify inputs reset cleanly
    expect(screen.getByText("Welcome back")).toBeTruthy();
    expect((screen.getByLabelText(/Email/) as HTMLInputElement).value).toBe("");
    expect(
      (screen.getByLabelText(/^Password/) as HTMLInputElement).value
    ).toBe("");
  });
});
