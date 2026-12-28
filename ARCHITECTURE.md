# Architecture Note — Collaborative Document Editor (Ajaia Assessment)

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Goal:** Ship a cohesive, persistent, and testable Google Docs–inspired MVP within a 4–6 hour constraint by prioritizing depth in core document flows over shallow breadth.

---

## 1. What I Prioritized and Why

1. **Coherent Core Writing Loop First:** Document creation, inline renaming, rich-text formatting (`Bold`, `Italic`, `Underline`, `H1`/`H2`/`Body`, bulleted and numbered lists), explicit + debounced auto-save, and reopen persistence.
2. **Real Auth & Server-Enforced Access Control Without Demo-UI Clutter:** Implemented a standard `/login` and `/signup` experience backed by `scrypt` password hashing, stateless HS256 JWT (`jose`) in `HttpOnly` cookies, and Next.js's **Data Access Layer (DAL) + Narrow DTO** pattern (`dal.ts` + `documents-repo.ts`). Pre-seeded reviewer accounts (`alice@riselikesun.com`, `bob@riselikesun.com`, `carol@riselikesun.com`) let reviewers test ownership vs. sharing boundaries immediately through the real user flow.
3. **Clean UI-vs-Logic Separation:** Generic primitives (`shadcn/ui` + `src/components/common/`) and pure screen views (`LoginView`, `DashboardView`, `DocumentEditorView`, `ShareModalView`) accept strictly UI-oriented props (`disableButton`, `disableSubmitButton`, `bannerMessage`), keeping business containers focused solely on state, Zod validation, `fetch`, and routing.
4. **Product-Relevant File Import with Strict Guards:** Converting `.txt` and `.md` uploads directly into sanitized editable documents fits the core product loop cleanly while keeping parsing and validation deterministic and well-tested.
5. **Deployment Persistence over Ephemeral Local State:** Built with **Drizzle ORM + `@libsql/client`** (`file:./local.db` for zero-setup local runs, **Turso** in production on Vercel) so writes survive serverless cold starts.

---

## 2. System Overview

```text
Browser (Next.js 16 App Router + Tailwind v4 + shadcn/ui)
  ├── /login                    ──► AuthContainer ──► LoginView (pure UI)
  ├── / (Dashboard)             ──► Protected Server Page (requirePageUser) + Dashboard UI
  └── /docs/[id] (Editor)       ──► Protected Server Page + Tiptap Editor + Share Modal
          │
          ▼  (JSON / multipart REST + Stateless HS256 JWT HttpOnly Cookie)
Next.js 16 Route Handlers (/api/*)
  ├── Validation                ──► Zod v4 schemas (auth, doc CRUD, share email)
  ├── Session & DAL             ──► session.ts (jose JWT) + dal.ts (narrow UserDTO)
  ├── Authorization & Repo      ──► authz.ts + documents-repo.ts (owner vs. shared ACL)
  ├── File Parser & Sanitizer   ──► importer.ts (.txt/.md, 1 MB cap) + sanitize-html
  └── Drizzle ORM               ──► @libsql/client + idempotent ensureDbReady() seed
          │
          ▼
SQLite / libSQL (local.db locally ──► Turso cloud in production)
```

---

## 3. Data Model

Three normalized tables keep ownership and sharing simple while leaving a clean path to role-based permissions:

- **`users`**: `id` (PK), `name`, `email` (unique), `password_hash`, `created_at`
- **`documents`**: `id` (PK, UUID), `title`, `content_html`, `owner_id` (FK → `users.id` ON DELETE CASCADE), `created_at`, `updated_at`
- **`document_shares`**: `id` (PK, UUID), `document_id` (FK → `documents.id` ON DELETE CASCADE), `user_id` (FK → `users.id` ON DELETE CASCADE), `created_at`, `UNIQUE(document_id, user_id)`

**Idempotent Startup Seeding:** On cold start, `ensureDbReady()` creates tables if missing and seeds 3 demo accounts plus 2 starter documents (1 owned by Alice and shared with Bob; 1 owned by Bob) when `documents` is empty.

---

## 4. Key Technical Decisions & Tradeoffs

