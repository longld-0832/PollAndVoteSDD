import { test, expect } from '@playwright/test';

test.describe('Sign Up Flow', () => {
  test('should show sign-up form with email and password fields', async ({ page }) => {
    await page.goto('/signup');
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign up/i })).toBeVisible();
  });

  test('should show validation error for empty fields', async ({ page }) => {
    await page.goto('/signup');
    await page.getByRole('button', { name: /sign up/i }).click();
    await expect(page.getByText(/email/i)).toBeVisible();
  });

  test('should show link to login page', async ({ page }) => {
    await page.goto('/signup');
    await expect(page.getByRole('link', { name: /log in/i })).toBeVisible();
  });
});
