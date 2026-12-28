// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  jsonRequest,
  loginAsSeededUser,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { GET as getDocument } from "../route";
import { POST } from "./route";

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

describe("POST /api/documents/[id]/shares", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("allows owner to share by email and blocks non-owners, self-share, and unknown targets", async () => {
    // Collaborator Bob cannot share Alice's doc
    await loginAsSeededUser("bob@riselikesun.com");
    const bobShare = await POST(
      jsonRequest("http://localhost", "POST", { email: "carol@riselikesun.com" }),
      ctx("doc_launch_brief")
    );
    expect(bobShare.status).toBe(403);

    // Owner Alice validations + successful share with Carol
    await loginAsSeededUser("alice@riselikesun.com");

    expect(
      (
        await POST(
          jsonRequest("http://localhost", "POST", { email: "alice@riselikesun.com" }),
          ctx("doc_launch_brief")
        )
      ).status
    ).toBe(400);

    expect(
      (
        await POST(
          jsonRequest("http://localhost", "POST", { email: "ghost@riselikesun.com" }),
          ctx("doc_launch_brief")
        )
      ).status
    ).toBe(404);

    const shareRes = await POST(
      jsonRequest("http://localhost", "POST", { email: "carol@riselikesun.com" }),
      ctx("doc_launch_brief")
    );
    expect(shareRes.status).toBe(201);
    const shareJson = await shareRes.json();
    expect(shareJson.user.email).toBe("carol@riselikesun.com");

    // Carol can now read the shared document
    await loginAsSeededUser("carol@riselikesun.com");
    const carolGet = await getDocument(
      new Request("http://localhost"),
      ctx("doc_launch_brief")
    );
    expect(carolGet.status).toBe(200);
  });
});
