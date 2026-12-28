// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createDb } from "./index";
import { ensureDbReady } from "./seed";
import {
  addShareByEmail,
  createDocument,
  deleteDocumentForUser,
  getDocumentForUser,
  listUserDocuments,
  removeShare,
  updateDocumentForUser,
} from "./documents-repo";

describe("documents repository & ACL integration", () => {
  it("lists seeded owned and shared documents separately per user", async () => {
    const db = createDb(":memory:");
    await ensureDbReady(db);

    const aliceDocs = await listUserDocuments(db, "user_alice");
    expect(aliceDocs.owned.map((d) => d.id)).toEqual(["doc_launch_brief"]);
    expect(aliceDocs.shared).toHaveLength(0);

    const bobDocs = await listUserDocuments(db, "user_bob");
    expect(bobDocs.owned.map((d) => d.id)).toEqual(["doc_eng_notes"]);
    expect(bobDocs.shared.map((d) => d.id)).toEqual(["doc_launch_brief"]);
    expect(bobDocs.shared[0]?.ownerName).toBe("Alice Chen");

    const carolDocs = await listUserDocuments(db, "user_carol");
    expect(carolDocs.owned).toHaveLength(0);
    expect(carolDocs.shared).toHaveLength(0);
  });

  it("enforces owner vs collaborator vs unauthorized access across CRUD and sharing", async () => {
    const db = createDb(":memory:");
    await ensureDbReady(db);

    const created = await createDocument(db, "user_alice", {
      title: "Q4 Hiring Plan",
      contentHtml: "<p>Initial</p>",
    });
    expect(created.isOwner).toBe(true);

    // Non-shared users cannot read or edit
    expect(await getDocumentForUser(db, created.id, "user_bob")).toEqual({
      status: "forbidden",
    });
    expect(
      await updateDocumentForUser(db, created.id, "user_bob", {
        title: "Hijacked",
      })
    ).toEqual({ status: "forbidden" });

    // Self-share and missing user validations
    expect(
      await addShareByEmail(db, created.id, "user_alice", "alice@riselikesun.com")
    ).toEqual({ status: "cannot_share_with_self" });
    expect(
      await addShareByEmail(db, created.id, "user_alice", "nobody@riselikesun.com")
    ).toEqual({ status: "target_not_found" });

    // Owner shares with Bob (idempotent)
    const shareRes = await addShareByEmail(
      db,
      created.id,
      "user_alice",
      "BOB@riselikesun.com"
    );
    expect(shareRes.status).toBe("ok");
    expect(
      (await addShareByEmail(db, created.id, "user_alice", "bob@riselikesun.com"))
        .status
    ).toBe("ok");

    // Bob can read and edit with HTML sanitization, but cannot delete or manage shares
    const bobRead = await getDocumentForUser(db, created.id, "user_bob");
    expect(bobRead.status).toBe("ok");
    if (bobRead.status === "ok") {
      expect(bobRead.data.isOwner).toBe(false);
    }

    // Bob can edit body with HTML sanitization, but cannot rename title, delete, or manage shares
    const bobRename = await updateDocumentForUser(db, created.id, "user_bob", {
      title: "Q4 Hiring Plan (Renamed)",
    });
    expect(bobRename).toEqual({ status: "forbidden" });

    const bobEdit = await updateDocumentForUser(db, created.id, "user_bob", {
      contentHtml: '<p>Updated</p><script>alert("xss")</script>',
    });
    expect(bobEdit.status).toBe("ok");
    if (bobEdit.status === "ok") {
      expect(bobEdit.data.title).toBe("Q4 Hiring Plan");
      expect(bobEdit.data.contentHtml).toBe("<p>Updated</p>");
    }

    // Owner Alice can rename title
    const aliceRename = await updateDocumentForUser(db, created.id, "user_alice", {
      title: "Q4 Hiring Plan (Renamed)",
    });
    expect(aliceRename.status).toBe("ok");
    if (aliceRename.status === "ok") {
      expect(aliceRename.data.title).toBe("Q4 Hiring Plan (Renamed)");
    }

    expect(await deleteDocumentForUser(db, created.id, "user_bob")).toBe(
      "forbidden"
    );
    expect(
      await addShareByEmail(db, created.id, "user_bob", "carol@riselikesun.com")
    ).toEqual({ status: "forbidden" });

    // Carol remains blocked
    expect(await getDocumentForUser(db, created.id, "user_carol")).toEqual({
      status: "forbidden",
    });

    // Owner revokes Bob -> Bob loses access
    expect(await removeShare(db, created.id, "user_alice", "user_bob")).toBe(
      "ok"
    );
    expect(await getDocumentForUser(db, created.id, "user_bob")).toEqual({
      status: "forbidden",
    });

    // Owner deletes document -> subsequent fetch returns not_found
    expect(await deleteDocumentForUser(db, created.id, "user_alice")).toBe(
      "ok"
    );
    expect(await getDocumentForUser(db, created.id, "user_alice")).toEqual({
      status: "not_found",
    });
  });
});
