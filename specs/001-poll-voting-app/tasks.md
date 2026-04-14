# Tasks: Poll & Voting Application

**Input**: Design documents from `/specs/001-poll-voting-app/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/api.md, quickstart.md

**Tests**: Included — constitution mandates Test-First Development (Principle V).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project (Next.js App Router)**: `src/app/`, `src/components/`, `src/lib/`, `tests/`
- Supabase migrations: `supabase/migrations/`
- Types: `src/types/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, dependency installation, and basic configuration

- [x] T001 Initialize Next.js project with TypeScript strict mode and App Router in project root
- [x] T002 Install core dependencies: @supabase/supabase-js, @supabase/ssr, zod in package.json
- [x] T003 [P] Install dev dependencies: vitest, @vitejs/plugin-react, playwright, @testing-library/react in package.json
- [x] T004 [P] Configure TypeScript strict mode in tsconfig.json
- [x] T005 [P] Configure ESLint and Prettier in .eslintrc.json and .prettierrc
- [x] T006 [P] Create environment variables template in .env.local.example with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
- [x] T007 [P] Configure Vitest in vitest.config.ts with path aliases and React plugin
- [x] T008 [P] Configure Playwright in playwright.config.ts with base URL and webServer settings
- [x] T009 [P] Configure MCP Server for Context7 in .vscode/mcp.json
- [x] T010 Create directory structure: src/app/, src/components/, src/lib/, src/types/, tests/, supabase/migrations/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T011 Create Supabase browser client factory in src/lib/supabase/client.ts using createBrowserClient from @supabase/ssr
- [x] T012 Create Supabase server client factory in src/lib/supabase/server.ts using createServerClient from @supabase/ssr with cookie handling
- [x] T013 Implement Next.js middleware for auth session refresh in src/middleware.ts with Supabase getUser() call and route protection
- [x] T014 Create root layout with Supabase provider in src/app/layout.tsx
- [x] T015 Create Supabase database migration for polls table in supabase/migrations/001_create_polls.sql per data-model.md
- [x] T016 Create Supabase database migration for options table in supabase/migrations/002_create_options.sql per data-model.md
- [x] T017 Create Supabase database migration for votes table with UNIQUE(poll_id, voter_id) constraint in supabase/migrations/003_create_votes.sql per data-model.md
- [x] T018 Create RLS policies for polls, options, and votes tables in supabase/migrations/004_rls_policies.sql per data-model.md
- [x] T019 Create indexes migration for performance in supabase/migrations/005_create_indexes.sql per data-model.md
- [x] T020 Generate TypeScript types from Supabase schema in src/types/database.ts
- [x] T021 [P] Create common API response helpers (success/error format) in src/lib/api-response.ts per contracts/api.md
- [x] T022 [P] Create Zod validation schema for poll creation/update in src/lib/validations/poll.ts (question, deadline, visibility, options)
- [x] T023 [P] Create Zod validation schema for vote submission in src/lib/validations/vote.ts (option_id)
- [x] T024 [P] Create shared utility functions (generateShareCode, formatDeadline) in src/lib/utils.ts
- [x] T025 [P] Create global styles and CSS variables in src/app/globals.css

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Email Registration & Login (Priority: P1) 🎯 MVP

**Goal**: Users can register with email/password and log in to access the application.

**Independent Test**: Register a new account, log in, verify redirect to home page, log out.

### Tests for User Story 1

- [x] T026 [P] [US1] Write E2E test for sign-up flow in tests/e2e/auth-signup.spec.ts
- [x] T027 [P] [US1] Write E2E test for login flow in tests/e2e/auth-login.spec.ts
- [x] T028 [P] [US1] Write contract test for GET /api/auth/callback in tests/contract/auth-callback.test.ts

### Implementation for User Story 1

- [x] T029 [P] [US1] Create sign-up form component in src/components/auth/signup-form.tsx with email, password fields and validation
- [x] T030 [P] [US1] Create login form component in src/components/auth/login-form.tsx with email, password fields and error handling
- [x] T031 [US1] Create sign-up page in src/app/(auth)/signup/page.tsx using SignupForm component
- [x] T032 [US1] Create login page in src/app/(auth)/login/page.tsx using LoginForm component
- [x] T033 [US1] Create auth callback Route Handler in src/app/api/auth/callback/route.ts for email verification exchange
- [x] T034 [US1] Add sign-up Server Action using Supabase auth.signUp() with email/password in src/app/(auth)/signup/actions.ts
- [x] T035 [US1] Add login Server Action using Supabase auth.signInWithPassword() in src/app/(auth)/login/actions.ts
- [x] T036 [US1] Add logout Server Action using Supabase auth.signOut() in src/app/(auth)/logout/actions.ts
- [x] T037 [US1] Update middleware.ts to redirect unauthenticated users to /login and authenticated users away from /login and /signup

