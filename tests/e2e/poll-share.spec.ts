import { test, expect } from '@playwright/test';

test.describe('Share Link Flow', () => {
  test('should redirect unauthenticated user to login when opening share link', async ({ page }) => {
    await page.goto('/polls/invite/test-share-code');
    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/);
  });

  test('should preserve share link URL for redirect after login', async ({ page }) => {
    await page.goto('/polls/invite/test-share-code');
    const url = page.url();
    expect(url).toContain('redirectTo');
  });
});
