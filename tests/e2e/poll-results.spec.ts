import { test, expect } from '@playwright/test';

test.describe('Real-Time Results', () => {
  test('should redirect to login when viewing poll results without auth', async ({ page }) => {
    await page.goto('/polls/00000000-0000-0000-0000-000000000000');
    await expect(page).toHaveURL(/\/login/);
  });
});
