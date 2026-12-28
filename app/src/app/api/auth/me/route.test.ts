// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  loginAsSeededUser,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { GET } from "./route";

describe("GET /api/auth/me", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("returns 401 when unauthenticated and 200 with DTO after login", async () => {
    const unauth = await GET();
    expect(unauth.status).toBe(401);

    await loginAsSeededUser("bob@riselikesun.com");
    const authed = await GET();
    expect(authed.status).toBe(200);
    const json = await authed.json();
    expect(json.user).toEqual({
      id: "user_bob",
      name: "Bob Patel",
      email: "bob@riselikesun.com",
    });
  });
});
