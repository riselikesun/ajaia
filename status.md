# Ajaia Assessment — Full Stack Product Engineer (Collaborative Document Editor)

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Scope Strategy:** Strict Minimum Viable Product first (within the 4–6 hour timebox), expanding to prioritized stretch items only after core end-to-end persistence, tests, and deployment are verified.

---

## 1. Executive Summary & Submission Links
- **Goal:** Build and deploy a lightweight, Google Docs–inspired collaborative document editor demonstrating sound product judgment, full-stack execution, file handling, sharing access logic, and disciplined AI-assisted engineering.
- **Core Stack:** Next.js (App Router, TypeScript) + Tailwind CSS + Tiptap Rich-Text Editor + Zod + Vitest + `[PENDING: DB choice — Neon/Supabase Postgres or Turso]`
- **Links:**
  - **Live Demo URL:** `[PENDING: Live deployment URL]`
  - **Google Drive Deliverables Folder:** `[PENDING: Public Drive link — source code, docs, screenshots, video URL]`
  - **Walkthrough Video (3–5 min):** `[PENDING: Loom / YouTube unlisted URL]`
  - **GitHub Repo (if applicable):** `[PENDING: Repo URL]`

### Reviewer Test Accounts (Seeded Demo Users)
No signup required — use the in-app **Demo User Switcher** in the header (or sign-in selector) to verify ownership and sharing across users:
- **Owner / User 1:** `alice@riselikesun.com` (Alice Chen)
- **Collaborator / User 2:** `bob@riselikesun.com` (Bob Patel)
- **Third User (Non-shared Negative Test):** `carol@riselikesun.com` (Carol Kim)

---

## 2. Assumptions, Prioritization & Scope Tradeoffs

### Explicit Assumptions
- **Lightweight Auth over Full IAM:** Assumed seeded accounts + signed HTTP-only cookie session (with a 1-click user switcher) is preferable to full OAuth/email verification so reviewers can test multi-user sharing immediately with zero setup or cost.
- **Structured Persistence over Real-Time Co-Editing:** Assumed reliable server persistence (debounced auto-save + explicit Save) is higher value within 4 hours than fragile WebSocket/CRDT cursor syncing.
- **Focused File Import:** Assumed converting uploaded text/Markdown documents directly into editable rich-text docs is the most product-relevant file workflow for a document editor.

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
- `users`: `id`, `name`, `email`
- `documents`: `id`, `title`, `content_html`, `owner_id`, `created_at`, `updated_at`
- `document_shares`: `document_id`, `user_id`, `created_at` (unique `(document_id, user_id)`)

### Key Technical Decisions
| Area | Alternatives Considered | Chosen & Why | Tradeoff & Upgrade Path |
| :--- | :--- | :--- | :--- |
| **Rich-Text Editor** | Raw `contentEditable` vs. Tiptap vs. Quill | **Tiptap** — clean ProseMirror schema, reliable shortcuts, predictable HTML/JSON output | Larger bundle than raw `textarea`; easy to add extensions (tables, mentions) later |
| **App & API** | Separate React SPA + Express vs. Next.js App Router | **Next.js App Router** — single repo, typed Route Handlers, single deployment | Tighter coupling to Next.js runtime; API routes remain clean JSON endpoints |
| **Persistence** | Local file JSON / local SQLite vs. hosted DB (`Postgres`/`Turso`) | **`[PENDING: final DB]`** — ensures writes survive serverless cold starts and page refreshes | Requires 1 `DATABASE_URL` env var; local setup stays lightweight |
| **File Import** | Client-only FileReader vs. Server-validated upload (`Zod` + HTML sanitization) | **Server-validated `.txt`/`.md` parsing + sanitization** — prevents malformed payloads & XSS | Limited to `.txt`/`.md` in MVP; `.docx` (`mammoth`) drops cleanly into the same parser |
| **Auth / Sharing** | NextAuth/OAuth vs. Seeded users + signed cookie switcher | **Seeded users + signed cookie** — zero external provider friction for reviewers | Not production auth; swap session lookup for Clerk/Auth.js without touching doc ACLs |

---

## 4. Implementation Status & Deliverables

