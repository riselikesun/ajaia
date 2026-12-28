// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  getTestCookie,
  jsonRequest,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { SESSION_COOKIE_NAME } from "@/lib/session";
import { POST } from "./route";

describe("POST /api/auth/signup", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("creates a new user account, sets session cookie, and returns 201", async () => {
    const res = await POST(
      jsonRequest("http://localhost/api/auth/signup", "POST", {
        name: "Dave Singh",
        email: "dave@riselikesun.com",
        password: "password123",
      })
    );

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.user.name).toBe("Dave Singh");
    expect(json.user.email).toBe("dave@riselikesun.com");
    expect(json.user.id).toBeTruthy();
    expect(getTestCookie(SESSION_COOKIE_NAME)).toBeTruthy();
  });

  it("returns 409 on duplicate email and 400 on invalid signup input", async () => {
    const dup = await POST(
      jsonRequest("http://localhost/api/auth/signup", "POST", {
        name: "Alice Duplicate",
        email: "alice@riselikesun.com",
        password: "password123",
      })
    );
    expect(dup.status).toBe(409);

    const shortPass = await POST(
      jsonRequest("http://localhost/api/auth/signup", "POST", {
        name: "Dave",
        email: "dave2@riselikesun.com",
        password: "123",
      })
    );
    expect(shortPass.status).toBe(400);
  });
});
