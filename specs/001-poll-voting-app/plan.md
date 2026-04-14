# Implementation Plan: Poll & Voting Application

**Branch**: `001-poll-voting-app` | **Date**: 2026-04-14 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-poll-voting-app/spec.md`

## Summary

A full-stack poll and voting web application built with Next.js (App Router), TypeScript, and Supabase. Users register/login via email, create polls with questions, options, and deadlines, share them via unique links, and vote once per poll. The home page provides two tabs (created polls and participated polls) with real-time result streaming via Supabase Realtime. Deployable to Cloudflare Workers or Vercel.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode)  
**Primary Dependencies**: Next.js 14+ (App Router), @supabase/supabase-js, @supabase/ssr  
**Storage**: Supabase (PostgreSQL) with Row Level Security (RLS)  
**Testing**: Vitest (unit/integration), Playwright (E2E/contract)  
**Target Platform**: Edge runtime (Cloudflare Workers or Vercel Edge Functions) + Node.js runtime fallback  
**Project Type**: web-service (full-stack Next.js application)  
**Performance Goals**: Poll result queries < 200ms p95 for polls with up to 10,000 votes  
**Constraints**: Edge-runtime compatible (Web Standard APIs only), no Node.js-specific APIs in edge routes  
**Scale/Scope**: 500 concurrent voters per poll, ~8 pages/screens, 5 database tables

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. API-First Design | ✅ PASS | Next.js Route Handlers serve as RESTful API; frontend uses only API routes, no direct DB access from client |
| II. Data Integrity | ✅ PASS | Supabase PostgreSQL with unique constraint on (voter_id, poll_id); server-side deadline enforcement in Route Handlers |
| III. Real-Time Communication | ✅ PASS | Supabase Realtime (Postgres Changes) for live vote tallies; reconnection handled by supabase-js SDK |
| IV. Security & Access Control | ✅ PASS | Supabase Auth for email/password; RLS policies enforce access; share codes via `crypto.randomUUID()` (128-bit); input validation at API boundary |
| V. Test-First Development | ✅ PASS | Vitest for unit/integration tests; Playwright for E2E; contract tests for all API endpoints |
| VI. Simplicity & YAGNI | ✅ PASS | Single Next.js project (no monorepo); Supabase handles auth + DB + realtime — minimal custom infrastructure |

**Gate Result**: ALL PASS — proceed to Phase 0.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth route group (no layout nesting)
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (dashboard)/              # Authenticated route group
│   │   ├── layout.tsx            # Shared dashboard layout (tabs, nav)
│   │   ├── page.tsx              # Home page (redirect to my-polls)
│   │   ├── my-polls/page.tsx     # "My Polls" tab
│   │   └── participated/page.tsx # "Participated" tab
│   ├── polls/
│   │   ├── create/page.tsx       # Create poll form
│   │   ├── [id]/
│   │   │   ├── page.tsx          # Poll results (real-time)
│   │   │   ├── edit/page.tsx     # Edit poll form
│   │   │   └── vote/page.tsx     # Voting page (share link target)
│   │   └── invite/[code]/page.tsx # Share code redirect
│   ├── api/                      # Route Handlers (REST API)
│   │   ├── polls/
│   │   │   ├── route.ts          # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       ├── route.ts      # GET, PUT, DELETE
│   │   │       └── vote/route.ts # POST (cast vote)
│   │   └── auth/
│   │       └── callback/route.ts # Supabase auth callback
│   ├── layout.tsx                # Root layout
│   └── globals.css
├── components/                   # Shared UI components
│   ├── ui/                       # Generic UI primitives
│   ├── polls/                    # Poll-specific components
│   └── auth/                     # Auth forms
├── lib/                          # Shared utilities
│   ├── supabase/
│   │   ├── client.ts             # Browser Supabase client
│   │   ├── server.ts             # Server Supabase client
│   │   └── middleware.ts         # Auth middleware helper
│   ├── validations/              # Zod schemas
│   └── utils.ts                  # Shared helpers
├── types/                        # TypeScript type definitions
│   └── database.ts               # Supabase generated types
└── middleware.ts                  # Next.js middleware (auth guard)

supabase/
├── migrations/                   # SQL migration files
│   ├── 001_create_polls.sql
│   ├── 002_create_options.sql
│   ├── 003_create_votes.sql
│   └── 004_rls_policies.sql
└── seed.sql                      # Development seed data

tests/
├── unit/                         # Vitest unit tests
├── integration/                  # Vitest integration tests
├── e2e/                          # Playwright E2E tests
└── contract/                     # API contract tests

.mcp/                             # MCP Server configuration
└── context7.json                 # Context7 MCP config
```

**Structure Decision**: Single Next.js project with App Router. No separate backend — Next.js Route Handlers serve as the API layer. Supabase provides database, auth, and realtime as managed services. This aligns with Constitution Principle VI (Simplicity) and keeps the project deployable to both Cloudflare Workers and Vercel without infrastructure changes.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations detected. All principles pass pre- and post-design.

## Constitution Re-Check (Post Phase 1 Design)

| Principle | Status | Post-Design Notes |
|-----------|--------|-------------------|
| I. API-First Design | ✅ PASS | 7 REST endpoints documented in contracts/api.md; all UI pages consume API exclusively |
| II. Data Integrity | ✅ PASS | UNIQUE(poll_id, voter_id) constraint in data-model.md; deadline enforcement in vote Route Handler |
| III. Real-Time Communication | ✅ PASS | Realtime contract defined (channel `poll-{id}`, INSERT on votes table); reconnection → full state refetch |
| IV. Security & Access Control | ✅ PASS | 8 RLS policies defined in data-model.md; Zod validation at API boundary; share_code via crypto.randomUUID() |
| V. Test-First Development | ✅ PASS | Test structure defined (tests/unit, integration, e2e, contract); Vitest + Playwright in quickstart.md |
| VI. Simplicity & YAGNI | ✅ PASS | Single project, 5 tables, 7 endpoints — minimal surface area for the feature set |

**Post-Design Gate Result**: ALL PASS — ready for `/speckit.tasks`.
