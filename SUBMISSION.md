# Submission — Ajaia Full Stack Product Engineer Assessment

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Project:** Lightweight Collaborative Document Editor (Google Docs–inspired MVP)

---

## 1. Quick-Access Links
- **Live Deployment URL:** https://app-sandy-tau-37.vercel.app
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
| **Source Code (`app/src/`, `package.json`, tests)** | Code folder / archive | Full-stack Next.js 16 app, API routes, DB schema/seed, automated tests (excludes `node_modules` / `.env*` / `local.db*`) | `[x] Complete & deployed live on Vercel + Turso` |
| **`README.md`** | Markdown | Local setup & run steps, environment variables, supported upload formats (`.txt`, `.md`), test instructions | `[x] Complete (includes live URL)` |
| **`ARCHITECTURE.md`** | Markdown | Prioritization rationale, 3-table schema, DAL/JWT security, technical tradeoffs, and scaling roadmap | `[x] Complete` |
| **`AI_WORKFLOW.md`** | Markdown | AI tools used, material speedups, AI outputs rejected/edited, and verification approach | `[x] Complete (updated with live QA)` |
| **`SUBMISSION.md`** | Markdown | This manifest, live URL, test accounts, and requirements coverage | `[x] Updated (sync Drive link & video URL once uploaded)` |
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

## 5. Requirements Coverage (What Was Asked vs. What Was Built)

### Core Capabilities Requested
- **1. Document Creation & Editing**
  - `[x]` Create a new document
  - `[x]` Rename a document (owner-only inline rename in editor header)
  - `[x]` Edit document content in a browser (Tiptap rich-text editor)
  - `[x]` Save and reopen documents (debounced auto-save + manual Save / `Cmd/Ctrl+S`)
  - `[x]` Basic rich-text formatting: **Bold**, **Italic**, **Underline**, **Headings** (`H1`, `H2`, `H3` + `Body`), **Bulleted list**, **Numbered list** (plus Undo/Redo)
- **2. File Upload**
  - `[x]` Product-relevant upload workflow: upload **`.txt` or `.md`** (max 1 MB) → converts into a new sanitized, editable document; supported types stated in UI & `README.md`
  - `[ ]` `.docx` upload, arbitrary file attachments, or mid-draft cursor import *(Not built — intentionally excluded for MVP)*
- **3. Sharing**
  - `[x]` Document owner tracking & owner-only management (`Share` dialog, `Delete`, title rename)
  - `[x]` Grant & revoke collaborator access by email
  - `[x]` Visible distinction between owned (`My Documents` / `Owner`) and shared (`Shared with me` / `Shared by <Name>`) documents
  - `[x]` Lightweight authentication (`/login`, `/signup`, Sign out, 3 seeded `@riselikesun.com` accounts)
- **4. Persistence**
  - `[x]` Documents, formatted HTML structure, and sharing access persist across page reloads (`local.db` SQLite locally; Turso in prod)

### Engineering Quality & Submission Deliverables
- `[x]` Clear local setup and run instructions (`README.md`)
- `[x]` Input validation and error handling (Zod v4 schemas, HTML XSS sanitization, client/server file checks)
- `[x]` Meaningful automated tests (`42` Vitest files / `91` passing tests, `eslint`, `tsc --noEmit`)
- `[x]` Architecture note (`ARCHITECTURE.md`) & AI-Native Workflow note (`AI_WORKFLOW.md`)
- `[x]` Working live deployment (`https://app-sandy-tau-37.vercel.app` on Vercel + Turso)
- `[ ]` 3–5 min walkthrough video (`WALKTHROUGH_URL.txt`) (`[PENDING: record & upload]`)
- `[ ]` Screenshots / demo visual (`screenshots/`) (`[PENDING: capture live UI]`)
- `[ ]` Shared Google Drive folder link containing all deliverables (`[PENDING: package & share]`)

### Optional Stretch & Excluded Scope (Not Built)
- `[ ]` Real-time collaboration indicators / live multi-user sync (CRDT / WebSockets) *(Uses reload-to-refresh + last-write-wins)*
- `[ ]` Commenting or suggestion mode *(Not built)*
- `[ ]` Document version history *(Not built)*
- `[ ]` Export to PDF or Markdown *(Not built)*
- `[ ]` Role-based sharing permissions (`Viewer` read-only vs. `Editor`, shareable public links) *(Not built — binary Owner vs. Collaborator access)*
- `[ ]` Extra editor/auth features (tables, embedded images, page breaks, OAuth, password reset) *(Not built)*

---

## 6. What Is Incomplete & Next 2–4 Hours
1. **Complete Pending Packaging:** Capture `screenshots/`, record 3–5 min walkthrough (`WALKTHROUGH_URL.txt`), and assemble the Google Drive folder.
2. **Granular Sharing Roles (`Viewer` vs `Editor`):** Add read-only permission enforcement in both the API and editor toolbar, plus shareable access links.
3. **`.docx` Import & Markdown/PDF Export:** Add `.docx` conversion (`mammoth`) and document export alongside `.txt`/`.md` import.
4. **Version History & Conflict Detection:** Store lightweight revision snapshots and add `updated_at` optimistic concurrency checks so simultaneous edits never silently overwrite one another.
5. **Live Collaboration Indicators:** Introduce presence heartbeats or WebSocket/Yjs room syncing for multi-user editing sessions.
