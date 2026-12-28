# Architecture Note — Collaborative Document Editor (Ajaia Assessment)

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Goal:** Ship a cohesive, persistent, and testable Google Docs–inspired MVP within a 4–6 hour constraint by prioritizing depth in core document flows over shallow breadth.

---

## 1. What I Prioritized and Why

1. **Coherent Core Writing Loop First:** Document creation, inline renaming, rich-text formatting (`Bold`, `Italic`, `Underline`, `H1`/`H2`/`Body`, bulleted and numbered lists), explicit + debounced auto-save, and reopen persistence.
2. **Real Server-Enforced Access Control with Zero Reviewer Friction:** Instead of spending 60+ minutes on OAuth/registration boilerplate, the app uses pre-seeded accounts (`alice@riselikesun.com`, `bob@riselikesun.com`, `carol@riselikesun.com`), signed `HttpOnly` cookie sessions, and a 1-click user switcher so reviewers can immediately verify **Owned** vs. **Shared with me** boundaries and `403` enforcement.
3. **Product-Relevant File Import with Strict Guards:** Converting `.txt` and `.md` uploads directly into sanitized editable documents fits the core product loop cleanly while keeping the parsing and validation surface small and testable.
4. **Deployment Persistence over Ephemeral Local State:** Designed around a single-codebase full-stack Next.js app backed by an external persistent database in production (never relying on ephemeral serverless disk writes).

---

## 2. System Overview

```text
Browser (Next.js App Router + Tailwind CSS)
  ├── Dashboard (/)             ──► My Documents / Shared with me / Import (.txt, .md)
  └── Editor (/docs/[id])       ──► Tiptap Editor + Save State Machine + Share Modal
          │
          ▼  (JSON / multipart REST + Signed HttpOnly Session Cookie)
Next.js Route Handlers (/api/*)
  ├── Input Validation          ──► Zod schemas (titles, share emails, upload limits)
  ├── Authorization Guards      ──► Centralized owner vs. collaborator ACL checks
  ├── File Parser & Sanitizer   ──► .txt / .md -> allowlisted safe HTML
  └── ORM Layer (Drizzle)       ──► Parameterized queries + startup idempotent seed
          │
          ▼
Relational DB (3 Tables: users, documents, document_shares)
```

---

## 3. Data Model

Three normalized tables keep ownership and sharing simple while leaving a clean path to role-based permissions:

- **`users`**: `id` (PK), `name`, `email` (unique)
- **`documents`**: `id` (PK, UUID), `title`, `content_html`, `owner_id` (FK → `users.id`), `created_at`, `updated_at`
- **`document_shares`**: `id` (PK, UUID), `document_id` (FK → `documents.id` ON DELETE CASCADE), `user_id` (FK → `users.id` ON DELETE CASCADE), `created_at`, `UNIQUE(document_id, user_id)`

**Idempotent Startup Seeding:** On cold start when empty, the backend creates tables if missing and seeds 3 demo users plus 2 starter documents (1 owned, 1 shared) so fresh local runs and fresh deployments work immediately without manual DB steps.

---

## 4. Key Technical Decisions & Tradeoffs

| Area | Alternatives Considered | Chosen Approach | Tradeoff & Upgrade Path |
| :--- | :--- | :--- | :--- |
| **App Architecture** | Separate React SPA + Express backend vs. Next.js App Router | **Next.js App Router (TypeScript)** — single repo, typed API Route Handlers, single deployment | Couples backend APIs to Next.js runtime; business logic stays isolated in pure `lib/` helpers |
| **Rich-Text Editor** | Raw `contentEditable` vs. Tiptap vs. Quill | **Tiptap (`StarterKit` + `Underline`)** — reliable ProseMirror schema, standard keyboard shortcuts, predictable HTML output | Larger bundle than a plain `<textarea>`; easily extensible later (tables, mentions, comments) |
| **Persistence** | Local JSON file / ephemeral SQLite vs. hosted DB (`Turso` / `Postgres`) | **Drizzle ORM** (`[PENDING: finalize Turso libSQL vs. Neon/Supabase Postgres]`) — survives serverless cold starts and browser refreshes | Adds 1 `DATABASE_URL` config in prod while keeping local reviewer setup minimal |
| **File Upload** | Arbitrary binary attachments vs. `.txt`/`.md`/`.docx` import | **`.txt` & `.md` import → sanitized editable document** (max 1 MB, stated in UI & README) | Limits supported formats in MVP; `.docx` (`mammoth`) plugs into the same importer pipeline |
| **Auth & Sharing** | OAuth/email verification vs. Seeded accounts + signed cookie | **Signed `HttpOnly` cookie + Demo User Switcher**, binary `Owner` vs `Collaborator` ACL | Not production IAM; session resolver swaps cleanly for Clerk/Auth.js without changing ACL guards |
| **Concurrency** | Yjs/WebSocket CRDT co-editing vs. debounced save | **900ms debounced auto-save + manual `Save` (`Cmd/Ctrl+S`)** + dirty-state warning | Last-write-wins if two tabs edit simultaneously; upgradeable via `updated_at` version checks or Yjs |

---

## 5. Security, Validation & Error Boundaries

- **Session Integrity:** API handlers resolve the active user exclusively from the signed `HttpOnly` cookie—never from client-supplied `userId` headers or request body fields.
- **Authorization Rules:**
  - `GET` / `PATCH /api/documents/[id]`: Permitted only for `owner` or users present in `document_shares`; returns `404` if missing, `403` otherwise.
  - `DELETE /api/documents/[id]` and `POST` / `DELETE /api/documents/[id]/shares`: **Owner-only** (`403` for collaborators or non-shared users).
- **XSS & Upload Sanitization:** Both document edits and imported `.txt`/`.md` files pass through a strict HTML tag allowlist (`p, strong, em, u, h1, h2, h3, ul, ol, li, br`), stripping `<script>`, inline event handlers, and unsupported tags. Uploads enforce non-empty content, `.txt`/`.md` extension checks, and a 1 MB size cap.

---

## 6. Intentionally Deprioritized & Next 2–4 Hours

- **Deprioritized in MVP:** Real-time cursor sync (CRDT/WebSockets), granular `Viewer`/`Editor` roles (unless added post-MVP), document version history, embedded images/tables, and full user signup flows.
- **With Another 2–4 Hours:**
  1. Add `role` (`viewer` | `editor`) to `document_shares` with read-only toolbar locking and API enforcement.
  2. Support `.docx` import (`mammoth`) and Markdown/PDF export.
  3. Add optimistic concurrency checks (`updated_at` / revision counter) and lightweight version snapshots.
  4. Introduce WebSocket/Yjs presence indicators and live collaborative cursors.
