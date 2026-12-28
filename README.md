# Ajaia Docs — Collaborative Document Editor

**Candidate:** Suraj Sharma (`suraj@riselikesun.com`)  
**Repository:** https://github.com/riselikesun/ajaia  
**Live Demo URL:** `[PENDING: add deployed Vercel URL]`

A lightweight, Google Docs–inspired collaborative document editor built with **Next.js 16 (App Router, TypeScript)**, **Tailwind CSS + shadcn/ui**, **Drizzle ORM + libSQL/Turso**, **Stateless HS256 JWT (`jose`)**, and **Vitest**.

---

## Quick Reviewer Credentials

Sign in at `/login` using any pre-seeded account (auto-seeded on first request):

| Role in Test Flow | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Owner / User 1** | Alice Chen | `alice@riselikesun.com` | `password123` |
| **Collaborator / User 2** | Bob Patel | `bob@riselikesun.com` | `password123` |
| **Unauthorized / User 3** | Carol Kim | `carol@riselikesun.com` | `password123` |

*(You can also create a new account directly from the **Create account** tab on `/login`.)*

---

## Local Setup & Run Instructions

### Prerequisites
- **Node.js 20+** (verified on Node `v24.22.0`) and **npm**

### 1. Install dependencies & configure environment
```bash
cd app
npm install
cp .env.example .env.local
```

Default `.env.local` values work out of the box with zero external services:
```bash
DATABASE_URL="file:./local.db"
DATABASE_AUTH_TOKEN=""
AUTH_SECRET="local-dev-ajaia-docs-secret-key-change-in-prod-32chars"
```

### 2. Start the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000). On first request, the app automatically initializes the SQLite schema in `app/local.db` and seeds the 3 reviewer accounts plus 2 starter documents (`Q3 Product Launch Brief` owned by Alice and shared with Bob; `Engineering Onboarding Notes` owned by Bob).

### 3. Run automated tests, lint, and typecheck
```bash
npm test          # Runs Vitest unit, component, DAL, DB, and API route suites
npm run lint      # Runs ESLint
npx tsc --noEmit  # Runs strict TypeScript checks
```

---

## Supported File Upload Types
- **Supported formats:** `.txt` and `.md` only (maximum **1 MB** per file), validated both client- and server-side.
- `.txt` files convert to paragraph HTML (`<p>` / `<br />`) with HTML entities escaped; `.md` files convert via `marked` and pass through `sanitize-html` allowlist sanitization before persistence.

---

## Project Structure
```text
├── README.md            # Setup & reviewer instructions (this file)
├── SUBMISSION.md        # Deliverables manifest, links, status & next steps
├── ARCHITECTURE.md      # Priorities, schema, security & tradeoffs
├── AI_WORKFLOW.md       # AI tooling, speedups, overrides & verification
└── app/                 # Next.js 16 application (src/app, src/components, src/db, src/lib)
```
