import { test, expect } from '@playwright/test';

test.describe('Edit Poll Flow', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/polls/00000000-0000-0000-0000-000000000000/edit');
    await expect(page).toHaveURL(/\/login/);
  });
});
