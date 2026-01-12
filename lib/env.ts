/**
 * Environment Variable Validation
 * Validates required environment variables at runtime
 */

const requiredEnvVars = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID',
] as const;

const optionalEnvVars = [
  'NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID',
  'SEPAY_MERCHANT_ID',
  'SEPAY_SECRET_KEY',
  'SEPAY_API_URL',
] as const;

export function validateEnv() {
  const missing: string[] = [];
  const warnings: string[] = [];

  // Check required variables
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missing.push(envVar);
    }
  }

  // Check optional variables (warnings only)
  for (const envVar of optionalEnvVars) {
    if (!process.env[envVar]) {
      warnings.push(envVar);
    }
  }

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach((v) => console.error(`   - ${v}`));
    console.error('\n💡 Please check your .env.local file and ensure all required variables are set.');

    // Don't throw in development to allow the app to run with demo credentials
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Missing required environment variables');
    }
  }

  if (warnings.length > 0) {
    console.warn('⚠️  Optional environment variables not set:');
    warnings.forEach((v) => console.warn(`   - ${v}`));
    console.warn('\n💡 Some features may not work correctly without these variables.');
  }

  if (missing.length === 0 && warnings.length === 0) {
    console.log('✅ All environment variables are properly configured');
  }
}

export function getEnvVar(key: string, fallback?: string): string {
  const value = process.env[key];
  if (!value && !fallback) {
    console.warn(`⚠️  Environment variable ${key} is not set`);
    return '';
  }
  return value || fallback || '';
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development';
}
