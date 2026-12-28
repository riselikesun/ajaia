// @vitest-environment node
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("hashes and verifies matching passwords with unique salts", () => {
    const hashA = hashPassword("password123");
    const hashB = hashPassword("password123");

    expect(hashA).not.toBe(hashB);
    expect(verifyPassword("password123", hashA)).toBe(true);
    expect(verifyPassword("password123", hashB)).toBe(true);
  });

  it("rejects wrong passwords and malformed stored hashes", () => {
    const hash = hashPassword("password123");

    expect(verifyPassword("wrong-pass", hash)).toBe(false);
    expect(verifyPassword("password123", "malformed")).toBe(false);
    expect(verifyPassword("password123", "")).toBe(false);
  });
});

