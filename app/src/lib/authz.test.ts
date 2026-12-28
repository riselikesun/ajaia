// @vitest-environment node
import { describe, expect, it } from "vitest";
import { canManageDocument, canReadOrEditDocument } from "./authz";

describe("document authorization predicates", () => {
  it("allows owner or shared collaborator to read and edit", () => {
    expect(canReadOrEditDocument("alice", "alice", false)).toBe(true);
    expect(canReadOrEditDocument("alice", "bob", true)).toBe(true);
    expect(canReadOrEditDocument("alice", "carol", false)).toBe(false);
  });

  it("allows only the document owner to manage sharing or delete", () => {
    expect(canManageDocument("alice", "alice")).toBe(true);
    expect(canManageDocument("alice", "bob")).toBe(false);
  });
});

