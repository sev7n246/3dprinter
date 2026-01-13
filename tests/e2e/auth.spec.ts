/**
 * Authentication Flow E2E Tests
 *
 * TDD Phase 1: RED - These tests should FAIL initially
 * because the features are not yet implemented.
 */

import { test, expect } from '@playwright/test';
import { TEST_ACCOUNTS, PROTECTED_ROUTES, PUBLIC_ROUTES } from './fixtures';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage to ensure clean state
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test.describe('Protected Route Redirect', () => {
    test('should redirect to login with returnUrl when accessing dashboard without auth', async ({ page }) => {
      // Navigate to protected route without auth
      await page.goto(PROTECTED_ROUTES.dashboard);

      // Should redirect to login page with redirect parameter
      await expect(page).toHaveURL(/\/login\?redirect=.*dashboard/);
    });

    test('should redirect to login with returnUrl when accessing admin without auth', async ({ page }) => {
      // Navigate to admin route without auth
      await page.goto(PROTECTED_ROUTES.admin);

      // Should redirect to login page with redirect parameter
      await expect(page).toHaveURL(/\/login\?redirect=.*admin/);
    });

    test('should redirect back to original page after successful login', async ({ page }) => {
      // Try to access dashboard without auth
      await page.goto(PROTECTED_ROUTES.dashboard);

      // Should be on login page with redirect param
      await expect(page).toHaveURL(/\/login\?redirect=/);

      // Fill login form
      await page.fill('input[type="email"]', TEST_ACCOUNTS.user.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.user.password);

      // Submit login
      await page.click('button[type="submit"]');

      // Should redirect back to dashboard (not to default route)
      await expect(page).toHaveURL(PROTECTED_ROUTES.dashboard, { timeout: 10000 });
    });
  });

  test.describe('Role-Based Access Control', () => {
    test('regular user should see access denied on admin page', async ({ page }) => {
      // Login as regular user
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.user.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.user.password);
      await page.click('button[type="submit"]');

      // Wait for login to complete
      await page.waitForURL('**/dashboard', { timeout: 10000 });

      // Try to access admin page
      await page.goto(PROTECTED_ROUTES.admin);

      // Should see access denied message
      await expect(page.getByText(/Truy Cập Bị Từ Chối|Không có quyền/)).toBeVisible();
    });

    test('admin user should access admin dashboard successfully', async ({ page }) => {
      // Login as admin
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.admin.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.admin.password);
      await page.click('button[type="submit"]');

      // Wait for redirect to admin
      await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });

      // Should see admin dashboard content
      await expect(page.getByRole('heading', { name: /Admin Panel/ })).toBeVisible();
    });
  });

  test.describe('Session Persistence', () => {
    test('user should remain logged in after page refresh', async ({ page }) => {
      // Login
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.user.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.user.password);
      await page.click('button[type="submit"]');

      // Wait for dashboard
      await page.waitForURL('**/dashboard', { timeout: 10000 });

      // Verify user is logged in (user name visible)
      await expect(page.getByRole('heading', { name: /Xin chào/ })).toBeVisible();

      // Refresh the page
      await page.reload();

      // Should still be logged in (not redirected to login)
      await expect(page).toHaveURL(/\/dashboard/);
      await expect(page.getByRole('heading', { name: /Xin chào/ })).toBeVisible();
    });

    test('user data should persist in localStorage', async ({ page }) => {
      // Login
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.user.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.user.password);
      await page.click('button[type="submit"]');

      // Wait for dashboard
      await page.waitForURL('**/dashboard', { timeout: 10000 });

      // Check localStorage has user data
      const userStore = await page.evaluate(() => {
        return localStorage.getItem('user-store');
      });

      expect(userStore).not.toBeNull();
      const parsed = JSON.parse(userStore!);
      expect(parsed.state.user).not.toBeNull();
      expect(parsed.state.user.email).toBe(TEST_ACCOUNTS.user.email);
    });

    test('admin session should persist after page refresh', async ({ page }) => {
      // Login as admin
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.admin.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.admin.password);
      await page.click('button[type="submit"]');

      // Wait for admin page
      await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });

      // Refresh the page
      await page.reload();

      // Should still be on admin page (not redirected to login)
      await expect(page).toHaveURL(/\/admin/);
      await expect(page.getByRole('heading', { name: /Admin Panel/ })).toBeVisible();
    });
  });

  test.describe('Admin Navigation Button in Header', () => {
    test('admin user should see Admin button in header after login', async ({ page }) => {
      // Login as admin
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.admin.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.admin.password);
      await page.click('button[type="submit"]');

      // Wait for redirect to admin
      await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });

      // Navigate to home page to check header
      await page.goto('/');

      // Should see Admin button in header
      await expect(page.getByRole('link', { name: /Admin/ })).toBeVisible();
    });

    test('regular user should NOT see Admin button in header', async ({ page }) => {
      // Login as regular user
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.user.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.user.password);
      await page.click('button[type="submit"]');

      // Wait for dashboard
      await page.waitForURL('**/dashboard', { timeout: 10000 });

      // Navigate to home page to check header
      await page.goto('/');

      // Should NOT see Admin button in header
      await expect(page.getByRole('link', { name: /Admin/ })).not.toBeVisible();
    });

    test('admin can navigate to admin page via header button', async ({ page }) => {
      // Login as admin
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.admin.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.admin.password);
      await page.click('button[type="submit"]');

      // Wait for redirect to admin
      await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });

      // Navigate to home page
      await page.goto('/');

      // Click Admin button in header
      await page.click('a:has-text("Admin")');

      // Should navigate to admin page
      await expect(page).toHaveURL(/\/admin/);
      await expect(page.getByRole('heading', { name: /Admin Panel/ })).toBeVisible();
    });

    test('admin session persists on admin page after refresh', async ({ page }) => {
      // Login as admin
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.admin.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.admin.password);
      await page.click('button[type="submit"]');

      // Wait for admin page
      await expect(page).toHaveURL(/\/admin/, { timeout: 10000 });

      // Verify admin page content is visible
      await expect(page.getByRole('heading', { name: /Admin Panel/ })).toBeVisible();

      // Refresh the page
      await page.reload();
      await page.waitForLoadState('networkidle');

      // Should still be on admin page (not logged out)
      await expect(page).toHaveURL(/\/admin/);
      // Wait for hydration and content to load
      await expect(page.getByRole('heading', { name: /Admin Panel/ })).toBeVisible({ timeout: 10000 });

      // Verify user data still in localStorage
      const userStore = await page.evaluate(() => {
        return localStorage.getItem('user-store');
      });

      expect(userStore).not.toBeNull();
      const parsed = JSON.parse(userStore!);
      expect(parsed.state.user).not.toBeNull();
      expect(parsed.state.user.role).toBe('admin');
    });
  });

  test.describe('Logout Flow', () => {
    test('logout should clear session and redirect', async ({ page }) => {
      // Login first
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.user.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.user.password);
      await page.click('button[type="submit"]');

      // Wait for dashboard
      await page.waitForURL('**/dashboard', { timeout: 10000 });

      // Click logout button
      await page.click('button:has-text("Đăng Xuất")');

      // Wait for navigation (either to home or redirected to login)
      await page.waitForURL(/\/(login|$)/, { timeout: 10000 });

      // localStorage should have null user
      const userStore = await page.evaluate(() => {
        return localStorage.getItem('user-store');
      });

      if (userStore) {
        const parsed = JSON.parse(userStore);
        expect(parsed.state.user).toBeNull();
      }
    });

    test('protected routes should redirect to login after logout', async ({ page }) => {
      // Login
      await page.goto(PUBLIC_ROUTES.login);
      await page.fill('input[type="email"]', TEST_ACCOUNTS.user.email);
      await page.fill('input[type="password"]', TEST_ACCOUNTS.user.password);
      await page.click('button[type="submit"]');

      // Wait for dashboard
      await page.waitForURL('**/dashboard', { timeout: 10000 });

      // Logout
      await page.click('button:has-text("Đăng Xuất")');

      // Wait for logout to complete
      await page.waitForURL(/\/(login|$)/, { timeout: 10000 });

      // Try to access dashboard again
      await page.goto(PROTECTED_ROUTES.dashboard);

      // Should redirect to login
      await expect(page).toHaveURL(/\/login/);
    });
  });
});
