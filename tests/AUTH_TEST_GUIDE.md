# Authentication Flow Testing Guide

## Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | ntoan2884@gmail.com | Toan@123 |
| User | yuenmee1309@gmail.com | Toan@123 |

## Test Scenarios

### 1. Protected Route Redirect Flow
**Objective**: Verify that unauthenticated users are redirected to login page when accessing protected routes.

**Steps**:
1. Clear all cookies/session
2. Navigate to `/dashboard` (protected route)
3. Should redirect to `/login?redirect=/dashboard`
4. Login with valid credentials
5. Should redirect back to `/dashboard`

**Expected Results**:
- Unauthenticated access to protected route triggers redirect to login
- Login page preserves the original URL in `redirect` query param
- Successful login redirects to the original requested page

### 2. Admin Route Protection
**Objective**: Verify admin-only routes are properly protected.

**Steps**:
1. Login with regular user account (yuenmee1309@gmail.com)
2. Try to access `/admin`
3. Should see "Access Denied" message
4. Logout
5. Login with admin account (ntoan2884@gmail.com)
6. Navigate to `/admin`
7. Should see admin dashboard

**Expected Results**:
- Non-admin users cannot access admin routes
- Admin users can access admin routes

### 3. Session Persistence
**Objective**: Verify user session persists across page refreshes.

**Steps**:
1. Login with any valid account
2. Verify user info is displayed
3. Refresh the page (F5 or navigate away and back)
4. User should still be logged in
5. Close browser tab, reopen
6. User should still be logged in

**Expected Results**:
- Session persists in localStorage
- Page refresh doesn't log user out
- User data is rehydrated from storage

### 4. Logout Flow
**Objective**: Verify logout properly clears session.

**Steps**:
1. Login with any valid account
2. Click logout button
3. Should redirect to home page
4. Try accessing `/dashboard`
5. Should redirect to login page

**Expected Results**:
- Logout clears all stored session data
- Protected routes no longer accessible after logout

## Protected Routes

| Route | Required Role | Auth Required |
|-------|--------------|---------------|
| `/dashboard` | any | Yes |
| `/admin` | admin | Yes |
| `/checkout` | any (recommended) | No (but user data pre-filled) |
| `/upload` | - | No |
| `/cart` | - | No |

## Running Tests

```bash
# Install Playwright
pnpm add -D @playwright/test
npx playwright install

# Run E2E tests
pnpm test:e2e

# Run specific test file
npx playwright test tests/e2e/auth.spec.ts

# Run with UI
npx playwright test --ui

# Run headed (see browser)
npx playwright test --headed
```

## Test File Locations

```
tests/
├── AUTH_TEST_GUIDE.md      # This file
├── e2e/
│   ├── auth.spec.ts        # Authentication flow tests
│   └── fixtures.ts         # Test fixtures and helpers
└── playwright.config.ts    # Playwright configuration
```

## Environment Setup

Make sure the dev server is running on `http://localhost:3000` before running tests.

```bash
# Terminal 1: Start dev server
pnpm dev

# Terminal 2: Run tests
pnpm test:e2e
```

## Notes

- Tests use real Firebase authentication
- Test accounts should exist in Firebase with correct roles
- Don't commit real passwords to version control in production
- Consider using environment variables for sensitive data

## Implementation Summary (TDD Completed)

### Features Implemented

1. **Session Persistence** (`store/userStore.ts`)
   - Added Zustand `persist` middleware
   - User data saved to localStorage with key `user-store`
   - Automatically rehydrates on page load

2. **Protected Route Redirect** (`app/dashboard/page.tsx`, `app/admin/page.tsx`)
   - useEffect checks for user authentication
   - Redirects to `/login?redirect=/[current-path]` when not authenticated

3. **Return URL Handling** (`app/login/page.tsx`)
   - Reads `redirect` query parameter from URL
   - After successful login, redirects to original requested page
   - Falls back to role-based redirect (admin → /admin, user → /dashboard)

### Test Coverage (10 tests passing)

| Category | Tests |
|----------|-------|
| Protected Route Redirect | 3 |
| Role-Based Access Control | 2 |
| Session Persistence | 3 |
| Logout Flow | 2 |

