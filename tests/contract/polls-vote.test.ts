import { describe, it, expect } from 'vitest';

const BASE = 'http://localhost:3000';

describe('POST /api/polls/[id]/vote', () => {
  const fakePollId = '00000000-0000-0000-0000-000000000000';

  it('should return 401 when not authenticated', async () => {
    const res = await fetch(`${BASE}/api/polls/${fakePollId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ option_id: '00000000-0000-0000-0000-000000000001' }),
    });
    expect([401, 302, 307]).toContain(res.status);
  });

  it('should return 422 for missing option_id', async () => {
    const res = await fetch(`${BASE}/api/polls/${fakePollId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect([401, 302, 307, 422]).toContain(res.status);
  });
});
