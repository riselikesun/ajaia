# AI-Native Workflow Note — Ajaia Full Stack Product Engineer Assessment

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Principle:** Use AI to accelerate planning, boilerplate, and test coverage—never outsource architecture, scope discipline, security boundaries, or verification.

---

## 1. AI Tools Used
- **Antigravity (AI Coding Agent):** Used for requirements breakdown, strict MVP scoping, documentation drafting, and `[PENDING: update after build — full-stack TypeScript scaffolding, API validation, and test generation]`.
- *(Optional)* `[PENDING: list any other tools used, e.g., Loom/browser inspection]`

---

## 2. Where AI Materially Sped Up Work
1. **Ambiguity Triage & Scope Discipline:** Parsed the open-ended Google Docs prompt into mandatory deliverables vs. deferred features, catching deployment/persistence traps early (such as local SQLite state loss on serverless platforms).
2. **Documentation & Deliverable Structure:** Generated tailored reviewer-ready skeletons (`status.md`, `SUBMISSION.md`, `AI_WORKFLOW.md`) aligned directly with evaluation criteria so packaging wouldn't get rushed at the end of the timebox.
3. **Core App & Validation Scaffolding:** `[PENDING: populate with exact modules scaffolded once built—e.g., Drizzle schema, Tiptap toolbar, Zod route handlers]`
4. **Automated Test Authoring:** `[PENDING: populate with exact Vitest specs generated and verified]`

---

## 3. What AI-Generated Output I Changed or Rejected

| Stage | What AI Initially Proposed | Gap / Risk I Identified | Decision / Fix Applied |
| :--- | :--- | :--- | :--- |
| **1. Initial Scoping** | Bundling `.docx` parsing, `Viewer`/`Editor` roles, `.md` export, and dashboard search into the first pass | Risked spending the 4-hour budget debugging edge cases before having a live, tested deployment | Rejected premature breadth; enforced a strict minimum viable product first and gated extras behind a post-deploy "if time permits" backlog |
| **2. Submission Template** | Generic AI-evaluation placeholders (`API / LLM failure state`, `Raw LLM text / flat state`) | Mismatched a collaborative doc editor and risked leaving unverified claims in the doc | Rewrote the submission template around real document-editor failure modes (`400` upload validation, `403` access control, save errors) with explicit `[PENDING]` verification markers |
| **3. Code / DB / UX Override** | `[PENDING: log real code change made during implementation]` | `[PENDING]` | `[PENDING]` |
| **4. Edge-Case / Security Fix** | `[PENDING: log real validation/UX bug caught during testing]` | `[PENDING]` | `[PENDING]` |

---

## 4. How Correctness, UX Quality, and Reliability Were Verified
*(Populate with exact commands and observed results once implementation and deployment are complete.)*

- **Type Safety & Input Contracts:** `[PENDING: e.g., TypeScript strict check + Zod validation on API payloads and file uploads]`
- **Automated Tests:** `[PENDING: exact test command and passing test count]`
- **Authorization & Persistence Checks:** `[PENDING: verified 403/404 enforcement across Alice/Bob/Carol and persistence across browser refresh on the live URL]`
- **UX & Error-State Walkthrough:** `[PENDING: verified empty states, invalid upload error banners, save status feedback, and rich-text formatting fidelity]`
