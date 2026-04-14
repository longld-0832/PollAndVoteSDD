<!--
  Sync Impact Report
  ==================
  Version change: N/A → 1.0.0 (initial ratification)
  Added principles:
    - I. API-First Design
    - II. Data Integrity
    - III. Real-Time Communication
    - IV. Security & Access Control
    - V. Test-First Development
    - VI. Simplicity & YAGNI
  Added sections:
    - Technical Constraints
    - Development Workflow
  Templates status:
    - .specify/templates/plan-template.md ✅ compatible
    - .specify/templates/spec-template.md ✅ compatible
    - .specify/templates/tasks-template.md ✅ compatible
  Follow-up TODOs: none
-->

# PollAndVoting Constitution

## Core Principles

### I. API-First Design

- All features MUST be exposed through a well-defined RESTful API
  before any UI is built.
- API contracts (request/response schemas, status codes, error
  formats) MUST be documented and versioned.
- Frontend and backend MUST communicate exclusively through the
  defined API — no direct database access from client code.

### II. Data Integrity

- Each user MUST be allowed at most one vote per poll; the system
  MUST enforce this at the database level with a unique constraint.
- Poll deadlines MUST be enforced server-side; votes received after
  the deadline MUST be rejected with a clear error.
- Poll options and question text MUST NOT be editable after the
  first vote has been cast.
- All vote operations MUST be atomic — partial writes are
  unacceptable.

### III. Real-Time Communication

- Vote tallies MUST be pushed to connected clients in real time
  using WebSocket or Server-Sent Events (SSE).
- The poll owner MUST be able to configure result visibility:
  live (visible to voters during voting), hidden (revealed only
  after deadline), or owner-only.
- Clients that lose connection MUST receive the latest state upon
  reconnection, not a stale snapshot.

### IV. Security & Access Control

- Poll participation links/codes MUST be cryptographically
  unpredictable (minimum 128 bits of entropy).
- Authentication MUST be required for poll creation; anonymous
  voting is permitted only when the poll owner explicitly enables
  it.
- All user input MUST be validated and sanitized at the API
  boundary to prevent injection attacks (SQL, XSS, etc.).
- Rate limiting MUST be applied to vote submission and poll
  creation endpoints.

### V. Test-First Development

- Every user story MUST have acceptance tests written before
  implementation begins; tests MUST fail first (Red-Green-Refactor).
- Integration tests MUST cover: poll lifecycle (create → vote →
  close), deadline enforcement, real-time result push, and
  duplicate-vote rejection.
- Contract tests MUST be written for every public API endpoint.

### VI. Simplicity & YAGNI

- Start with the simplest implementation that satisfies the
  requirements; do not add features speculatively.
- Prefer standard library and well-maintained dependencies over
  custom solutions.
- Complexity MUST be justified in writing (PR description or
  design doc) before being merged.

## Technical Constraints

- **Backend**: RESTful API server; language/framework to be
  decided during planning (e.g., Node.js/Express, Python/FastAPI,
  Go/Gin).
- **Database**: Relational database (PostgreSQL preferred) for
  ACID guarantees on vote integrity.
- **Real-Time**: WebSocket or SSE for live result streaming.
- **Deployment**: Containerized (Docker); CI/CD pipeline MUST run
  all tests before deployment.
- **Performance**: Poll result queries MUST respond within 200 ms
  at p95 for polls with up to 10,000 votes.
- **Scalability**: Design MUST support horizontal scaling of the
  API layer behind a load balancer.

## Development Workflow

- All changes MUST go through a pull request with at least one
  reviewer approval before merging.
- Feature branches MUST follow the naming convention
  `###-feature-name` (numeric prefix + kebab-case description).
- Every PR MUST pass linting, unit tests, integration tests, and
  contract tests in CI before merge is permitted.
- Commit messages MUST follow Conventional Commits format
  (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Database migrations MUST be versioned, reversible, and reviewed
  as part of the PR.

## Governance

- This constitution supersedes all other project practices and
  ad-hoc decisions. Conflicts MUST be resolved in favor of the
  constitution.
- Amendments require: (1) a written proposal describing the
  change, (2) review and approval by at least one other
  contributor, and (3) a version bump following SemVer rules
  (MAJOR for principle removal/redefinition, MINOR for additions,
  PATCH for clarifications).
- All PRs and code reviews MUST verify compliance with the
  principles above; non-compliance MUST be flagged and resolved
  before merge.

**Version**: 1.0.0 | **Ratified**: 2026-04-14 | **Last Amended**: 2026-04-14
