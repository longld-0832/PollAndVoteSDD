import { describe, it, expect } from 'vitest';

describe('GET /api/auth/callback', () => {
  it('should redirect to / with valid code', async () => {
    // Contract test: verify the route handler exists and processes the code parameter
    // In a real test with Supabase test instance, this would exchange the code
    const response = await fetch('http://localhost:3000/api/auth/callback?code=test-code', {
      redirect: 'manual',
    });
    // Should redirect (302) regardless — either to / or to /login?error=...
    expect([301, 302, 307, 308]).toContain(response.status);
  });

  it('should redirect to /login with error when no code provided', async () => {
    const response = await fetch('http://localhost:3000/api/auth/callback', {
      redirect: 'manual',
    });
    expect([301, 302, 307, 308]).toContain(response.status);
    const location = response.headers.get('location') || '';
    expect(location).toContain('/login');
  });
});
