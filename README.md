# Alii POS Web - README
<!-- BEGIN:project-readme -->
PROJECT: Fully client-side POS frontend. Backend: External APIs.
CONFIG: Static export (`output: 'export'`). Node >= 20. Package Manager: `pnpm`.
STACK: Next.js App Router, TS, Tailwind, shadcn/ui, SWR, Zustand, Axios, Zod.

ARCHITECTURE_&_ROUTING:
  - COLOCATION: Business UI/hooks/schemas strictly colocated in `src/app/{route-group}/{route}/`.
  - ROUTE_GROUPS: `(auth)`, `(dashboard)`, `(pos)` omit from URL. 
  - PAGE_ROLE: `page.tsx` handles UI orchestration only. NO heavy logic.

DIRECTORY_MAP:
  - `src/app`: Route layouts, pages, and route-specific {components,hooks,schemas}.
  - `src/components`: Global shared ONLY (`ui/`, `layout/`, `shared/`). NEVER route-specific.
  - `src/contexts`: App-wide global providers. NO page state.
  - `src/hooks`: Global utilities (e.g., `use-mobile`). Route-specific hooks stay in `src/app/`.
  - `src/services`: API layer (`api-client.ts`, `fetcher.ts`). All HTTP requests route here.
  - `src/store`: Zustand state (auth session, cart, global UI). NO API/server state.
  - `src/lib`: SWR config, formatters, error parsers, utilities.
  - `src/constants`: Endpoints, config, formats, route paths.
  - `src/types`: Global TS types. Route types stay in `src/app/`.

STRICT_RULES:
  - STATIC_ONLY: 0% SSR, Server Actions, API Routes, Middleware, DB, cookies(), headers().
  - DATA_FETCHING: MUST use `src/services/`. NEVER call fetch/axios directly in components.
  - SWR_CACHE: Centralized keys MUST be used from `src/services/swr-keys.ts`. NO inline keys.
  - AUTHENTICATION: Client-side strictly. Flow: Login -> JWT to Zustand/LocalStorage -> Axios Interceptor -> `<AuthGuard />` protects layouts.

COMMANDS:
  - INIT: `pnpm install`
  - DEV: `pnpm dev` (http://localhost:3000)
  - BUILD: `pnpm build` (Generates static files to `out/` directory)
<!-- END:project-readme -->