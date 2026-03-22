# AGENTS.md

## Cursor Cloud specific instructions

### Project overview
AutoOportunidades is a React + TypeScript + Vite SPA for finding used car deals in Argentina. Backend is a remote Supabase instance (PostgreSQL + Edge Functions + Realtime).

### Required environment variables
The app requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a `.env` file at the repo root. Without them, the Supabase client initialization throws immediately and the app won't render. The `.env` file is gitignored. If secrets are not available, create `.env` with placeholder values so the frontend at least renders (Supabase API calls will fail gracefully).

### Running the app
- `npm run dev` starts the Vite dev server (default port 5173).
- The dev server supports HMR out of the box.

### Available npm scripts
See `package.json` for the full list. Key commands:
- `npm run dev` — development server
- `npm run build` — production build (needs env vars; pass them inline or via `.env`)
- `npm run lint` — ESLint (pre-existing lint errors in `supabase/functions/` are known)
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run preview` — serve production build

### Gotchas
- **No automated tests**: the repo has no test framework or test files.
- **Lint errors are pre-existing**: `supabase/functions/` Edge Function code has many `@typescript-eslint/no-explicit-any` violations. These are not regressions.
- **Supabase Edge Functions** (`supabase/functions/`) are Deno-based and do not run via `npm`. They require the Supabase CLI (`supabase functions serve`) or remote deployment. Running the frontend does not require them.
- **Build requires env vars**: `vite build` inlines `VITE_*` env vars at build time. Without them the build succeeds but the resulting bundle will throw at runtime.
