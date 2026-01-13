/**
 * Core TypeScript types and interfaces for 3D Printer SaaS
 */

import { Timestamp } from 'firebase/firestore';

// ===== USER TYPES =====

export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  phone: string | null;
  defaultAddress: ShippingAddress | null;
  role: UserRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserProfileUpdate {
  displayName?: string;
  phone?: string;
  photoURL?: string;
  defaultAddress?: ShippingAddress;
}

// ===== MATERIAL TYPES =====

export interface Material {
  id: string;
  name: string;
  type: 'PLA' | 'ABS' | 'PETG' | 'TPU' | 'Nylon' | 'Resin' | 'Other';
  colors: string[];
  pricePerGram: number;
  density: number; // g/cm³
  inStock: boolean;
  properties: {
    strength: number;
    flexibility: number;
    durability: number;
    printTemp: string;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ===== 3D MODEL TYPES =====

export interface ModelFile {
  id: string;
  userId: string;
  userEmail: string;
  fileName: string;
  fileSize: number; // bytes
  fileType: 'stl' | 'obj';
  storageUrl: string;
  thumbnailUrl?: string;
  uploadedAt: Timestamp;
}

export interface ModelGeometry {
  volume: number; // cm³
  surfaceArea: number; // cm²
  dimensions: {
    x: number; // mm
    y: number; // mm
    z: number; // mm
  };
  boundingBox: {
    min: { x: number; y: number; z: number };
    max: { x: number; y: number; z: number };
  };
  polygonCount: number;
  isWatertight: boolean;
}

// ===== PRINT CUSTOMIZATION =====

export interface PrintSettings {
  materialId: string;
  color: string;
  layerHeight: 0.1 | 0.2 | 0.3; // mm
  infillDensity: number; // 0-100%
  supports: boolean;
  raftBrim: 'none' | 'raft' | 'brim';
  scale: number; // percentage (e.g., 100 = 1:1)
}

export interface PrintJob {
  modelFileId: string;
  settings: PrintSettings;
  geometry: ModelGeometry;
  estimatedPrintTime: number; // minutes
  estimatedMaterialWeight: number; // grams
}

// ===== PRICING =====

export interface PricingConfig {
  baseFee: number; // VNĐ
  laborRatePerHour: number; // VNĐ
  marginPercentage: number; // %
  shippingFee: number; // VNĐ
}

export interface PriceBreakdown {
  materialCost: number;
  laborCost: number;
  baseFee: number;
  shippingFee: number;
  subtotal: number;
  tax: number;
  total: number;
  estimatedPrintTime: number; // minutes
}

// ===== ORDER TYPES =====

export type OrderStatus =
  | 'pending'
  | 'payment_processing'
  | 'paid'
  | 'printing'
  | 'completed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'refunded';

export interface OrderItem {
  id: string;
  printJob: PrintJob;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district?: string;
  ward?: string;
  postalCode?: string;
  country: string;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  orderNumber: string; // e.g., "ORD-20260112-0001"
  items: OrderItem[];
  pricing: PriceBreakdown;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress;
  customerNotes?: string;

  // Payment info
  transactionId?: string;
  paymentMethod?: string;
  paidAt?: Timestamp;
  paidAmount?: number;

  // Timeline
  createdAt: Timestamp;
  updatedAt: Timestamp;
  printStartedAt?: Timestamp;
  printCompletedAt?: Timestamp;
  shippedAt?: Timestamp;
  deliveredAt?: Timestamp;

  // Status history
  statusHistory: {
    status: OrderStatus;
    timestamp: Timestamp;
    note?: string;
  }[];

  // Admin notes
  adminNotes?: string;
}

// ===== CART TYPES =====

export interface CartItem {
  id: string;
  printJob: PrintJob;
  quantity: number;
  priceBreakdown: PriceBreakdown;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

// ===== ANALYTICS TYPES =====

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  ordersByStatus: Record<OrderStatus, number>;
}

export interface MaterialUsage {
  materialId: string;
  materialName: string;
  totalWeight: number; // grams
  totalOrders: number;
  revenue: number;
}

export interface TimeSeriesData {
  date: string; // YYYY-MM-DD
  orders: number;
  revenue: number;
}

// ===== FORM TYPES =====

export interface UploadFormData {
  file: File;
  modelName: string;
  description?: string;
}

export interface CustomizationFormData extends PrintSettings {
  quantity: number;
}

export interface CheckoutFormData {
  shippingAddress: ShippingAddress;
  customerNotes?: string;
}

// ===== API RESPONSE TYPES =====

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ===== SEPAY TYPES =====

export interface SePayPaymentRequest {
  order_id: string;
  amount: number;
  currency: 'VND';
  customer_name: string;
  customer_email: string;
  return_url: string;
  webhook_url: string;
  description: string;
}

export interface SePayPaymentResponse {
  success: boolean;
  payment_url?: string;
  transaction_id?: string;
  message?: string;
}

export interface SePayWebhookPayload {
  transaction_id: string;
  order_id: string;
  amount: number;
  status: 'success' | 'failed' | 'pending';
  payment_method: string;
  paid_at: string;
  signature: string;
}