**Checkpoint**: User can register, log in, and be redirected to the authenticated home page

---

## Phase 4: User Story 2 — Create a Poll/Vote (Priority: P1)

**Goal**: Authenticated users can create a poll with question, options, deadline and receive a share link.

**Independent Test**: Log in, create a poll with 3 options and a future deadline, verify share link is generated.

### Tests for User Story 2

- [x] T038 [P] [US2] Write contract test for POST /api/polls in tests/contract/polls-create.test.ts (valid create, validation errors, auth required)
- [x] T039 [P] [US2] Write unit test for poll Zod validation schema in tests/unit/validations-poll.test.ts

### Implementation for User Story 2

- [x] T040 [US2] Create POST /api/polls Route Handler in src/app/api/polls/route.ts with auth check, Zod validation, Supabase insert, and share_code generation
- [x] T041 [P] [US2] Create poll creation form component in src/components/polls/poll-form.tsx with question input, dynamic options list, deadline picker, visibility toggle
- [x] T042 [P] [US2] Create option input row component in src/components/polls/option-input.tsx with add/remove buttons and display order
- [x] T043 [US2] Create poll creation page in src/app/polls/create/page.tsx using PollForm with Server Action to call POST /api/polls
- [x] T044 [US2] Create share link display component in src/components/polls/share-link.tsx with copy-to-clipboard button

**Checkpoint**: User can create a poll and see a generated share link

---

## Phase 5: User Story 3 — Share & Invite Participants (Priority: P1)

**Goal**: Share links resolve correctly, redirecting recipients to the voting page after authentication.

**Independent Test**: Open a share link in incognito, get redirected to login, log in, arrive at voting page.

### Tests for User Story 3

- [x] T045 [P] [US3] Write contract test for GET /api/polls/invite/[code] in tests/contract/polls-invite.test.ts (valid code, invalid code, closed poll)
- [x] T046 [P] [US3] Write E2E test for share link flow in tests/e2e/poll-share.spec.ts

### Implementation for User Story 3

- [x] T047 [US3] Create GET handler for share code resolution in src/app/api/polls/invite/[code]/route.ts that looks up poll by share_code
- [x] T048 [US3] Create invite redirect page in src/app/polls/invite/[code]/page.tsx that resolves share code and redirects to /polls/[id]/vote
- [x] T049 [US3] Update middleware.ts to preserve redirect URL (/polls/invite/[code]) after login for unauthenticated users

**Checkpoint**: Share links work end-to-end, including login redirect flow

---

## Phase 6: User Story 4 — Cast a Vote (Priority: P1)

**Goal**: Participants can view a poll and submit exactly one vote; duplicate and late votes are rejected.

**Independent Test**: Open a poll via share link, select an option, vote, verify cannot vote again.

### Tests for User Story 4

- [x] T050 [P] [US4] Write contract test for POST /api/polls/[id]/vote in tests/contract/polls-vote.test.ts (valid vote, duplicate vote 409, closed poll 410, invalid option 422)
- [x] T051 [P] [US4] Write contract test for GET /api/polls/[id] in tests/contract/polls-detail.test.ts (owner view, participant view, visibility rules)

### Implementation for User Story 4

- [x] T052 [US4] Create GET /api/polls/[id] Route Handler in src/app/api/polls/[id]/route.ts with auth check, vote count aggregation, visibility logic, and user_vote detection
- [x] T053 [US4] Create POST /api/polls/[id]/vote Route Handler in src/app/api/polls/[id]/vote/route.ts with auth check, deadline check, duplicate vote check, Zod validation
- [x] T054 [P] [US4] Create voting page component in src/components/polls/vote-form.tsx with poll question display, radio options, submit button, already-voted state
- [x] T055 [US4] Create voting page in src/app/polls/[id]/vote/page.tsx that fetches poll data and renders VoteForm
- [x] T056 [US4] Create vote confirmation component in src/components/polls/vote-confirmation.tsx showing selected option and "already voted" message

