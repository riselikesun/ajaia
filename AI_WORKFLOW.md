# AI-Native Workflow Note — Ajaia Full Stack Product Engineer Assessment

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Principle:** Drive AI as a high-speed engineering collaborator while keeping human ownership over scope, component architecture, security boundaries, and verification—never outsourcing engineering judgment.

---

## 1. AI Tools Used
- **Antigravity (AI Coding Agent):** Used for requirement decomposition, vertical-slice planning, local Next.js 16 doc checks, Drizzle/JWT/API scaffolding, pure UI component extraction, and colocated Vitest suite authoring.
- **Browser Subagent (Chrome DevTools):** Used to run live end-to-end verification against `http://localhost:3000` and audit HTTP status codes, redirects, hydration warnings, and console logs.
- *(Optional)* `[PENDING: note Mac Screen Recorder / YouTube / Loom used for final walkthrough]`

---

## 2. Where AI Materially Sped Up Work
1. **Ambiguity Triage & Doc Alignment:** Parsed the open-ended Google Docs prompt into strict MVP slices vs. deferred features, and checked local Next.js 16.5.3 docs (`cacheComponents`, `route.md`, `authentication.md`) before writing route handlers or auth code.
2. **Backend + Colocated Test Scaffolding:** Generated the Drizzle schema, idempotent startup seed, `documents-repo.ts`, Zod schemas, `sanitize-html` allowlist, `.txt`/`.md` importer, 9 API route handlers, and 42 colocated Vitest test files (**91 passing tests**).
3. **Reusable UI Primitives, Editor & Views:** Accelerated building pure `common/` composites on top of `shadcn/ui`, `useAsyncAction`, `useDocumentAutosave`, Tiptap rich-text integration (`RichTextToolbar`, `DocumentEditorView`), `ShareModalView`, and pure feature views (`LoginView`, `DashboardView`) decoupled from container state.

---

## 3. What AI-Generated Output I Changed, Challenged, or Rejected (Human Judgment)
Throughout the build, whenever AI defaulted to unnecessary complexity, artificial demo patterns, or non-preferred structure, I intervened and redirected its defaults:

