# Ajaia Assessment — Full Stack Product Engineer (Collaborative Document Editor)

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Scope Strategy:** Vertical-slice MVP (pure UI components → verified backend/APIs → frontend business containers), expanding to prioritized stretch items only after core end-to-end persistence, tests, and deployment are verified.

---

## 1. Executive Summary & Submission Links
- **Goal:** Build and deploy a lightweight, Google Docs–inspired collaborative document editor demonstrating sound product judgment, full-stack execution, file handling, sharing access logic, and disciplined AI-assisted engineering.
- **Core Stack:** Next.js 16 (App Router, TypeScript) + Tailwind CSS v4 + shadcn/ui + Tiptap Rich-Text Editor + Drizzle ORM + `@libsql/client` (SQLite locally / Turso in prod) + `jose` HS256 JWT + Zod + Vitest
- **Links:**
  - **Live Demo URL:** `[PENDING: Live deployment URL]`
  - **Google Drive Deliverables Folder:** `[PENDING: Public Drive link — source code, docs, screenshots, video URL]`
  - **Walkthrough Video (3–5 min):** `[PENDING: Unlisted YouTube / Google Drive URL]`
  - **GitHub Repo:** `https://github.com/riselikesun/ajaia`

### Reviewer Test Accounts (Seeded Accounts on `/login`)
Sign in at `/login` (or create a new account under **Create account**) to verify ownership and sharing flows:
- **Owner / User 1:** `alice@riselikesun.com` (Alice Chen) — password: `password123`
- **Collaborator / User 2:** `bob@riselikesun.com` (Bob Patel) — password: `password123`
- **Third User (Non-shared Negative Test):** `carol@riselikesun.com` (Carol Kim) — password: `password123`

---

## 2. Assumptions, Prioritization & Scope Tradeoffs

### Explicit Assumptions
- **Standard Lightweight Auth over Full IAM:** Implemented standard `/login` + `/signup` with `scrypt` passwords, stateless HS256 JWT cookies, and pre-seeded credentials (avoiding artificial demo-switcher UI while keeping reviewer verification effortless).
- **Structured Persistence over Real-Time Co-Editing:** Assumed reliable server persistence (debounced auto-save + explicit Save) is higher value within 4 hours than fragile WebSocket/CRDT cursor syncing.
- **Focused File Import:** Assumed converting uploaded `.txt` / `.md` documents directly into sanitized editable rich-text docs is the most product-relevant file workflow for a document editor.

### Scope Tradeoffs (Strict MVP vs. Deferred)
| Included (Strict MVP) | Intentionally Deferred | Rationale |
| :--- | :--- | :--- |
| Document CRUD, inline rename, Tiptap rich text (`B`, `I`, `U`, `H1`/`H2`/`Body`, bullet & numbered lists) | Tables, comments, embedded images, page-break pagination | Depth and polish on core writing ergonomics over breadth |
| `.txt` & `.md` upload → sanitized editable document (max 1 MB, stated clearly in UI & README) | Arbitrary binary attachments, cloud object storage, mid-draft insertion | Product-relevant import flow with low parsing surface and strict validation |
| Binary sharing (`Owner` vs `Shared collaborator`) + visible **My Documents** / **Shared with me** split | Public invite links, org workspaces, audit logs | Clean ownership enforcement (`owner` only can share/delete) without enterprise RBAC bloat |
| Debounced auto-save + manual Save + status indicator | Real-time CRDT (Yjs) / live presence cursors | Eliminates distributed state bugs while guaranteeing refresh persistence |
| **If Time Permits (Backlog):** `.docx` import (`mammoth`), `Viewer` vs `Editor` role toggle, `.md` export | Full version history UI | Only attempted after MVP is tested and deployed live |

---

## 3. Architecture & Key Decisions

### High-Level Data Model (3 Tables)
- `users`: `id`, `name`, `email`, `password_hash`, `created_at`
- `documents`: `id`, `title`, `content_html`, `owner_id`, `created_at`, `updated_at`
- `document_shares`: `id`, `document_id`, `user_id`, `created_at` (unique `(document_id, user_id)`)