**Checkpoint**: Full poll lifecycle works — create poll, share link, vote. US1-US4 form the MVP.

---

## Phase 7: User Story 5 — Home Page: My Polls Tab (Priority: P2)

**Goal**: Authenticated users see a dashboard with their created polls, status indicators, and navigation to create/edit/results.

**Independent Test**: Log in, view "My Polls" tab with created polls, verify status and action buttons.

### Tests for User Story 5

- [x] T057 [P] [US5] Write contract test for GET /api/polls (list) in tests/contract/polls-list.test.ts (pagination, status filter, auth required)
- [x] T058 [P] [US5] Write E2E test for My Polls tab in tests/e2e/my-polls.spec.ts

### Implementation for User Story 5

- [x] T059 [US5] Create GET /api/polls list Route Handler in src/app/api/polls/route.ts with auth check, pagination, status filter, vote count aggregation
- [x] T060 [US5] Create dashboard layout with tab navigation in src/app/(dashboard)/layout.tsx with "My Polls" and "Participated" tabs
- [x] T061 [P] [US5] Create poll list item component in src/components/polls/poll-list-item.tsx with question, deadline, status badge, vote count, edit button
- [x] T062 [US5] Create My Polls page in src/app/(dashboard)/my-polls/page.tsx fetching polls from GET /api/polls and rendering list
- [x] T063 [US5] Create home page redirect in src/app/(dashboard)/page.tsx to redirect to /my-polls

**Checkpoint**: Dashboard shows user's polls with correct status and navigation

---

## Phase 8: User Story 6 — Home Page: Participated Tab (Priority: P2)

**Goal**: Users see polls they've voted on with status indicators; closed polls are clickable for results, active polls are disabled.

**Independent Test**: Vote on polls, view "Participated" tab, verify status badges and clickability.

### Tests for User Story 6

- [x] T064 [P] [US6] Write contract test for GET /api/polls/participated in tests/contract/polls-participated.test.ts (pagination, status filter, user vote info)
- [x] T065 [P] [US6] Write E2E test for Participated tab in tests/e2e/participated.spec.ts

### Implementation for User Story 6

- [x] T066 [US6] Create GET /api/polls/participated Route Handler in src/app/api/polls/participated/route.ts with auth check, pagination, status filter, user vote join
- [x] T067 [P] [US6] Create participated poll list item component in src/components/polls/participated-poll-item.tsx with status badge, disabled state for active polls, clickable for closed
- [x] T068 [US6] Create Participated page in src/app/(dashboard)/participated/page.tsx fetching from GET /api/polls/participated

**Checkpoint**: Both dashboard tabs fully functional

---

## Phase 9: User Story 7 — Edit Poll/Vote (Priority: P2)

**Goal**: Poll owners can edit question, options, and deadline for polls with zero votes.

**Independent Test**: Create poll, edit it before anyone votes, verify changes saved. Try editing after a vote — verify blocked.

### Tests for User Story 7

- [x] T069 [P] [US7] Write contract test for PUT /api/polls/[id] in tests/contract/polls-update.test.ts (valid update, 409 has votes, 403 not owner, 422 validation)
- [x] T070 [P] [US7] Write E2E test for edit poll flow in tests/e2e/poll-edit.spec.ts

### Implementation for User Story 7

- [x] T071 [US7] Create PUT /api/polls/[id] Route Handler in src/app/api/polls/[id]/route.ts with ownership check, vote count check (reject if > 0), Zod validation, option upsert logic
- [x] T072 [US7] Create edit poll page in src/app/polls/[id]/edit/page.tsx that fetches poll data and renders PollForm in edit mode
- [x] T073 [US7] Update PollForm component in src/components/polls/poll-form.tsx to accept initialData prop for edit mode with pre-filled fields

**Checkpoint**: Poll CRUD is complete (create, read, update). Delete is out of scope for v1.

---

## Phase 10: User Story 8 — Real-Time Results View (Priority: P3)

**Goal**: Poll results page shows live vote counts updating in real time via Supabase Realtime.

**Independent Test**: Open results page for active poll, have another user vote, verify count updates without refresh.

### Tests for User Story 8

