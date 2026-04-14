import { test, expect } from '@playwright/test';

test.describe('Participated Tab', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/participated');
    await expect(page).toHaveURL(/\/login/);
  });
});
