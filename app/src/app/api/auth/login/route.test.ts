// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  getTestCookie,
  jsonRequest,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { SESSION_COOKIE_NAME } from "@/lib/session";
import { POST } from "./route";

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("logs in a seeded user, returns narrow DTO, and sets JWT session cookie", async () => {
    const res = await POST(
      jsonRequest("http://localhost/api/auth/login", "POST", {
        email: "ALICE@riselikesun.com",
        password: "password123",
      })
    );

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.user).toEqual({
      id: "user_alice",
      name: "Alice Chen",
      email: "alice@riselikesun.com",
    });
    expect("passwordHash" in json.user).toBe(false);

    const cookieValue = getTestCookie(SESSION_COOKIE_NAME);
    expect(cookieValue).toBeTruthy();
    expect(cookieValue?.split(".")).toHaveLength(3);
  });

  it("rejects wrong passwords with 401 and invalid input with 400", async () => {
    const badPass = await POST(
      jsonRequest("http://localhost/api/auth/login", "POST", {
        email: "alice@riselikesun.com",
        password: "wrong-password",
      })
    );
    expect(badPass.status).toBe(401);

    const badEmail = await POST(
      jsonRequest("http://localhost/api/auth/login", "POST", {
        email: "not-an-email",
        password: "password123",
      })
    );
    expect(badEmail.status).toBe(400);

    const malformedJson = await POST(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{bad-json",
      })
    );
    expect(malformedJson.status).toBe(400);
  });
});
