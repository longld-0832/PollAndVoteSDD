# Quickstart: Poll & Voting Application

**Feature**: `001-poll-voting-app`  
**Date**: 2026-04-14

## Prerequisites

- Node.js 18+ (LTS)
- npm or pnpm
- Supabase account (free tier sufficient)
- Git

## 1. Clone & Install

```bash
git clone <repo-url>
cd PollAndVoting
npm install
```

## 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy the project URL and anon key from Settings → API
3. Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

4. Run database migrations:

```bash
npx supabase db push
```

5. Enable Realtime for the `votes` table:
   - Supabase Dashboard → Database → Replication
   - Enable replication for `votes` table

## 3. MCP Server Setup (Context7)

Add to your VS Code `.vscode/mcp.json` (or global MCP config):

```json
{
  "servers": {
    "context7": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@upstreamapi/context7-mcp"]
    }
  }
}
```

Usage: Ask Copilot to query Context7 for Next.js, Supabase, or any library docs during development.

## 4. Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 5. Run Tests

```bash
# Unit & integration tests
npm run test

# E2E tests (requires dev server running)
npm run test:e2e
```

## 6. Deploy

### Vercel (recommended)

```bash
npx vercel
```

### Cloudflare Workers

```bash
npx @cloudflare/next-on-pages
npx wrangler pages deploy .vercel/output/static
```

## Key Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run test` | Run Vitest tests |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run lint` | Run ESLint |
| `npm run type-check` | TypeScript type checking |
| `npx supabase db push` | Apply database migrations |
| `npx supabase gen types typescript` | Generate TypeScript types from DB schema |
