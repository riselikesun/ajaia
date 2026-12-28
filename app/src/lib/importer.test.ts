// @vitest-environment node
import { describe, expect, it } from "vitest";
import { MAX_IMPORT_BYTES, parseUploadedDocument } from "./importer";

describe("parseUploadedDocument", () => {
  it("converts plain .txt files into escaped paragraphs", () => {
    const result = parseUploadedDocument(
      "meeting-notes.txt",
      128,
      "First line\nSecond line\n\n<script>alert(1)</script>"
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.title).toBe("meeting-notes");
      expect(result.data.contentHtml).toContain("First line<br />Second line");
      expect(result.data.contentHtml).toContain("&lt;script&gt;");
      expect(result.data.contentHtml).not.toContain("<script>");
    }
  });

  it("converts .md files into sanitized rich-text HTML", () => {
    const md =
      "# Roadmap\n\n- **Bold** item\n- *Italic* item\n\n<script>evil()</script>";
    const result = parseUploadedDocument("roadmap.MD", md.length, md);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.title).toBe("roadmap");
      expect(result.data.contentHtml).toContain("<h1>Roadmap</h1>");
      expect(result.data.contentHtml).toContain("<strong>Bold</strong>");
      expect(result.data.contentHtml).toContain("<em>Italic</em>");
      expect(result.data.contentHtml).not.toContain("<script>");
    }
  });

  it("rejects unsupported extensions, empty files, and oversized files", () => {
    const badExt = parseUploadedDocument("spec.pdf", 100, "hello");
    expect(badExt).toEqual({
      ok: false,
      error: "Unsupported file type. Only .txt and .md files are supported.",
    });

    const empty = parseUploadedDocument("empty.txt", 0, "   ");
    expect(empty).toEqual({
      ok: false,
      error: "Uploaded file is empty.",
    });

    const tooBig = parseUploadedDocument(
      "huge.md",
      MAX_IMPORT_BYTES + 1,
      "content"
    );
    expect(tooBig).toEqual({
      ok: false,
      error: "File size exceeds the 1 MB maximum limit.",
    });
  });
});
