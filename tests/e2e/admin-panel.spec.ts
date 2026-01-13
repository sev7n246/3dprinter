/**
 * Admin Panel E2E Tests
 *
 * TDD Tests for Admin features:
 * - Order Management
 * - Material Management
 * - Customer Management
 * - Admin Settings
 */

import { test, expect } from '@playwright/test';
import { TEST_ACCOUNTS, PROTECTED_ROUTES, PUBLIC_ROUTES } from './fixtures';

// Helper to login as admin
async function loginAsAdmin(page: any) {
  await page.goto(PUBLIC_ROUTES.login);
  await page.fill('input[type="email"]', TEST_ACCOUNTS.admin.email);
  await page.fill('input[type="password"]', TEST_ACCOUNTS.admin.password);
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
}

test.describe('Admin Panel - Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await loginAsAdmin(page);
  });

  test('should display admin dashboard with stats cards', async ({ page }) => {
    // Should see stats cards (use exact match to avoid duplicates)
    await expect(page.getByText('Tổng Đơn Hàng', { exact: true })).toBeVisible();
    await expect(page.getByText('Chờ Xử Lý', { exact: true })).toBeVisible();
    await expect(page.getByText('Doanh Thu', { exact: true })).toBeVisible();
    await expect(page.getByText('Đang In', { exact: true })).toBeVisible();
  });

  test('should display recent orders table on dashboard', async ({ page }) => {
    // Should see recent orders section
    await expect(page.getByText('Đơn Hàng Mới Nhất')).toBeVisible();

    // Should have "Xem Tất Cả" button
    await expect(page.getByRole('button', { name: /Xem Tất Cả/ })).toBeVisible();
  });

  test('should navigate to orders tab when clicking "Xem Tất Cả"', async ({ page }) => {
    // Click "Xem Tất Cả" button
    await page.click('button:has-text("Xem Tất Cả")');

    // Should see Order Management heading
    await expect(page.getByText('Quản Lý Đơn Hàng')).toBeVisible();
  });
});

test.describe('Admin Panel - Order Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await loginAsAdmin(page);

    // Navigate to Orders tab
    await page.click('button:has-text("Đơn Hàng")');
    await expect(page.getByRole('heading', { name: 'Quản Lý Đơn Hàng' })).toBeVisible();
  });

  test('should display order management with filter and refresh buttons', async ({ page }) => {
    // Should see filter dropdown
    await expect(page.locator('select')).toBeVisible();

    // Should see refresh button
    await expect(page.getByRole('button', { name: /Làm mới/ })).toBeVisible();
  });

  test('should have status filter options', async ({ page }) => {
    // Click on filter dropdown
    const filterSelect = page.locator('select').first();

    // Check filter has expected options
    await expect(filterSelect.locator('option[value="all"]')).toHaveText('Tất cả');
    await expect(filterSelect.locator('option[value="pending"]')).toHaveText('Chờ xử lý');
    await expect(filterSelect.locator('option[value="paid"]')).toHaveText('Đã thanh toán');
    await expect(filterSelect.locator('option[value="printing"]')).toHaveText('Đang in');
  });

  test('should display orders table with correct columns', async ({ page }) => {
    // Wait for content to load
    await page.waitForTimeout(2000);

    // Check if there are orders (table exists) or empty state
    const hasTable = await page.locator('table').count() > 0;

    if (hasTable) {
      // Check table headers exist using th elements
      await expect(page.locator('th:has-text("Mã ĐH")')).toBeVisible();
      await expect(page.locator('th:has-text("Khách Hàng")')).toBeVisible();
      await expect(page.locator('th:has-text("Sản Phẩm")')).toBeVisible();
      await expect(page.locator('th:has-text("Trạng Thái")')).toBeVisible();
      await expect(page.locator('th:has-text("Tổng Tiền")')).toBeVisible();
    } else {
      // Empty state should show "Không có đơn hàng nào"
      await expect(page.getByText('Không có đơn hàng nào')).toBeVisible();
    }
  });

  test('should refresh orders when clicking refresh button', async ({ page }) => {
    // Click refresh button
    await page.click('button:has-text("Làm mới")');

    // Should see loading spinner or orders reload (button should work without error)
    await expect(page.getByRole('heading', { name: 'Quản Lý Đơn Hàng' })).toBeVisible();
  });
});