### Key Technical Decisions
| Area | Alternatives Considered | Chosen & Why | Tradeoff & Upgrade Path |
| :--- | :--- | :--- | :--- |
| **Rich-Text Editor** | Raw `contentEditable` vs. Tiptap vs. Quill | **Tiptap** — clean ProseMirror schema, reliable shortcuts, predictable HTML output | Larger bundle than raw `textarea`; extensible later (tables, mentions) |
| **App & Frontend Architecture** | Mixed UI/logic components vs. Pure UI Views + Containers | **shadcn/ui + `common/` Pure UI Views + Zero-UI Containers** — improves reusability and unit testability | Slightly more files; zero UI logic leaks into containers |
| **Persistence** | Ephemeral local SQLite vs. hosted Postgres vs. libSQL | **Drizzle ORM + `@libsql/client`** (`file:./local.db` locally → **Turso** on Vercel) | Zero DB setup for local reviewers while persisting across serverless cold starts |
| **File Import** | Client-only FileReader vs. Server-validated upload (`Zod` + `sanitize-html`) | **Server-validated `.txt`/`.md` parsing + sanitization** — prevents malformed payloads & XSS | Limited to `.txt`/`.md` in MVP; `.docx` (`mammoth`) drops cleanly into `importer.ts` |
| **Auth / Authorization** | `layout.tsx`/`proxy.ts` alone vs. Next.js DAL + stateless JWT | **`jose` HS256 JWT (`HttpOnly` cookie) + per-page `requirePageUser()` DAL + narrow DTOs** | Cookie logout doesn't revoke other-device JWTs; swap/add session table if needed |

---

## 4. Implementation Status & Deliverables

### Working vs. Incomplete / Next Steps
- **What is Working:**
  - Complete Backend + Persistence + Auth Layer (`schema.ts`, idempotent `seed.ts`, `session.ts`, `dal.ts`, `documents-repo.ts`, `importer.ts`, `sanitize.ts`, and all 9 `/api/*` routes).
  - Auth Frontend (`/login` Sign in / Create account, Sign out + state reset) verified end-to-end in Chrome.
  - Document Dashboard & File Import Frontend (`/`): **My Documents** vs. **Shared with me**, **New document**, **Import (`.txt` / `.md`)**, owner-only **Delete**, and empty-state onboarding.
  - Rich-Text Editor (`/docs/[id]`) & Share Modal: Tiptap formatting (`B`, `I`, `U`, `Body`/`H1`–`H3`, bullet/numbered lists, `Undo`/`Redo`), debounced auto-save + `Cmd/Ctrl+S`, owner-only title renaming & `Share` management, and `AccessDeniedView` for unauthorized access.
  - Automated Test Suite: **42 files / 91 tests passing**, plus `eslint` and `tsc --noEmit` with 0 errors.
- **What is Currently Pending:**
  - Live Turso + Vercel deployment, live smoke verification + screenshots, final URL/video sync, and 3–5 min walkthrough recording.
- **What I Would Build Next (2–4 Hours Post-MVP):**
  1. Role-based sharing (`Viewer` vs `Editor` permissions) + shareable link tokens.
  2. `.docx` import (`mammoth`) + Markdown/PDF export and version snapshots.
  3. Real-time presence & collaborative cursors via Yjs + WebSocket/Hocuspocus.
  4. Optimistic concurrency control (`updated_at` / version check) to surface edit conflicts between collaborators.

### How to Run Locally
```bash
cd app
npm install
cp .env.example .env.local
npm run dev
```

### Deliverables Included in Google Drive Folder
- [ ] Source code (`app/src/`, configs, tests — excluding `node_modules` / `.env*` / `local.db*`)
- [x] `README.md` (local setup, seeded test users, supported file formats)
- [x] `ARCHITECTURE.md` (priorities, schema, tradeoffs, next 2–4 hour roadmap)
- [x] `AI_WORKFLOW.md` (AI tooling, speedups, human overrides, verification rigor)
- [x] `SUBMISSION.md` (deliverables manifest & reviewer quick-start)
- [ ] `WALKTHROUGH_URL.txt` (3–5 min video link)
- [ ] Screenshots / demo visual (`screenshots/`)

---

## 5. AI-Native Workflow Note

### Tools Used & Where AI Materially Sped Up Work
- **Tools:** Antigravity (AI Coding Agent) + Browser Subagent (Chrome DevTools E2E verification) + Vitest.
- **High-Leverage Speedups:**
  1. **Next.js 16 Docs & Auth Alignment:** Checked local `cacheComponents` & `authentication.md` docs before coding, aligning on stateless `jose` JWT + `dal.ts` + `<Suspense>` boundaries.
  2. **Backend + 91-Test Suite:** Scaffolded Drizzle schema, seed, repository ACLs, `.txt`/`.md` importer, 9 API routes, hooks, pure UI views, containers, and 42 colocated test files in clean verified batches.

