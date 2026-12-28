// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  loginAsSeededUser,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { GET as getDocument } from "../../route";
import { DELETE } from "./route";

const shareCtx = (id: string, userId: string) => ({
  params: Promise.resolve({ id, userId }),
});

describe("DELETE /api/documents/[id]/shares/[userId]", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("blocks non-owners and revokes collaborator access when called by owner", async () => {
    // Bob cannot revoke shares on Alice's doc
    await loginAsSeededUser("bob@riselikesun.com");
    expect(
      (
        await DELETE(
          new Request("http://localhost", { method: "DELETE" }),
          shareCtx("doc_launch_brief", "user_bob")
        )
      ).status
    ).toBe(403);

    // Owner Alice revokes Bob
    await loginAsSeededUser("alice@riselikesun.com");
    const revokeRes = await DELETE(
      new Request("http://localhost", { method: "DELETE" }),
      shareCtx("doc_launch_brief", "user_bob")
    );
    expect(revokeRes.status).toBe(200);

    // Bob now receives 403
    await loginAsSeededUser("bob@riselikesun.com");
    const bobGetAfter = await getDocument(new Request("http://localhost"), {
      params: Promise.resolve({ id: "doc_launch_brief" }),
    });
    expect(bobGetAfter.status).toBe(403);
  });
});