test.describe('Admin Panel - Material Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await loginAsAdmin(page);

    // Navigate to Materials tab
    await page.click('button:has-text("Vật Liệu")');
    await expect(page.getByRole('heading', { name: 'Quản Lý Vật Liệu' })).toBeVisible();
  });

  test('should display material management with add button', async ({ page }) => {
    // Should see "Thêm Mới" button
    await expect(page.getByRole('button', { name: /Thêm Mới/ })).toBeVisible();

    // Should see refresh button
    await expect(page.getByRole('button', { name: /Làm mới/ })).toBeVisible();
  });

  test('should open material form when clicking add button', async ({ page }) => {
    // Click "Thêm Mới" button
    await page.click('button:has-text("Thêm Mới")');

    // Should see material form modal
    await expect(page.getByRole('heading', { name: 'Thêm Vật Liệu Mới' })).toBeVisible();

    // Should see form fields
    await expect(page.getByText('Tên Vật Liệu')).toBeVisible();
    await expect(page.getByText('Loại Vật Liệu')).toBeVisible();
    await expect(page.getByText('Màu Sắc')).toBeVisible();
    await expect(page.getByText('Giá/Gram')).toBeVisible();
  });

  test('should close material form when clicking cancel', async ({ page }) => {
    // Open form
    await page.click('button:has-text("Thêm Mới")');
    await expect(page.getByRole('heading', { name: 'Thêm Vật Liệu Mới' })).toBeVisible();

    // Click cancel button
    await page.click('button:has-text("Hủy")');

    // Form should be closed
    await expect(page.getByRole('heading', { name: 'Thêm Vật Liệu Mới' })).not.toBeVisible();
  });

  test('should display materials table with correct columns', async ({ page }) => {
    // Check table headers exist (if there are materials)
    const table = page.locator('table');
    const tableExists = await table.count() > 0;

    if (tableExists) {
      await expect(page.getByRole('columnheader', { name: 'Tên' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Loại' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Màu Sắc' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Giá/Gram' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Trạng Thái' })).toBeVisible();
    }
  });
});

test.describe('Admin Panel - Customer Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await loginAsAdmin(page);

    // Navigate to Customers tab
    await page.click('button:has-text("Khách Hàng")');
  });

  test('should display customer stats cards', async ({ page }) => {
    // Wait for content to load
    await page.waitForTimeout(1000);

    // Should see customer stats (using Card structure - look for stats in cards)
    await expect(page.locator('p:has-text("Tổng Người Dùng")')).toBeVisible();
    // Use paragraph selector to avoid matching the nav button
    await expect(page.locator('p.text-sm:has-text("Khách Hàng")')).toBeVisible();
    await expect(page.locator('p.text-sm:has-text("Admin")')).toBeVisible();
  });

  test('should display customer list heading', async ({ page }) => {
    // Should see customer list section
    await expect(page.getByRole('heading', { name: 'Danh Sách Người Dùng' })).toBeVisible();

    // Should see refresh button
    await expect(page.getByRole('button', { name: /Làm mới/ })).toBeVisible();
  });

  test('should display customers table with correct columns', async ({ page }) => {
    // Wait for table to load
    await page.waitForTimeout(1000);

    // Check table headers exist
    const table = page.locator('table');
    const tableExists = await table.count() > 0;

    if (tableExists) {
      await expect(page.getByRole('columnheader', { name: 'Người Dùng' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Email' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Quyền' })).toBeVisible();
    }
  });
});

