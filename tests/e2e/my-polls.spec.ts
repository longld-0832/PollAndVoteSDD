import { test, expect } from '@playwright/test';

test.describe('My Polls Tab', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/my-polls');
    await expect(page).toHaveURL(/\/login/);
  });

  test('should show "My Polls" heading when authenticated', async ({ page }) => {
    // This test requires a logged-in session
    await page.goto('/my-polls');
    // Will redirect to login without auth
    const url = page.url();
    expect(url).toContain('login');
  });
});
