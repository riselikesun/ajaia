// @vitest-environment node
import { describe, expect, it } from "vitest";
import { sanitizeDocumentHtml } from "./sanitize";

describe("sanitizeDocumentHtml", () => {
  it("preserves supported rich-text formatting tags", () => {
    const input =
      "<h1>Title</h1><p>Hello <strong>bold</strong>, <em>italic</em>, and <u>underline</u></p><ul><li>One</li></ul><ol><li>Two</li></ol>";
    expect(sanitizeDocumentHtml(input)).toBe(input);
  });

  it("strips dangerous script tags and inline event attributes", () => {
    const dirty =
      '<p onclick="alert(1)">Safe</p><script>alert("xss")</script><img src=x onerror=alert(1)>';
    expect(sanitizeDocumentHtml(dirty)).toBe("<p>Safe</p>");
  });

  it("falls back to an empty paragraph when content becomes empty", () => {
    expect(sanitizeDocumentHtml("<script>bad()</script>")).toBe("<p></p>");
  });
});

