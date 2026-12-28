# Submission — Ajaia Full Stack Product Engineer Assessment

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Project:** Lightweight Collaborative Document Editor (Google Docs–inspired MVP)

---

## 1. Quick-Access Links
- **Live Deployment URL:** `[PENDING: add live deployed URL]`
- **Google Drive Deliverables Folder:** `[PENDING: add shared Drive folder link]`
- **Walkthrough Video (3–5 min):** `[PENDING: add unlisted Loom / YouTube URL]`
- **Source Repository (Optional):** `[PENDING: add GitHub repo URL if applicable]`

---

## 2. Reviewer Test Accounts (Sharing Verification)
No registration or email verification required. Use the in-app **Demo User Switcher** (top bar) to switch identities and verify ownership vs. shared-document workflows:

| Account | Name | Email | Suggested Reviewer Flow |
| :--- | :--- | :--- | :--- |
| **User 1 (Owner)** | Alice Chen | `alice@riselikesun.com` | Create/edit docs, import `.txt`/`.md`, share a doc with Bob |
| **User 2 (Collaborator)** | Bob Patel | `bob@riselikesun.com` | Verify shared doc appears under **Shared with me**, open & edit |
| **User 3 (Unauthorized Check)** | Carol Kim | `carol@riselikesun.com` | Verify unshared docs are hidden and direct URL/API access is denied (`403`) |

---

## 3. Exact Manifest of What Is Included
*(Contents of the submitted Google Drive folder — update checkboxes as each artifact is finalized.)*

| Item | Format | Purpose | Status |
| :--- | :--- | :--- | :--- |
| **Source Code (`src/`, `package.json`, tests)** | Code folder / archive | Full-stack Next.js app, API routes, DB schema/seed, automated tests (excludes `node_modules` / `.env`) | `[ ] Pending build` |
| **`README.md`** | Markdown | Local setup & run steps, environment variables, supported upload formats (`.txt`, `.md`), test instructions | `[ ] Pending` |
| **`ARCHITECTURE.md`** | Markdown | Prioritization rationale, 3-table schema, technical tradeoffs, and scaling roadmap | `[x] Drafted` |
| **`AI_WORKFLOW.md`** | Markdown | AI tools used, material speedups, AI outputs rejected/edited, and verification approach | `[x] Drafted` |
| **`SUBMISSION.md`** | Markdown | This manifest, live URL, test accounts, and working/incomplete/next-steps summary | `[x] Drafted` |
| **`WALKTHROUGH_URL.txt`** | Plain text | Direct URL to the 3–5 minute walkthrough video | `[ ] Pending` |
| **`screenshots/`** | PNG / GIF | Visual walkthrough of Dashboard, Rich-Text Editor, File Import, and Sharing modal | `[ ] Pending` |

---

## 4. How to Run Locally
Full details are in `README.md`. Quick summary:

```bash
# [PENDING: replace with exact verified install, db setup, test, and dev commands after scaffolding]
```

**Supported File Upload Types:** `.txt` and `.md` (max 1 MB per file), enforced client- and server-side.

---

## 5. Implementation Status & Roadmap

### What Is Working
*(Verify and populate after local tests & live deployment smoke test pass.)*
- `[ ]` Document creation, inline renaming, deletion (owner-only), and reopen after refresh
- `[ ]` Rich-text formatting (`Bold`, `Italic`, `Underline`, `H1`/`H2`/`Body`, `Bulleted list`, `Numbered list`) with persistent save
- `[ ]` File import (`.txt`, `.md` → sanitized editable document) with extension/size validation
- `[ ]` Seeded user switcher, owner vs. shared access control, and visible **My Documents** / **Shared with me** separation
- `[ ]` Automated test suite (`[PENDING: exact command & pass count]`)
- `[ ]` Live deployment verified end-to-end

### What Is Incomplete / Intentionally Deferred
- **Real-time collaborative cursors & OT/CRDT sync:** Deferred to avoid distributed-state complexity within the 4-hour box; persistence relies on debounced auto-save + explicit Save.
- **Full authentication (OAuth / email signup / password reset):** Replaced with seeded demo accounts and signed HTTP-only cookie sessions for zero-friction reviewer testing.
- **Enterprise document features:** Tables, embedded images, comments/suggestions, and page-break pagination are out of scope for MVP.
- **Stretch items (`.docx` import, `Viewer`/`Editor` roles, `.md` export):** `[PENDING: mark whether completed or deferred]`

### What I Would Build Next with Another 2–4 Hours
1. **Granular Sharing Roles (`Viewer` vs `Editor`):** Add read-only permission enforcement in both the API and editor toolbar, plus shareable access links.
2. **`.docx` Import & Markdown/PDF Export:** Add `.docx` conversion (`mammoth`) and document export alongside `.txt`/`.md` import.
3. **Version History & Conflict Detection:** Store lightweight revision snapshots and add `updated_at` optimistic concurrency checks so simultaneous edits never silently overwrite one another.
4. **Live Collaboration Indicators:** Introduce presence heartbeats or WebSocket/Yjs room syncing for multi-user editing sessions.
