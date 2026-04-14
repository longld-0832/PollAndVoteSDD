import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test('should show login form with email and password fields', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: /log in/i })).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('nonexistent@example.com');
    await page.getByLabel('Password').fill('wrongpassword1');
    await page.getByRole('button', { name: /log in/i }).click();
    await expect(page.getByText(/invalid/i)).toBeVisible();
  });

  test('should show link to sign-up page', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('link', { name: /sign up/i })).toBeVisible();
  });
});
