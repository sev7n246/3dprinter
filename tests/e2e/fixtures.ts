/**
 * Test Fixtures - Authentication helpers for E2E tests
 */

export const TEST_ACCOUNTS = {
  admin: {
    email: 'ntoan2884@gmail.com',
    password: 'Toan@123',
    role: 'admin',
  },
  user: {
    email: 'yuenmee1309@gmail.com',
    password: 'Toan@123',
    role: 'customer',
  },
} as const;

export const PROTECTED_ROUTES = {
  dashboard: '/dashboard',
  admin: '/admin',
  checkout: '/checkout',
} as const;

export const PUBLIC_ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  upload: '/upload',
  cart: '/cart',
} as const;