- [x] T074 [P] [US8] Write integration test for Supabase Realtime subscription in tests/integration/realtime-votes.test.ts
- [x] T075 [P] [US8] Write E2E test for real-time results in tests/e2e/poll-results.spec.ts

### Implementation for User Story 8

- [x] T076 [P] [US8] Create real-time vote hook in src/lib/hooks/use-realtime-votes.ts using Supabase channel subscription filtered by poll_id
- [x] T077 [P] [US8] Create results bar chart component in src/components/polls/results-chart.tsx with option text, vote count, percentage bar
- [x] T078 [US8] Create poll results page in src/app/polls/[id]/page.tsx with real-time subscription for owners and static results for closed polls
- [x] T079 [US8] Implement visibility logic in results page: hide vote counts for participants when visibility is 'hidden' and poll is active
- [x] T080 [US8] Handle Supabase Realtime reconnection in use-realtime-votes.ts — refetch full poll data via GET /api/polls/[id] on reconnect

**Checkpoint**: Real-time results work. All 8 user stories are complete.

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Final quality improvements, edge cases, and deployment readiness

- [x] T081 Create development seed data in supabase/seed.sql with sample users, polls, options, and votes
- [x] T082 Add deadline auto-close check: update poll status to 'closed' on read if deadline has passed in GET /api/polls/[id] Route Handler
- [x] T083 Add rate limiting middleware for POST /api/polls and POST /api/polls/[id]/vote endpoints in src/middleware.ts
- [x] T084 Add loading states and skeleton UI for poll list pages in src/components/ui/skeleton.tsx
- [x] T085 [P] Add error boundary component for graceful error handling in src/components/ui/error-boundary.tsx
- [x] T086 [P] Add responsive mobile styles to all page components in src/app/globals.css
- [x] T087 Configure next.config.js for edge runtime compatibility and Cloudflare Workers/Vercel deployment
- [x] T088 Create production Dockerfile and/or Vercel configuration in vercel.json
- [x] T089 Write final README.md with project overview, setup instructions (referencing quickstart.md), and deployment guide

**Checkpoint**: Application is production-ready and deployable

---

## Dependencies

```
Phase 1 (Setup)
  └─→ Phase 2 (Foundation)
        └─→ Phase 3 (US1: Auth) 🎯 MVP Start
              └─→ Phase 4 (US2: Create Poll)
                    ├─→ Phase 5 (US3: Share & Invite) ──┐
                    │                                     ├─→ Phase 7 (US5: My Polls Tab) ──┐
                    └─→ Phase 6 (US4: Cast a Vote) ──────┘                                   │
                          │                                                                   │
                          ├─→ Phase 8 (US6: Participated Tab) ─────────────────────────────────┤
                          │                                                                   │
                          └─→ Phase 10 (US8: Real-Time Results)                               │
                                                                                              │
                                                                     Phase 9 (US7: Edit Poll) ┘
                                                                              │
                                                                              └─→ Phase 11 (Polish)
```

## Parallel Execution Opportunities

| Phase | Parallelizable Tasks | Reason |
|-------|---------------------|--------|
| Phase 1 | T003-T009 | Independent config files |
| Phase 2 | T011+T012, T015-T019, T021-T025 | Separate files, no cross-dependency |
| Phase 3 | T026-T028 (tests), T029+T030 (components) | Separate files |
| Phase 4 | T038+T039 (tests), T041+T042 (components) | Separate files |
| Phase 5+6 | US3 and US4 can run in parallel after US2 | Independent stories |
| Phase 7+8 | US5 and US6 can run in parallel after US4 | Independent tabs |
| Phase 10 | T074+T075 (tests), T076+T077 (components) | Separate files |
| Phase 11 | T085+T086 | Independent UI concerns |

## Implementation Strategy

1. **MVP (Phases 1-6)**: Setup + Foundation + US1-US4 = working poll lifecycle (register → create → share → vote)
2. **Dashboard (Phases 7-9)**: US5-US7 = poll management UI with tabs and editing
3. **Enhancement (Phase 10)**: US8 = real-time results for premium experience
4. **Ship (Phase 11)**: Polish, deployment config, documentation

**Suggested MVP scope**: Phases 1-6 (Tasks T001-T056) — delivers a fully functional poll application where users can register, create polls, share links, and vote.