test.describe('Admin Panel - Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await loginAsAdmin(page);

    // Navigate to Settings tab
    await page.click('button:has-text("Cài Đặt")');
    await expect(page.getByRole('heading', { name: 'Cài Đặt Hệ Thống' })).toBeVisible();
  });

  test('should display settings with tabs', async ({ page }) => {
    // Should see settings tabs
    await expect(page.getByRole('button', { name: /Giá Cả/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Doanh Nghiệp/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Thông Báo/ })).toBeVisible();
  });

  test('should display pricing settings by default', async ({ page }) => {
    // Should see pricing configuration
    await expect(page.getByRole('heading', { name: 'Cấu Hình Giá' })).toBeVisible();

    // Should see pricing fields
    await expect(page.getByText('Phí Cơ Bản')).toBeVisible();
    await expect(page.getByText('Giá Công/Giờ')).toBeVisible();
    await expect(page.getByText('Tỷ Lệ Lợi Nhuận')).toBeVisible();
    await expect(page.getByText('Phí Vận Chuyển')).toBeVisible();
  });

  test('should switch to business settings tab', async ({ page }) => {
    // Click business tab
    await page.click('button:has-text("Doanh Nghiệp")');

    // Should see business settings
    await expect(page.getByRole('heading', { name: 'Thông Tin Doanh Nghiệp' })).toBeVisible();
    await expect(page.getByText('Tên Doanh Nghiệp')).toBeVisible();
    await expect(page.getByText('Email Liên Hệ')).toBeVisible();
  });

  test('should switch to notification settings tab', async ({ page }) => {
    // Click notifications tab
    await page.click('button:has-text("Thông Báo")');

    // Should see notification settings
    await expect(page.getByRole('heading', { name: 'Cài Đặt Thông Báo' })).toBeVisible();
    await expect(page.getByText('Thông Báo Email', { exact: true })).toBeVisible();
    await expect(page.getByText('Email Admin', { exact: true })).toBeVisible();
  });

  test('should show save button when settings are modified', async ({ page }) => {
    // Modify a pricing field
    const baseFeeInput = page.locator('input[type="number"]').first();
    await baseFeeInput.fill('25000');

    // Should see save button appear (use exact match)
    await expect(page.getByRole('button', { name: 'Lưu', exact: true })).toBeVisible();
  });
});

test.describe('Admin Panel - Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await loginAsAdmin(page);
  });

  test('should have all navigation tabs visible', async ({ page }) => {
    // Should see all navigation buttons in the sidebar nav
    const nav = page.locator('nav');
    await expect(nav.getByRole('button', { name: /Dashboard/ })).toBeVisible();
    await expect(nav.getByRole('button', { name: /Đơn Hàng/ })).toBeVisible();
    await expect(nav.getByRole('button', { name: /Khách Hàng/ })).toBeVisible();
    await expect(nav.getByRole('button', { name: /Vật Liệu/ })).toBeVisible();
    await expect(nav.getByRole('button', { name: /Cài Đặt/ })).toBeVisible();
  });

  test('should switch between tabs correctly', async ({ page }) => {
    // Go to Orders
    await page.click('button:has-text("Đơn Hàng")');
    await expect(page.getByRole('heading', { name: 'Quản Lý Đơn Hàng' })).toBeVisible();

    // Go to Materials
    await page.click('button:has-text("Vật Liệu")');
    await expect(page.getByRole('heading', { name: 'Quản Lý Vật Liệu' })).toBeVisible();

    // Go to Customers
    await page.click('button:has-text("Khách Hàng")');
    await expect(page.getByText('Danh Sách Người Dùng')).toBeVisible();

    // Go to Settings
    await page.click('button:has-text("Cài Đặt")');
    await expect(page.getByRole('heading', { name: 'Cài Đặt Hệ Thống' })).toBeVisible();

    // Go back to Dashboard
    await page.click('button:has-text("Dashboard")');
    await expect(page.getByText('Đơn Hàng Mới Nhất')).toBeVisible();
  });

  test('should logout successfully from admin panel', async ({ page }) => {
    // Click logout button
    await page.click('button:has-text("Đăng Xuất")');

    // Should redirect to home or login
    await expect(page).toHaveURL(/\/(login|$)/, { timeout: 10000 });
  });
});