### What AI Output I Changed or Rejected (Human Judgment)
| Area | What AI Initially Proposed | Gap / Issue Caught | Decision / Fix Applied |
| :--- | :--- | :--- | :--- |
| **Scope Discipline** | Broad initial scope (`.docx` + `Viewer`/`Editor` roles + `.md` export + search upfront) | Risked half-building features before achieving a live, tested deploy | Locked a strict MVP first (`.txt`/`.md` only, binary sharing) and gated extras behind a post-deploy backlog |
| **Auth UX & JWT Standard** | In-app Demo User Switcher widget + custom 2-part HMAC token | Added non-product demo chrome and non-standard token format | Enforced real `/login` + `/signup` + **Sign out**, standard `jose` HS256 JWTs, and Next.js DAL + narrow DTOs (`dal.ts`) |
| **UI Architecture & `shadcn/ui`** | Hand-rolled primitives, generic form layouts inside containers, and domain-named UI props | Wasted time reimplementing primitives and coupled UI to business logic | Switched base primitives to `shadcn/ui`, built pure UI views first (`disableButton`, zero business logic), and kept containers free of UI JSX |
| **Testing & Guardrails** | 8 Vitest packages (causing `@babel/core` peer conflict), central `__tests__/`, and unapproved early edits | Dependency bloat/conflict, weaker test locality, and premature scope drift | Trimmed to 4 Vitest deps, enforced colocated `.test.tsx`/`.test.ts` files, and enforced strict plan-before-code checkpoints |
| **Next.js 16 `<Activity>` & Form Bugs** | `<form>` without `noValidate` + un-reset login state | Vitest caught HTML5 validation hiding Zod errors; browser QA caught `<Activity>` retaining inputs after Sign out | Added `noValidate` to `TabbedFormCard` + explicit reset in `AuthContainer` on auth success |
| **Dashboard UX & React 19 Effects** | Stacked `ActionButton` inner `<span>`, duplicate CTAs on empty state, and `useEffect` prop sync | Screenshot review caught button wrapping and duplicate empty-state actions; ESLint caught `set-state-in-effect` | Unwrapped `{children}` in `ActionButton`, surfaced CTAs cleanly in empty box until 1+ owned docs exist, and derived `visibleOwnedDocs` without `useEffect` |
| **Editor Alignment & Collaborator Scope** | Centered `AccessDeniedView` header with Flexbox `items-center`, allowed shared users to rename titles, and showed a read-only `Share` button | Screenshot caught left-aligned shield badge (`CardHeader` is CSS Grid), and collaborator test flagged non-owners renaming docs & seeing `Share` | Added `justify-items-center` + `mx-auto` on `AccessDeniedView`; locked title renaming to owners (`403` + disabled input + omitted `title` from collaborator autosave); hid `Share` button & modal for non-owners |

---

## 6. Verification & QA Evidence
- **Automated / Build Checks:**
  - `npm test` (`vitest run`) → **42 passed (42 files), 91 passed (91 tests)**
  - `npm run lint` (`eslint`) → **passed (0 errors)**
  - `npx tsc --noEmit` → **passed (0 errors)**
- **Manual Flows Verified (Local `http://localhost:3000`):**
  - [x] **Login, Signup, Sign out & Session Persistence:** Verified unauthenticated `/` → `/login`, `401` invalid login banner, `alice@riselikesun.com` sign-in, refresh persistence, signup + sign-out state reset.
  - [x] **Create, Format, Save & Reopen:** Verified `POST /api/documents`, Tiptap formatting (`H1`, Bold, Italic, Underline, Bulleted List, Undo/Redo), debounced save (`PATCH` `200`), and hard-reload persistence.
  - [x] **File Import Validation:** Verified `.md` import (`README.md` via `POST /api/documents/import` -> `201`) opening rendered rich text in the editor and persisting across reload.
  - [x] **Sharing & Access Control:** Verified invalid shares (`400`/`404`), sharing with `bob@riselikesun.com` (`201`), collaborator editing (`200`), unauthorized denial (`carol@riselikesun.com`), and revocation (`DELETE` -> `200`); subsequent owner-only title-rename guard (`403`) & hidden collaborator `Share` button verified via API/UI tests.
  - [ ] **Live Deployment Verification:** `[PENDING: Turso + Vercel]`
