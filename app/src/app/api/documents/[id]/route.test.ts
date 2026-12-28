// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  jsonRequest,
  loginAsSeededUser,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { DELETE, GET, PATCH } from "./route";

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

describe("GET, PATCH, DELETE /api/documents/[id]", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("returns 401 unauthenticated and 404 for unknown document IDs", async () => {
    expect(
      (await GET(new Request("http://localhost"), ctx("doc_launch_brief")))
        .status
    ).toBe(401);

    await loginAsSeededUser("alice@riselikesun.com");
    expect(
      (await GET(new Request("http://localhost"), ctx("doc_missing"))).status
    ).toBe(404);
  });

  it("enforces owner vs collaborator vs unauthorized access", async () => {
    // Carol is not shared on Alice's doc_launch_brief
    await loginAsSeededUser("carol@riselikesun.com");
    expect(
      (await GET(new Request("http://localhost"), ctx("doc_launch_brief")))
        .status
    ).toBe(403);
    expect(
      (
        await PATCH(
          jsonRequest("http://localhost", "PATCH", { title: "Hijack" }),
          ctx("doc_launch_brief")
        )
      ).status
    ).toBe(403);

    // Bob is shared collaborator -> can GET and PATCH (sanitized), cannot DELETE
    await loginAsSeededUser("bob@riselikesun.com");
    const bobGet = await GET(
      new Request("http://localhost"),
      ctx("doc_launch_brief")
    );
    expect(bobGet.status).toBe(200);
    expect((await bobGet.json()).document.isOwner).toBe(false);

    const badPatch = await PATCH(
      jsonRequest("http://localhost", "PATCH", {}),
      ctx("doc_launch_brief")
    );
    expect(badPatch.status).toBe(400);

    // Bob cannot rename the document title (owner-only), but can update body content
    const bobTitlePatch = await PATCH(
      jsonRequest("http://localhost", "PATCH", {
        title: "Q3 Brief (Edited)",
      }),
      ctx("doc_launch_brief")
    );
    expect(bobTitlePatch.status).toBe(403);

    const bobPatch = await PATCH(
      jsonRequest("http://localhost", "PATCH", {
        contentHtml: "<p>Edited by Bob</p><script>bad()</script>",
      }),
      ctx("doc_launch_brief")
    );
    expect(bobPatch.status).toBe(200);
    const patched = await bobPatch.json();
    expect(patched.document.title).toBe("Q3 Product Launch Brief");
    expect(patched.document.contentHtml).toBe("<p>Edited by Bob</p>");

    const bobDelete = await DELETE(
      new Request("http://localhost", { method: "DELETE" }),
      ctx("doc_launch_brief")
    );
    expect(bobDelete.status).toBe(403);

    // Alice is owner -> can rename title and DELETE
    await loginAsSeededUser("alice@riselikesun.com");
    const aliceTitlePatch = await PATCH(
      jsonRequest("http://localhost", "PATCH", {
        title: "Q3 Brief (Owner Renamed)",
      }),
      ctx("doc_launch_brief")
    );
    expect(aliceTitlePatch.status).toBe(200);
    expect((await aliceTitlePatch.json()).document.title).toBe(
      "Q3 Brief (Owner Renamed)"
    );
    const aliceDelete = await DELETE(
      new Request("http://localhost", { method: "DELETE" }),
      ctx("doc_launch_brief")
    );
    expect(aliceDelete.status).toBe(200);
    expect(
      (await GET(new Request("http://localhost"), ctx("doc_launch_brief")))
        .status
    ).toBe(404);
  });
});
