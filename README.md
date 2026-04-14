# Poll & Voting

A real-time poll and voting application built with Next.js 14 (App Router), TypeScript, and Supabase.

## Features

- **Email Registration & Login** — Supabase Auth with email/password
- **Create Polls** — Add question, options (2-20), deadline, and visibility settings
- **Share Polls** — Generate unique invite links for participants
- **Cast Votes** — One vote per user per poll, with duplicate and late vote prevention
- **My Polls Dashboard** — View and manage created polls with status filters
- **Participated Tab** — See polls you've voted on
- **Edit Polls** — Modify polls before any votes are cast
- **Real-Time Results** — Live vote count updates via Supabase Realtime

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript 5.x (strict mode)
- **Database**: PostgreSQL via Supabase
- **Auth**: Supabase Auth (email/password)
- **Realtime**: Supabase Realtime (postgres_changes)
- **Validation**: Zod
- **Styling**: Tailwind CSS
- **Testing**: Vitest (unit/integration), Playwright (E2E)

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Copy the environment template and fill in your Supabase credentials:
   ```bash
   cp .env.local.example .env.local
   ```

3. Run the database migrations against your Supabase project:
   ```bash
   # Apply migrations in order via the Supabase dashboard SQL Editor
   # or using the Supabase CLI:
   supabase db push
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

### Testing

```bash
# Unit and integration tests
npm test

# E2E tests (requires dev server running)
npx playwright test
```

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login, signup pages & actions
│   ├── (dashboard)/     # My Polls, Participated tabs
│   ├── api/             # API route handlers
│   ├── polls/           # Poll pages (create, vote, edit, results)
│   └── layout.tsx       # Root layout
├── components/
│   ├── auth/            # Auth form components
│   ├── polls/           # Poll-related components
│   └── ui/              # Shared UI components
├── lib/
│   ├── supabase/        # Supabase client factories
│   ├── hooks/           # React hooks (realtime)
│   ├── validations/     # Zod schemas
│   ├── api-response.ts  # API response helpers
│   └── utils.ts         # Utility functions
├── types/               # TypeScript type definitions
└── middleware.ts         # Auth guard & rate limiting
supabase/
├── migrations/          # SQL migration files
└── seed.sql             # Development seed data
tests/
├── contract/            # API contract tests
├── e2e/                 # Playwright E2E tests
├── integration/         # Integration tests
└── unit/                # Unit tests
```

## Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy

### Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key |
| `NEXT_PUBLIC_SITE_URL` | Production site URL (for auth redirects) |

## License

MIT
