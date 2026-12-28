// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createDb } from "@/db";
import { ensureDbReady } from "@/db/seed";
import { findUserById } from "./dal";

describe("DAL user DTO lookup", () => {
  it("returns narrow DTO fields without exposing passwordHash", async () => {
    const db = createDb(":memory:");
    await ensureDbReady(db);

    const user = await findUserById(db, "user_alice");
    expect(user).toEqual({
      id: "user_alice",
      name: "Alice Chen",
      email: "alice@riselikesun.com",
    });
    expect("passwordHash" in (user as unknown as Record<string, unknown>)).toBe(
      false
    );
  });

  it("returns null for unknown user IDs", async () => {
    const db = createDb(":memory:");
    await ensureDbReady(db);

    expect(await findUserById(db, "user_missing")).toBeNull();
  });
});
