# Research: Poll & Voting Application

**Feature**: `001-poll-voting-app`  
**Date**: 2026-04-14  
**Source**: Context7 MCP (Next.js, Supabase docs), spec.md, constitution.md

## R1: Next.js App Router + Edge Runtime

**Decision**: Use Next.js App Router with Route Handlers for the API layer and Server Actions for form mutations.

**Rationale**:
- App Router is the recommended approach for new Next.js projects (docs confirm).
- Route Handlers use standard Web Request/Response APIs — fully compatible with both Cloudflare Workers (edge runtime) and Vercel.
- Server Actions allow direct server-side form handling (`'use server'` directive) without manual API routes for mutations, reducing boilerplate.
- Edge runtime support requires only Web Standard APIs — no Node.js-specific modules.

**Alternatives considered**:
- Pages Router: Legacy approach; App Router is the documented default.
- Separate Express/Fastify backend: Adds deployment complexity; unnecessary when Next.js Route Handlers suffice.

**Key patterns** (from Context7):
- Route Handler: `export async function GET(request: Request) {}` in `app/api/*/route.ts`
- Server Action: `async function createPoll(formData: FormData) { 'use server' }` in page components
- Auth check: Call `auth()` at the top of every Server Action / Route Handler

---

## R2: Supabase Auth with @supabase/ssr

**Decision**: Use `@supabase/ssr` package for cookie-based session management in Next.js App Router.

**Rationale**:
- `@supabase/ssr` is the official package for server-side auth in Next.js (replaces deprecated `@supabase/auth-helpers-nextjs`).
- Cookie-based sessions work with both edge runtime and Node.js runtime.
- Supabase Auth provides built-in email/password sign-up, login, email verification — no custom auth code needed.

**Alternatives considered**:
- NextAuth.js: Requires additional adapter configuration; Supabase Auth is already integrated.
- Custom JWT: More code to maintain; Supabase handles token refresh and session management.

**Key patterns** (from Context7):
- Two client factories: `createBrowserClient()` for client components, `createServerClient()` for server components / Route Handlers / middleware.
- Middleware MUST call `supabase.auth.getUser()` immediately after `createServerClient()` — critical for session refresh.
- Middleware MUST return the `supabaseResponse` object unchanged to prevent session desync.
- Auth callback route at `/api/auth/callback` handles email verification redirects.

---

## R3: Supabase Realtime for Live Vote Results

**Decision**: Use Supabase Realtime `postgres_changes` to subscribe to INSERT events on the `votes` table, filtered by `poll_id`.

**Rationale**:
- Built into Supabase — no additional WebSocket server or infrastructure needed.
- Supports filtering by column value (`filter: 'poll_id=eq.{id}'`), so clients only receive events for the poll they're viewing.
- Works with `'use client'` components via the browser Supabase client.
- Reconnection handling is built into the supabase-js SDK.

**Alternatives considered**:
- Server-Sent Events (SSE) from Route Handlers: Requires long-lived connections; not supported on Cloudflare Workers edge runtime.
- Polling with setInterval: Violates Constitution Principle III (real-time communication) and FR-026.
- Supabase Broadcast with trigger function: More complex; `postgres_changes` is sufficient for vote counts.

**Key pattern** (from Context7):
```typescript
const channel = supabase
  .channel(`poll-${pollId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'votes',
    filter: `poll_id=eq.${pollId}`,
  }, (payload) => {
    // Update vote counts in UI
  })
  .subscribe()
```

---

## R4: Row Level Security (RLS) for Data Access

**Decision**: Use Supabase RLS policies to enforce access control at the database level.

**Rationale**:
- Constitution Principle IV requires access control; RLS enforces it at the data layer regardless of how data is accessed.
- Prevents accidental data leaks even if API code has bugs.
- Supabase RLS policies use `auth.uid()` to identify the current user automatically from the session.

**Alternatives considered**:
- Application-level access control only: Fragile; a missed check in one Route Handler could expose data.
- Both RLS + application checks: Defense in depth — use RLS as the baseline, add application checks for business logic that RLS can't express.

**Key policies needed**:
- Polls: Owner can CRUD; anyone with share code can SELECT (read).
- Options: Same as parent poll.
- Votes: User can INSERT their own vote; SELECT for poll participants (depending on visibility config).
- Unique constraint on `(voter_id, poll_id)` enforces one-vote-per-user at DB level.

---

## R5: Deployment Strategy (Cloudflare Workers vs Vercel)

**Decision**: Design for Vercel as primary deployment target with Cloudflare Workers as secondary. Use `next.config.js` edge runtime declaration per route.

**Rationale**:
- Vercel provides native Next.js support with zero configuration.
- Cloudflare Workers via `@cloudflare/next-on-pages` supports Next.js App Router on edge.
- Both platforms support Web Standard APIs (Request, Response, fetch, crypto).
- Edge runtime can be declared per-route: `export const runtime = 'edge'` in route files.

**Constraints for edge compatibility**:
- No `fs`, `path`, `child_process`, or other Node.js built-in modules in edge routes.
- Use `crypto.randomUUID()` (Web Crypto API) for share code generation.
- Supabase client uses `fetch` internally — fully edge-compatible.

**Alternatives considered**:
- Node.js runtime only: Limits Cloudflare Workers deployment.
- Cloudflare-specific bindings (D1, KV): Vendor lock-in; Supabase provides a portable database layer.

---

## R6: Testing Strategy

**Decision**: Vitest for unit/integration tests, Playwright for E2E tests.

**Rationale**:
- Vitest is fast, TypeScript-native, and Jest-compatible — minimal configuration for Next.js.
- Playwright provides cross-browser E2E testing with built-in waiting/retry logic.
- Contract tests can be written as Vitest integration tests that call Route Handlers directly.

**Alternatives considered**:
- Jest: Slower than Vitest; requires more configuration for ESM/TypeScript.
- Cypress: Heavier; Playwright has better performance and parallel execution support.

---

## R7: Form Validation

**Decision**: Use Zod for schema validation on both client and server.

**Rationale**:
- Zod schemas can be shared between client-side form validation and server-side Route Handler / Server Action validation.
- TypeScript-first with automatic type inference.
- Edge-runtime compatible (pure JavaScript, no Node.js dependencies).

**Alternatives considered**:
- Yup: Less TypeScript integration; Zod provides better type inference.
- Manual validation: Error-prone; violates Constitution Principle VI (use well-maintained dependencies).

---

## R8: MCP Server Configuration

**Decision**: Configure Context7 MCP Server for development documentation lookups.

**Rationale**:
- Context7 provides up-to-date library documentation for Next.js, Supabase, and other dependencies.
- Helps developers get accurate API references during implementation without leaving the IDE.
- Satisfies spec requirement: "At least one MCP Server MUST be configured and used during development."

**Configuration**: Store in `.mcp/context7.json` or VS Code MCP settings.
