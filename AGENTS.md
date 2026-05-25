# AGENTS.md
<!-- BEGIN:nextjs-agent-rules -->
PROJECT: POS Frontend (Fully Client-Side). Backend: Golang.
CONFIG: `output: 'export'` (Static deployment only).
STACK: Next.js App Router, TS, Tailwind, shadcn, SWR, Zustand, Axios, Zod, react-hook-form.

STRICT_CONSTRAINTS:
  - NO_SERVER: 0% SSR, Server Actions, API Routes, Middleware, NextAuth, headers(), cookies(), Edge, DB access.
  - ROUTING: Colocation strictly at `app/{route}/{components,hooks,schemas}/page.tsx`. `page.tsx` is UI/orchestration only.
  - NAMING: files/dirs=`kebab-case`, components=`PascalCase`, vars/fns=`camelCase`. Use absolute imports (`@/*`).

DATA_&_STATE:
  - API_CALLS: Must use `src/services/api-client.ts` & `src/services/modules/*.service.ts`. NO inline fetch/axios.
  - SWR: Server state ONLY. Keys strictly from `src/services/swr-keys.ts`. NO inline keys.
  - ZUSTAND: Auth session, cart, global UI ONLY. NEVER use for API cache/async state.
  - CONTEXT: `src/contexts` for providers/theme/websocket ONLY. No business state.

AUTH_&_SECURITY:
  - CLIENT_ONLY: Handled via `<AuthGuard />`. JWT stored in Zustand. BE validates JWT.

UI_&_UX:
  - POS_REQUIREMENTS: Barcode scanner ready, keyboard-first, minimize re-renders/SWR refetches.
  - STRUCTURE: Reusable=`src/components/{ui,shared,layout}`. Route-specific=`app/**/components`. NEVER mix.

ERROR_&_VALIDATION:
  - ZOD: 1 schema per route in `schemas/` for both Form + DTO. NO duplication.
  - ERRORS: Catch & normalize in `src/lib/errors` before toast. NEVER show raw BE errors.
<!-- END:nextjs-agent-rules -->