// @vitest-environment node
import { describe, expect, it } from "vitest";
import { decryptSession, encryptSession } from "./session";

describe("stateless JWT session", () => {
  it("encrypts and decrypts a valid user ID subject", async () => {
    const token = await encryptSession("user_alice");
    expect(token.split(".")).toHaveLength(3);

    const decoded = await decryptSession(token);
    expect(decoded).toEqual({ userId: "user_alice" });
  });

  it("returns null for missing, tampered, or malformed tokens", async () => {
    const token = await encryptSession("user_alice");
    const tampered = `${token.slice(0, -4)}xxxx`;

    expect(await decryptSession(undefined)).toBeNull();
    expect(await decryptSession("")).toBeNull();
    expect(await decryptSession("not-a-jwt")).toBeNull();
    expect(await decryptSession(tampered)).toBeNull();
  });
});