### Working vs. Incomplete / Next Steps
- **What is Working:** `[PENDING: verify exact shipped capabilities after build & deploy]`
- **What is Incomplete / Intentionally Cut:** `[PENDING: list any unbuilt stretch items or known edge limits]`
- **What I Would Build Next (2–4 Hours):**
  1. Role-based sharing (`Viewer` vs `Editor` permissions) + shareable link tokens (if not included in final MVP).
  2. Document version snapshots + diff/restore.
  3. Real-time presence & collaborative cursors via Yjs + WebSocket/Hocuspocus.
  4. Optimistic concurrency control (`updated_at` / version check) to surface edit conflicts between two collaborators.

### Core Capabilities Summary
- **Document Editing (`/docs/[id]`):** `[PENDING: summarize verified behavior]`
- **File Upload (`/api/documents/import`):** `[PENDING: summarize supported formats, size cap, error UX]`
- **Sharing & Access Control (`/api/documents/[id]/shares`):** `[PENDING: summarize owner vs collaborator enforcement]`

### How to Run Locally
```bash
# [PENDING: replace with exact verified commands and env setup]
```

### Deliverables Included in Google Drive Folder
- [ ] Source code (`README.md`, app code, tests — excluding `node_modules` / `.env`)
- [ ] `README.md` (local setup, seeded test users, supported file formats, live URL)
- [ ] `ARCHITECTURE.md` (priorities, schema, tradeoffs, next 2–4 hour roadmap)
- [ ] `AI_WORKFLOW.md` (AI tooling, speedups, human overrides, verification rigor)
- [ ] `SUBMISSION.md` (deliverables manifest & reviewer quick-start)
- [ ] `WALKTHROUGH_URL.txt` (3–5 min video link)
- [ ] Screenshots / demo visual (`screenshots/`)

---

## 5. AI-Native Workflow Note

### Tools Used & Where AI Materially Sped Up Work
- **Tools:** `[PENDING: list exact AI tools used during implementation]`
- **High-Leverage Speedups:**
  1. **Scope & Edge-Case Planning:** Decomposed the open-ended Google Docs prompt into a strict MVP vs. deferred backlog, identifying persistence and authz traps before writing code.
  2. **Boilerplate & Schema Scaffolding:** `[PENDING: fill with actual scaffolded modules]`
  3. **Test & Error-State Coverage:** `[PENDING: fill with actual test/validation generation]`

### What AI Output I Changed or Rejected (Human Judgment)
| Area | What AI Initially Proposed | Gap / Issue Caught | Decision / Fix Applied |
| :--- | :--- | :--- | :--- |
| **Scope Control** | Broad initial scope (`.docx` + `Viewer`/`Editor` roles + `.md` export + dashboard search upfront) | Risked spending 4 hours half-building features before achieving a live, tested deploy | Rejected premature feature breadth; locked a strict minimum viable spec first and moved extras behind a post-deploy gate |
| **Build Override 1** | `[PENDING: log real code/architecture edit made during build]` | `[PENDING]` | `[PENDING]` |
| **Build Override 2** | `[PENDING: log real bug/UX/security fix caught during review]` | `[PENDING]` | `[PENDING]` |

### How Correctness, UX Quality, and Reliability Were Verified
- **Automated Checks:** `[PENDING: unit/API tests]`
- **Manual & Browser QA:** `[PENDING: end-to-end checks on local + live URL]`

---

## 6. Verification & QA Evidence
- **Automated / Build Checks:**
  - `[PENDING: test command]` → `[PENDING: exact pass output]`
  - `[PENDING: build/typecheck command]` → `[PENDING: exact pass output]`
- **Manual Flows Verified (Local + Live Deployment):**
  - [ ] **Create, Format, Save & Reopen:** Create doc, apply Bold/Italic/Underline/Heading/Lists, rename title, refresh browser, verify formatting persists.
  - [ ] **File Import Validation:** Upload valid `.txt` and `.md` (creates editable doc); upload unsupported file type or oversized file (shows clear validation error without crashing).
  - [ ] **Sharing & Access Control:** Alice shares doc with Bob → Bob sees it under **Shared with me** and can open/edit → Carol does not see it and receives `403` on direct URL/API access; Bob cannot delete Alice's doc.
  - [ ] **Error & Empty States:** Empty document list, invalid document ID (`404`), and failed save recovery handled gracefully in UI.
