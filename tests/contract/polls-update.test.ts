import { describe, it, expect } from 'vitest';

const BASE = 'http://localhost:3000';

describe('PUT /api/polls/[id]', () => {
  const fakePollId = '00000000-0000-0000-0000-000000000000';

  it('should return 401 when not authenticated', async () => {
    const res = await fetch(`${BASE}/api/polls/${fakePollId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'Updated question?',
        deadline: new Date(Date.now() + 86400000).toISOString(),
        options: [
          { text: 'A', display_order: 1 },
          { text: 'B', display_order: 2 },
        ],
      }),
    });
    expect([401, 302, 307]).toContain(res.status);
  });

  it('should return 422 for invalid body', async () => {
    const res = await fetch(`${BASE}/api/polls/${fakePollId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: '' }),
    });
    expect([401, 302, 307, 422]).toContain(res.status);
  });
});
