/**
 * Firebase Settings Functions
 * Functions for managing application settings
 */

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';
import { PricingConfig } from '@/types/models';

// Settings document ID
const SETTINGS_DOC_ID = 'app-settings';

export interface AppSettings {
  pricing: PricingConfig;
  business: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  notifications: {
    emailEnabled: boolean;
    adminEmail: string;
  };
  updatedAt?: any;
}

// Default settings
const DEFAULT_SETTINGS: AppSettings = {
  pricing: {
    baseFee: 20000,
    laborRatePerHour: 50000,
    marginPercentage: 20,
    shippingFee: 30000,
  },
  business: {
    name: '3D Print Vietnam',
    email: 'contact@3dprint.vn',
    phone: '0123 456 789',
    address: 'TP. Hồ Chí Minh, Việt Nam',
  },
  notifications: {
    emailEnabled: true,
    adminEmail: 'admin@3dprint.vn',
  },
};

/**
 * Get application settings
 */
export async function getAppSettings(): Promise<AppSettings> {
  try {
    const docRef = doc(db, 'settings', SETTINGS_DOC_ID);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      // Return default settings if not exists
      return DEFAULT_SETTINGS;
    }

    return docSnap.data() as AppSettings;
  } catch (error) {
    console.error('❌ Error fetching settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Update application settings
 */
export async function updateAppSettings(
  settings: Partial<AppSettings>
): Promise<void> {
  try {
    const docRef = doc(db, 'settings', SETTINGS_DOC_ID);
    const currentSettings = await getAppSettings();

    await setDoc(docRef, {
      ...currentSettings,
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('❌ Error updating settings:', error);
    throw error;
  }
}

/**
 * Get pricing configuration
 */
export async function getPricingConfig(): Promise<PricingConfig> {
  const settings = await getAppSettings();
  return settings.pricing;
}

/**
 * Update pricing configuration
 */
export async function updatePricingConfig(
  pricing: PricingConfig
): Promise<void> {
  await updateAppSettings({ pricing });
}
