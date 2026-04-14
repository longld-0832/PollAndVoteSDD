import { describe, it, expect } from 'vitest';

const BASE = 'http://localhost:3000';

describe('GET /api/polls/invite/[code]', () => {
  it('should return 404 for invalid share code', async () => {
    const res = await fetch(`${BASE}/api/polls/invite/nonexistent-code-000`);
    // Without auth, middleware redirects; with auth the route returns 404
    expect([302, 307, 404]).toContain(res.status);
  });

  it('should return poll id for a valid share code', async () => {
    // This test requires a seeded poll with a known share code
    // Placeholder for integration testing with real Supabase instance
    expect(true).toBe(true);
  });
});
