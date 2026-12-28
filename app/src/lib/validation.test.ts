// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  createDocSchema,
  getValidationErrorMessage,
  loginSchema,
  shareDocSchema,
  signupSchema,
  updateDocSchema,
} from "./validation";

describe("validation schemas", () => {
  it("normalizes emails and validates login and signup payloads", () => {
    const login = loginSchema.safeParse({
      email: "  Alice@riselikesun.com ",
      password: "password123",
    });
    expect(login.success).toBe(true);
    if (login.success) {
      expect(login.data.email).toBe("alice@riselikesun.com");
    }

    const badSignup = signupSchema.safeParse({
      name: "A",
      email: "not-an-email",
      password: "123",
    });
    expect(badSignup.success).toBe(false);
    if (!badSignup.success) {
      expect(getValidationErrorMessage(badSignup.error)).toBeTruthy();
    }
  });

  it("validates document create, update, and share schemas", () => {
    expect(createDocSchema.safeParse({}).success).toBe(true);
    expect(createDocSchema.safeParse({ title: "   " }).success).toBe(false);

    expect(updateDocSchema.safeParse({}).success).toBe(false);
    expect(updateDocSchema.safeParse({ title: "Renamed" }).success).toBe(true);
    expect(
      updateDocSchema.safeParse({ contentHtml: "<p>Hi</p>" }).success
    ).toBe(true);

    expect(
      shareDocSchema.safeParse({ email: "bob@riselikesun.com" }).success
    ).toBe(true);
    expect(shareDocSchema.safeParse({ email: "invalid" }).success).toBe(false);
  });
});
