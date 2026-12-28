import { marked } from "marked";
import { sanitizeDocumentHtml } from "./sanitize";

export const MAX_IMPORT_BYTES = 1_048_576; // 1 MB
export const SUPPORTED_IMPORT_EXTENSIONS = [".txt", ".md"] as const;

export interface ParsedDocumentImport {
  title: string;
  contentHtml: string;
}

export type ImportParseResult =
  | { ok: true; data: ParsedDocumentImport }
  | { ok: false; error: string };

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function deriveTitleFromFilename(filename: string): string {
  const baseName = filename.split(/[/\\]/).pop() ?? "";
  const withoutExt = baseName.replace(/\.[^.]+$/, "").trim();
  if (!withoutExt) return "Imported Document";
  return withoutExt.slice(0, 120);
}

function getLowerExtension(filename: string): string {
  const baseName = filename.split(/[/\\]/).pop() ?? "";
  const dotIndex = baseName.lastIndexOf(".");
  if (dotIndex <= 0) return "";
  return baseName.slice(dotIndex).toLowerCase();
}

function textToHtml(rawText: string): string {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br />")}</p>`);

  return sanitizeDocumentHtml(paragraphs.join(""));
}

/**
 * Validates and converts an uploaded .txt or .md file into a sanitized editable document.
 */
export function parseUploadedDocument(
  filename: string,
  byteSize: number,
  rawText: string
): ImportParseResult {
  const ext = getLowerExtension(filename);
  if (
    !SUPPORTED_IMPORT_EXTENSIONS.includes(
      ext as (typeof SUPPORTED_IMPORT_EXTENSIONS)[number]
    )
  ) {
    return {
      ok: false,
      error: "Unsupported file type. Only .txt and .md files are supported.",
    };
  }

  if (byteSize <= 0 || rawText.trim().length === 0) {
    return {
      ok: false,
      error: "Uploaded file is empty.",
    };
  }

  if (byteSize > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      error: "File size exceeds the 1 MB maximum limit.",
    };
  }

  const title = deriveTitleFromFilename(filename);

  if (ext === ".txt") {
    return {
      ok: true,
      data: { title, contentHtml: textToHtml(rawText) },
    };
  }

  const renderedHtml = marked.parse(rawText, {
    async: false,
    gfm: true,
    breaks: false,
  }) as string;

  return {
    ok: true,
    data: {
      title,
      contentHtml: sanitizeDocumentHtml(renderedHtml),
    },
  };
}