| Stage | What AI Initially Proposed | Gap / Issue I Identified | Human Decision / Fix Applied |
| :--- | :--- | :--- | :--- |
| **1. Scope Discipline** | Bundling `.docx` parsing, `Viewer`/`Editor` roles, `.md` export, and search into the initial MVP | Risked spending the 4-hour budget debugging edge cases before having a live, tested deploy | Rejected premature breadth; enforced a strict minimum viable product first (`.txt`/`.md` only, binary sharing) and gated extras behind a post-deploy backlog |
| **2. Auth UX** | Building an artificial **Demo User Switcher** dropdown in the app header | Added non-product demo chrome when the prompt allowed a normal login flow with seeded credentials | Rejected the demo switcher; enforced standard `/login` + `/signup` + **Sign out** UX with pre-seeded `@riselikesun.com` accounts |
| **3. UI Component & Prop Architecture** | Hand-rolling base primitives, mixing generic form layouts into containers, and building backend before UI sign-off | Hand-rolled primitives wasted time, and domain-named props (`disableLogin`) coupled UI to business logic | Switched base primitives to **`shadcn/ui`**, built UI components first for visual inspection, enforced strictly UI-only props (`disableButton`, `disableSubmitButton`), and separated pure views (`LoginView`) from zero-UI containers (`AuthContainer`) |
| **4. Test Dependencies & Colocation** | Installing 8 Vitest dev packages (including `@vitejs/plugin-react`, `vite-tsconfig-paths`, `user-event`, `jest-dom`) and placing tests in a central `__tests__/` folder | `@vitejs/plugin-react@6` conflicted with `shadcn`'s `@babel/core@7`, extra packages weren't needed, and centralized tests hurt discoverability | Challenged the dependency list, trimmed to 4 essential packages (`vitest`, `jsdom`, `@testing-library/react`, `@types/node@24`), and required colocated `<File>.test.tsx` / `<File>.test.ts` files next to every module |
| **5. Auth & Next.js Authorization Standards** | Custom 2-part HMAC-SHA256 cookie token initially, and evaluating `layout.tsx` / `proxy.ts` routing guards | Wanted industry-standard JWT format and Next.js-idiomatic security boundaries without overbuilding `proxy.ts` | Directed AI to adopt standard **`jose` HS256 stateless JWTs** and follow Next.js's official `authentication.md` DAL + narrow DTO pattern (`dal.ts` + per-page `requirePageUser()`), keeping `proxy.ts` out for a 2-page app |
| **6. Process & Execution Guardrails** | Writing backend files ahead of explicit plan approval and adding `/api/documents/*` while on `feat/login` | Coding without an approved plan reduces review control over scope and branch hygiene | Enforced a strict *"plan artifact + approval first before coding"* rule and caught unrequested scope creep |
| **7. Validation & Next.js 16 `<Activity>` Bugs** | `<form>` without `noValidate`, and assuming `/login` state clears on route navigation | Vitest caught HTML5 validation suppressing Zod inline errors; browser QA caught Next.js 16 `<Activity>` preserving `AuthContainer` inputs after Sign out | Added `noValidate` to `TabbedFormCard` and explicit state/tab reset in `AuthContainer` on auth success, verified via regression test + browser re-run |
| **8. Dashboard UX, Button Layout & React 19 Effects** | Wrapped `ActionButton` children in an inline `<span>`, duplicated `"Documents"` / `"My Documents"` + top-right buttons on empty state, and synced SSR props via `useEffect` | Screenshot review caught stacked button icons and duplicate empty-state CTAs; ESLint flagged `react-hooks/set-state-in-effect` cascading renders | Unwrapped `{children}` inside `ActionButton`, renamed top header to `Workspace`, moved CTAs into the empty state until 1+ owned docs exist, and replaced `useEffect` with derived `visibleOwnedDocs` |
| **9. Editor & Tiptap / Base UI Quirks** | Registering `@tiptap/extension-underline` alongside `StarterKit`, recursive `useCallback` autosave flush, and Base UI `<Button render={<Link />} />` | Tiptap v3 `StarterKit` already bundles `Underline`; React 19 ESLint Compiler rejected recursive `useCallback`; Base UI set `role="button"` on anchor links | Checked local `@tiptap` & `@base-ui` `.d.ts` files, removed duplicate extension, converted `flushSave` to a `do...while` coalescing loop, and styled `<Link>` directly with `buttonVariants` |
| **10. Access UI Alignment & Collaborator Scope** | Centered `<CardHeader>` using Flexbox `items-center`, allowed collaborators to rename titles, and showed a read-only `Share` button to collaborators | Visual inspection caught the `Access restricted` red shield sticking top-left (`CardHeader` is CSS Grid), and live testing surfaced non-owners renaming docs & seeing `Share` | Fixed `AccessDeniedView` with `justify-items-center` + `mx-auto`; restricted title edits to owners (`403` in repo/API + disabled title input + omitted `title` from collaborator autosave); hid `Share` button & modal for non-owners |
| **11. Live Production Deploy** | `[PENDING: log any adjustments during Turso + Vercel deployment]` | `[PENDING]` | `[PENDING]` |

---

## 4. How Correctness, UX Quality, and Reliability Were Verified
- **Static & Type Safety:** `eslint` (`npm run lint`) and `tsc --noEmit` verified with zero errors; Zod v4 schemas enforce runtime input boundaries on all auth, document, share, and upload APIs.
- **Automated Tests (`npm test` / `vitest run`):** **42 test files / 91 tests passing** covering UI components (`jsdom`), `useAsyncAction`, `useDocumentAutosave`, `AuthContainer`, `DashboardContainer`, `DocumentEditorContainer`, `ShareModalContainer`, password hashing, HS256 JWTs, DAL DTOs, HTML XSS sanitization, `.txt`/`.md` parsing/limits, SQLite `:memory:` repo ACL integration, and all 9 `/api/*` route handlers.
- **Local Browser E2E QA (`http://localhost:3000`):** Verified Chrome end-to-end flows with zero console/hydration errors across `/login` auth & sign-out reset, document creation, Tiptap formatting (`H1`, Bold, Italic, Underline, Bulleted List, Undo/Redo), debounced autosave & hard reload persistence, Share modal validations (`400`/`404`/`201`), collaborator editing, `Access restricted` denial for unauthorized users (`carol@riselikesun.com`), share revocation, and `.md` import (`POST /api/documents/import`). Subsequent unit/API fixes (`AccessDeniedView` centering, owner-only rename `403`, hidden collaborator `Share` button) were verified via Vitest, ESLint, and `tsc --noEmit`.
- **Live Production Deploy QA:** `[PENDING: verify after Turso + Vercel deployment]`
