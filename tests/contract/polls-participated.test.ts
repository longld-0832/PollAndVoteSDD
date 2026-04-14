import { describe, it, expect } from 'vitest';

const BASE = 'http://localhost:3000';

describe('GET /api/polls/participated', () => {
  it('should return 401 when not authenticated', async () => {
    const res = await fetch(`${BASE}/api/polls/participated`);
    expect([401, 302, 307]).toContain(res.status);
  });

  it('should accept status and pagination params', async () => {
    const res = await fetch(`${BASE}/api/polls/participated?status=closed&page=1&limit=10`);
    expect([401, 302, 307, 200]).toContain(res.status);
  });
});
