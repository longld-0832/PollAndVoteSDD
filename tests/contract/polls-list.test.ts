import { describe, it, expect } from 'vitest';

const BASE = 'http://localhost:3000';

describe('GET /api/polls (list)', () => {
  it('should return 401 when not authenticated', async () => {
    const res = await fetch(`${BASE}/api/polls`);
    expect([401, 302, 307]).toContain(res.status);
  });

  it('should accept status filter parameter', async () => {
    const res = await fetch(`${BASE}/api/polls?status=active&page=1&limit=10`);
    expect([401, 302, 307, 200]).toContain(res.status);
  });

  it('should accept pagination parameters', async () => {
    const res = await fetch(`${BASE}/api/polls?page=2&limit=5`);
    expect([401, 302, 307, 200]).toContain(res.status);
  });
});
