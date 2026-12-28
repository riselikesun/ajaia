// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  loginAsSeededUser,
  setupRouteTestContext,
} from "@/test/route-test-context";
import { MAX_IMPORT_BYTES } from "@/lib/importer";
import { POST } from "./route";

function uploadRequest(file?: File): Request {
  const formData = new FormData();
  if (file) {
    formData.append("file", file);
  }
  return new Request("http://localhost/api/documents/import", {
    method: "POST",
    body: formData,
  });
}

describe("POST /api/documents/import", () => {
  beforeEach(async () => {
    await setupRouteTestContext();
  });

  it("rejects unauthenticated uploads with 401", async () => {
    const file = new File(["hello"], "note.txt", { type: "text/plain" });
    const res = await POST(uploadRequest(file));
    expect(res.status).toBe(401);
  });

  it("imports valid .md and .txt files into sanitized editable documents", async () => {
    await loginAsSeededUser("alice@riselikesun.com");

    const mdFile = new File(
      ["# Design Spec\n\n- **Bold** item\n<script>xss()</script>"],
      "design-spec.md",
      { type: "text/markdown" }
    );
    const mdRes = await POST(uploadRequest(mdFile));
    expect(mdRes.status).toBe(201);
    const mdJson = await mdRes.json();
    expect(mdJson.document.title).toBe("design-spec");
    expect(mdJson.document.contentHtml).toContain("<h1>Design Spec</h1>");
    expect(mdJson.document.contentHtml).toContain("<strong>Bold</strong>");
    expect(mdJson.document.contentHtml).not.toContain("<script>");

    const txtFile = new File(["Line 1\n\nLine 2"], "notes.txt", {
      type: "text/plain",
    });
    const txtRes = await POST(uploadRequest(txtFile));
    expect(txtRes.status).toBe(201);
    const txtJson = await txtRes.json();
    expect(txtJson.document.title).toBe("notes");
    expect(txtJson.document.contentHtml).toBe("<p>Line 1</p><p>Line 2</p>");
  });

  it("rejects missing, unsupported, empty, and oversized files with 400", async () => {
    await loginAsSeededUser("alice@riselikesun.com");

    expect((await POST(uploadRequest())).status).toBe(400);

    const pdfFile = new File(["%PDF-1.4"], "deck.pdf", {
      type: "application/pdf",
    });
    const pdfRes = await POST(uploadRequest(pdfFile));
    expect(pdfRes.status).toBe(400);

    const emptyFile = new File(["   "], "blank.txt", { type: "text/plain" });
    expect((await POST(uploadRequest(emptyFile))).status).toBe(400);

    const hugeFile = new File(
      ["x".repeat(MAX_IMPORT_BYTES + 1)],
      "huge.txt",
      { type: "text/plain" }
    );
    expect((await POST(uploadRequest(hugeFile))).status).toBe(400);
  });
});
