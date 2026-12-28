# Ajaia Docs (`app/`)

Next.js 16 (App Router, TypeScript) workspace for the Ajaia Full Stack Product Engineer assessment.  
See the root [README.md](../README.md) for complete reviewer credentials, architecture overview, and supported upload formats.

## Local Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On first request, `ensureDbReady()` creates tables in `local.db` and seeds demo users (`alice@riselikesun.com`, `bob@riselikesun.com`, `carol@riselikesun.com`, password `password123`).

## Scripts

```bash
npm test          # Vitest unit, component, DAL, DB, and API route tests
npm run lint      # ESLint
npx tsc --noEmit  # TypeScript typecheck
npm run build     # Production build
```
