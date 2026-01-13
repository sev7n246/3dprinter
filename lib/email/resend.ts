/**
 * Resend Email Service Configuration
 */

import { Resend } from 'resend';

// Initialize Resend client
const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey && process.env.NODE_ENV === 'production') {
  console.warn('RESEND_API_KEY is not set. Email notifications will be disabled.');
}

export const resend = resendApiKey ? new Resend(resendApiKey) : null;

// Email sender configuration
export const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@3dprint.local';
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@3dprint.local';
