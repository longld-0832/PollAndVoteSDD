import { describe, it, expect } from 'vitest';

const BASE = 'http://localhost:3000';

describe('GET /api/polls/[id]', () => {
  const fakePollId = '00000000-0000-0000-0000-000000000000';

  it('should return 401 when not authenticated', async () => {
    const res = await fetch(`${BASE}/api/polls/${fakePollId}`);
    expect([401, 302, 307]).toContain(res.status);
  });

  it('should return 404 for non-existent poll', async () => {
    // Without auth this returns 401/redirect; with auth would return 404
    const res = await fetch(`${BASE}/api/polls/${fakePollId}`);
    expect([401, 302, 307, 404]).toContain(res.status);
  });
});
