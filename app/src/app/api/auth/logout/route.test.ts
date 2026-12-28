// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  getTestCookie,
  loginAsSeededUser,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { SESSION_COOKIE_NAME } from "@/lib/session";
import { GET as getMe } from "../me/route";
import { POST } from "./route";

describe("POST /api/auth/logout", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("clears the session cookie and invalidates subsequent /me checks", async () => {
    await loginAsSeededUser("alice@riselikesun.com");
    expect(getTestCookie(SESSION_COOKIE_NAME)).toBeTruthy();

    const res = await POST();
    expect(res.status).toBe(200);
    expect(getTestCookie(SESSION_COOKIE_NAME)).toBeUndefined();

    const meAfterLogout = await getMe();
    expect(meAfterLogout.status).toBe(401);
  });
});
