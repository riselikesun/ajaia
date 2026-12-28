# Submission — Ajaia Full Stack Product Engineer Assessment

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Project:** Lightweight Collaborative Document Editor (Google Docs–inspired MVP)

---

## 1. Quick-Access Links
- **Live Deployment URL:** `[PENDING: add live deployed Vercel URL]`
- **Google Drive Deliverables Folder:** `[PENDING: add shared Drive folder link]`
- **Walkthrough Video (3–5 min):** `[PENDING: add unlisted YouTube / Google Drive video URL]`
- **GitHub Repository:** `https://github.com/riselikesun/ajaia`

---

## 2. Reviewer Test Accounts (Sharing Verification)
Sign in directly on `/login` using any pre-seeded account below (or create a new account via the **Create account** tab):

| Account | Name | Email | Password | Suggested Reviewer Flow |
| :--- | :--- | :--- | :--- | :--- |
| **User 1 (Owner)** | Alice Chen | `alice@riselikesun.com` | `password123` | Create/edit docs, import `.txt`/`.md`, share a doc with Bob |
| **User 2 (Collaborator)** | Bob Patel | `bob@riselikesun.com` | `password123` | Verify shared doc appears under **Shared with me**, open & edit |
| **User 3 (Unauthorized Check)** | Carol Kim | `carol@riselikesun.com` | `password123` | Verify unshared docs are hidden and direct URL/API access is denied (`403`) |

---

## 3. Exact Manifest of What Is Included
*(Contents of the submitted Google Drive folder — update checkboxes as each artifact is finalized.)*

| Item | Format | Purpose | Status |
| :--- | :--- | :--- | :--- |
| **Source Code (`app/src/`, `package.json`, tests)** | Code folder / archive | Full-stack Next.js 16 app, API routes, DB schema/seed, automated tests (excludes `node_modules` / `.env*` / `local.db*`) | `[x] MVP code complete (pending live Turso + Vercel deploy)` |
| **`README.md`** | Markdown | Local setup & run steps, environment variables, supported upload formats (`.txt`, `.md`), test instructions | `[x] Drafted (sync final deployed URL at end)` |
| **`ARCHITECTURE.md`** | Markdown | Prioritization rationale, 3-table schema, DAL/JWT security, technical tradeoffs, and scaling roadmap | `[x] Complete` |
| **`AI_WORKFLOW.md`** | Markdown | AI tools used, material speedups, AI outputs rejected/edited, and verification approach | `[x] Updated (sync final live QA at end)` |
| **`SUBMISSION.md`** | Markdown | This manifest, live URL, test accounts, and working/incomplete/next-steps summary | `[x] Updated (sync final URLs & video link at end)` |
| **`WALKTHROUGH_URL.txt`** | Plain text | Direct URL to the 3–5 minute walkthrough video | `[ ] Pending recording` |
| **`screenshots/`** | PNG / GIF | Visual walkthrough of Login, Dashboard, Rich-Text Editor, File Import, and Sharing modal | `[ ] Pending final UI` |

---

## 4. How to Run Locally
Full details are in `README.md`. Verified commands:

```bash
cd app
npm install
cp .env.example .env.local
npm run dev
```

Run tests, lint, and typecheck inside `app/`:
```bash
npm test && npm run lint && npx tsc --noEmit
```

**Supported File Upload Types:** `.txt` and `.md` (max 1 MB per file), enforced client- and server-side.

---

## 5. Implementation Status & Roadmap

### What Is Working
- `[x]` **Authentication & Session Persistence:** `/login` (Sign in + Create account), `scrypt` password hashing, stateless `jose` HS256 JWT in `HttpOnly` cookie, Next.js DAL + narrow DTOs, `/login` state reset on sign-out (verified in browser on `http://localhost:3000`).
- `[x]` **Backend APIs & Persistence:** Drizzle + `@libsql/client` schema + idempotent startup seed + all 9 API routes (`/api/auth/*`, `/api/documents`, `/api/documents/import`, `/api/documents/[id]`, `/api/documents/[id]/shares*`) with Zod validation, HTML XSS sanitization, and owner vs. collaborator ACLs.
- `[x]` **Automated Test Suite:** `npm test` (`vitest run`) — **42 test files / 91 tests passing** (UI components, auth/DAL/sanitization/importer libs, `useAsyncAction` & `useDocumentAutosave` hooks, containers, SQLite `:memory:` repo ACL integration, and all 9 API route handlers), plus `npm run lint` and `tsc --noEmit` with 0 errors.
- `[x]` **Dashboard UI (`/`) & File Import UI:** **My Documents** vs. **Shared with me** separation, **New document**, **Import (`.txt` / `.md`)** with 1 MB validation, owner-only **Delete**, and empty-state onboarding actions (`DashboardView`, `DashboardContainer`).
- `[x]` **Rich-Text Editor UI (`/docs/[id]`) & Share Modal UI:** Tiptap rich-text editing (`Bold`, `Italic`, `Underline`, `Body`/`H1`–`H3`, bulleted/ordered lists, `Undo`/`Redo`), debounced autosave + manual Save (`Cmd/Ctrl+S`), owner-only title renaming & `Share` modal management (`DocumentEditorView`, `DocumentEditorContainer`, `ShareModalView`, `ShareModalContainer`, `AccessDeniedView`).
- `[ ]` **Live Deployment (Turso + Vercel):** `[PENDING: deploy & smoke-test live URL]`

### What Is Incomplete / Intentionally Deferred
- **Real-time collaborative cursors & OT/CRDT sync:** Deferred to avoid distributed-state complexity within the 4-hour box; persistence relies on debounced auto-save + explicit Save.
- **Enterprise auth / IAM (OAuth / password reset):** Replaced with standard `/login` + `/signup` and pre-seeded reviewer credentials for zero-friction evaluation.
- **Enterprise document features:** Tables, embedded images, comments/suggestions, and page-break pagination are out of scope for MVP.
- **Stretch items (`.docx` import, `Viewer`/`Editor` roles, `.md` export):** `[PENDING: mark whether completed or deferred]`

### What I Would Build Next with Another 2–4 Hours
1. **Granular Sharing Roles (`Viewer` vs `Editor`):** Add read-only permission enforcement in both the API and editor toolbar, plus shareable access links.
2. **`.docx` Import & Markdown/PDF Export:** Add `.docx` conversion (`mammoth`) and document export alongside `.txt`/`.md` import.
3. **Version History & Conflict Detection:** Store lightweight revision snapshots and add `updated_at` optimistic concurrency checks so simultaneous edits never silently overwrite one another.
4. **Live Collaboration Indicators:** Introduce presence heartbeats or WebSocket/Yjs room syncing for multi-user editing sessions.