| Area | Alternatives Considered | Chosen Approach | Tradeoff & Upgrade Path |
| :--- | :--- | :--- | :--- |
| **App Architecture** | Separate React SPA + Express backend vs. Next.js App Router | **Next.js 16 App Router (TypeScript)** — single repo (`app/`), typed Route Handlers, single Vercel deploy | Couples backend APIs to Next.js runtime; domain logic stays isolated in pure `src/lib/` & `src/db/` modules |
| **Auth & Session** | OAuth provider vs. DB sessions table vs. Stateless JWT | **Stateless HS256 JWT (`jose`) in `HttpOnly` cookie + `scrypt` passwords** | Cookie-clear logout does not revoke tokens across other devices; add a `sessions` table if global revocation is needed |
| **Authorization** | `layout.tsx` / `proxy.ts` alone vs. Next.js DAL + DTOs | **Per-page `requirePageUser()` inside `<Suspense>` + DAL/repo ACL checks** (follows Next.js `authentication.md` guidance) | Avoids layout-navigation bypasses and `proxy.ts` matcher complexity; `proxy.ts` can be layered later for optimistic redirects |
| **Persistence** | Ephemeral local SQLite vs. Postgres vs. libSQL/Turso | **Drizzle ORM + `@libsql/client`** (`file:./local.db` locally → **Turso** in prod) | Zero DB setup for local reviewers while persisting permanently across Vercel serverless cold starts |
| **Rich-Text Editor** | Raw `contentEditable` vs. Tiptap vs. Quill | **Tiptap (`StarterKit` v3, incl. `Underline` & `UndoRedo`)** — reliable ProseMirror schema, standard shortcuts, clean HTML output | Larger bundle than `<textarea>`; extensible later for tables, comments, or Yjs |
| **File Upload** | Arbitrary binary attachments vs. `.txt`/`.md`/`.docx` import | **`.txt` & `.md` import → sanitized editable document** (max 1 MB, stated in UI & README) | Limits supported formats in MVP; `.docx` (`mammoth`) drops cleanly into `importer.ts` |
| **Concurrency** | Yjs/WebSocket CRDT co-editing vs. debounced save | **Debounced auto-save + manual `Save` (`Cmd/Ctrl+S`)** + dirty-state warning | Last-write-wins if two tabs edit concurrently; upgradeable with `updated_at` conflict checks or Yjs |

---

## 5. Security, Validation & Error Boundaries

- **Session Integrity & Narrow DTOs:** JWTs carry only `sub` (user ID) and expiry; `dal.ts` queries only `{ id, name, email }`, guaranteeing `passwordHash` never reaches clients or API responses.
- **Authorization Rules:**
  - `GET /api/documents/[id]`: Permitted for `owner` or users in `document_shares`; returns `404` if missing, `403` otherwise.
  - `PATCH /api/documents/[id]`: Content updates permitted for `owner` or shared collaborators; title renames are **owner-only** (`403` otherwise).
  - `DELETE /api/documents/[id]` and `POST` / `DELETE /api/documents/[id]/shares`: **Owner-only** (`403` for collaborators or non-shared users).
- **XSS & Upload Sanitization:** Both `PATCH` updates and imported `.txt`/`.md` files pass through `sanitize-html` with a strict allowlist (`p, br, strong, b, em, i, u, h1, h2, h3, ul, ol, li`), stripping `<script>`, `<iframe>`, and inline event handlers. Uploads enforce non-empty content, `.txt`/`.md` extension checks, and a 1 MB size cap.

---

## 6. Intentionally Deprioritized & Next 2–4 Hours

- **Deprioritized in MVP:** Real-time cursor sync (CRDT/WebSockets), granular `Viewer`/`Editor` roles, document version history, embedded images/tables, and OAuth/password-reset email flows.
- **With Another 2–4 Hours:**
  1. Add `role` (`viewer` | `editor`) to `document_shares` with read-only toolbar locking and API enforcement.
  2. Support `.docx` import (`mammoth`) and Markdown/PDF export.
  3. Add optimistic concurrency checks (`updated_at` / revision counter) and lightweight version snapshots.
  4. Introduce WebSocket/Yjs presence indicators and live collaborative cursors.
