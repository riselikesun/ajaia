import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LoginView } from "./LoginView";

describe("LoginView", () => {
  it("renders Sign in mode with Email and Password inputs only", () => {
    render(
      <LoginView
        activeTab="signin"
        onTabChange={() => {}}
        nameValue=""
        onNameChange={() => {}}
        emailValue="alice@riselikesun.com"
        onEmailChange={() => {}}
        passwordValue="password123"
        onPasswordChange={() => {}}
        onSubmit={() => {}}
      />
    );

    expect(screen.getByText("Ajaia Docs")).toBeTruthy();
    expect(screen.getByText("Welcome back")).toBeTruthy();
    expect(screen.queryByLabelText(/Full name/)).toBeNull();
    expect(screen.getByLabelText(/Email/)).toBeTruthy();
    expect(screen.getByLabelText(/Password/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
  });

  it("renders Create account mode with Full name input and helper text", () => {
    render(
      <LoginView
        activeTab="signup"
        onTabChange={() => {}}
        nameValue=""
        onNameChange={() => {}}
        emailValue=""
        onEmailChange={() => {}}
        passwordValue=""
        onPasswordChange={() => {}}
        onSubmit={() => {}}
      />
    );

    expect(screen.getByText("Create your account")).toBeTruthy();
    expect(screen.getByLabelText(/Full name/)).toBeTruthy();
    expect(screen.getByText("Minimum 6 characters")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Create account" })).toBeTruthy();
  });

  it("forwards tab changes, input updates, field errors, banner, and submit", () => {
    const onTabChange = vi.fn();
    const onNameChange = vi.fn();
    const onEmailChange = vi.fn();
    const onPasswordChange = vi.fn();
    const onSubmit = vi.fn();

    render(
      <LoginView
        activeTab="signup"
        onTabChange={onTabChange}
        nameValue="Alice"
        onNameChange={onNameChange}
        emailValue="alice@riselikesun.com"
        onEmailChange={onEmailChange}
        passwordValue="123"
        onPasswordChange={onPasswordChange}
        fieldErrors={{ password: "Too short" }}
        bannerMessage="Account error"
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(screen.getByRole("tab", { name: "Sign in" }));
    expect(onTabChange).toHaveBeenCalledWith("signin");

    fireEvent.change(screen.getByLabelText(/Full name/), {
      target: { value: "Alice Chen" },
    });
    expect(onNameChange).toHaveBeenCalledWith("Alice Chen");

    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: "bob@riselikesun.com" },
    });
    expect(onEmailChange).toHaveBeenCalledWith("bob@riselikesun.com");

    fireEvent.change(screen.getByLabelText(/^Password/), {
      target: { value: "password123" },
    });
    expect(onPasswordChange).toHaveBeenCalledWith("password123");

    expect(screen.getByText("Too short")).toBeTruthy();
    expect(screen.getByText("Account error")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("respects disableSubmitButton and isSubmitting states", () => {
    render(
      <LoginView
        activeTab="signin"
        onTabChange={() => {}}
        nameValue=""
        onNameChange={() => {}}
        emailValue=""
        onEmailChange={() => {}}
        passwordValue=""
        onPasswordChange={() => {}}
        isSubmitting
        disableSubmitButton
        onSubmit={() => {}}
      />
    );

    const submitButton = screen.getByRole("button", {
      name: "Signing in...",
    }) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(true);
  });
});
