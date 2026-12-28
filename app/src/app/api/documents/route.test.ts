// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  jsonRequest,
  loginAsSeededUser,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { GET, POST } from "./route";

describe("GET & POST /api/documents", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("rejects unauthenticated callers with 401", async () => {
    expect((await GET()).status).toBe(401);
    expect(
      (
        await POST(
          jsonRequest("http://localhost/api/documents", "POST", {
            title: "Draft",
          })
        )
      ).status
    ).toBe(401);
  });

  it("lists owned vs shared documents and creates new documents", async () => {
    await loginAsSeededUser("bob@riselikesun.com");

    const listRes = await GET();
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.owned.map((d: { id: string }) => d.id)).toEqual([
      "doc_eng_notes",
    ]);
    expect(listJson.shared.map((d: { id: string }) => d.id)).toEqual([
      "doc_launch_brief",
    ]);

    const badCreate = await POST(
      jsonRequest("http://localhost/api/documents", "POST", { title: "   " })
    );
    expect(badCreate.status).toBe(400);

    const createRes = await POST(
      jsonRequest("http://localhost/api/documents", "POST", {
        title: "Sprint Retro",
      })
    );
    expect(createRes.status).toBe(201);
    const createdJson = await createRes.json();
    expect(createdJson.document.title).toBe("Sprint Retro");
    expect(createdJson.document.isOwner).toBe(true);

    const listAfter = await (await GET()).json();
    expect(listAfter.owned).toHaveLength(2);
  });
});
