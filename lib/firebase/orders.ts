/**
 * Firebase Orders CRUD Operations
 * Handles all order-related Firestore operations
 */

import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  Timestamp,
  DocumentSnapshot,
} from 'firebase/firestore';
import { db } from './config';
import {
  Order,
  OrderStatus,
  PaymentStatus,
  OrderItem,
  ShippingAddress,
  PriceBreakdown,
} from '@/types/models';

// Collection reference
const ordersCollection = collection(db, 'orders');

/**
 * Generate unique order number
 * Format: ORD-YYYYMMDD-XXXX
 */
export function generateOrderNumber(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${dateStr}-${random}`;
}

/**
 * Create a new order
 */
export interface CreateOrderData {
  userId: string;
  userEmail: string;
  items: OrderItem[];
  pricing: PriceBreakdown;
  shippingAddress: ShippingAddress;
  customerNotes?: string;
}

export async function createOrder(data: CreateOrderData): Promise<string> {
  const orderNumber = generateOrderNumber();

  const orderData = {
    userId: data.userId,
    userEmail: data.userEmail,
    orderNumber,
    items: data.items,
    pricing: data.pricing,
    status: 'pending' as OrderStatus,
    paymentStatus: 'pending' as PaymentStatus,
    shippingAddress: data.shippingAddress,
    customerNotes: data.customerNotes || null,

    // Timeline
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),

    // Status history
    statusHistory: [
      {
        status: 'pending',
        timestamp: Timestamp.now(),
        note: 'Đơn hàng được tạo',
      },
    ],
  };

  const docRef = await addDoc(ordersCollection, orderData);
  return docRef.id;
}

/**
 * Get order by ID
 */
export async function getOrderById(orderId: string): Promise<Order | null> {
  const docRef = doc(db, 'orders', orderId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Order;
}

/**
 * Get order by order number
 */
export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const q = query(ordersCollection, where('orderNumber', '==', orderNumber), limit(1));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as Order;
}

/**
 * Get orders by user ID with pagination
 */
export interface GetUserOrdersOptions {
  userId: string;
  pageSize?: number;
  lastDoc?: DocumentSnapshot;
  status?: OrderStatus;
}

export interface PaginatedOrders {
  orders: Order[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

export async function getOrdersByUser(options: GetUserOrdersOptions): Promise<PaginatedOrders> {
  const { userId, pageSize = 10, lastDoc, status } = options;

  let q = query(
    ordersCollection,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(pageSize + 1) // Fetch one extra to check if there are more
  );

  if (status) {
    q = query(
      ordersCollection,
      where('userId', '==', userId),
      where('status', '==', status),
      orderBy('createdAt', 'desc'),
      limit(pageSize + 1)
    );
  }

  if (lastDoc) {
    q = query(q, startAfter(lastDoc));
  }

  const snapshot = await getDocs(q);
  const orders: Order[] = [];

  snapshot.docs.slice(0, pageSize).forEach((doc) => {
    orders.push({
      id: doc.id,
      ...doc.data(),
    } as Order);
  });

  const hasMore = snapshot.docs.length > pageSize;
  const newLastDoc = orders.length > 0 ? snapshot.docs[orders.length - 1] : null;

  return {
    orders,
    lastDoc: newLastDoc,
    hasMore,
  };
}

/**
 * Get all orders (admin)
 */
export interface GetAllOrdersOptions {
  pageSize?: number;
  lastDoc?: DocumentSnapshot;
  status?: OrderStatus;
}

export async function getAllOrders(options: GetAllOrdersOptions = {}): Promise<PaginatedOrders> {
  const { pageSize = 20, lastDoc, status } = options;

  let q = query(
    ordersCollection,
    orderBy('createdAt', 'desc'),
    limit(pageSize + 1)
  );

  if (status) {
    q = query(
      ordersCollection,
      where('status', '==', status),
      orderBy('createdAt', 'desc'),
      limit(pageSize + 1)
    );
  }

  if (lastDoc) {
    q = query(q, startAfter(lastDoc));
  }

  const snapshot = await getDocs(q);
  const orders: Order[] = [];

  snapshot.docs.slice(0, pageSize).forEach((doc) => {
    orders.push({
      id: doc.id,
      ...doc.data(),
    } as Order);
  });

  const hasMore = snapshot.docs.length > pageSize;
  const newLastDoc = orders.length > 0 ? snapshot.docs[orders.length - 1] : null;

  return {
    orders,
    lastDoc: newLastDoc,
    hasMore,
  };
}

/**
 * Update order status
 */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  note?: string
): Promise<void> {
  const docRef = doc(db, 'orders', orderId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    throw new Error('Order not found');
  }

  const currentData = docSnap.data();
  const statusHistory = currentData.statusHistory || [];

  // Add new status to history
  statusHistory.push({
    status,
    timestamp: Timestamp.now(),
    note: note || null,
  });

  // Prepare update data
  const updateData: Record<string, unknown> = {
    status,
    statusHistory,
    updatedAt: serverTimestamp(),
  };

  // Add timestamp fields based on status
  switch (status) {
    case 'printing':
      updateData.printStartedAt = serverTimestamp();
      break;
    case 'completed':
      updateData.printCompletedAt = serverTimestamp();
      break;
    case 'shipped':
      updateData.shippedAt = serverTimestamp();
      break;
    case 'delivered':
      updateData.deliveredAt = serverTimestamp();
      break;
  }

  await updateDoc(docRef, updateData);
}

/**
 * Update payment status
 */
export async function updatePaymentStatus(
  orderId: string,
  paymentStatus: PaymentStatus,
  transactionId?: string,
  paidAmount?: number
): Promise<void> {
  const docRef = doc(db, 'orders', orderId);

  const updateData: Record<string, unknown> = {
    paymentStatus,
    updatedAt: serverTimestamp(),
  };

  if (paymentStatus === 'completed') {
    updateData.paidAt = serverTimestamp();
    updateData.status = 'paid';
    if (transactionId) updateData.transactionId = transactionId;
    if (paidAmount) updateData.paidAmount = paidAmount;
  }

  await updateDoc(docRef, updateData);
}

/**
 * Cancel order
 */
export async function cancelOrder(orderId: string, reason?: string): Promise<void> {
  await updateOrderStatus(orderId, 'cancelled', reason || 'Đơn hàng đã bị hủy');
}

/**
 * Add admin note to order
 */
export async function addAdminNote(orderId: string, note: string): Promise<void> {
  const docRef = doc(db, 'orders', orderId);

  await updateDoc(docRef, {
    adminNotes: note,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Get order statistics (admin)
 */
export async function getOrderStats(): Promise<{
  totalOrders: number;
  pendingOrders: number;
  printingOrders: number;
  completedOrders: number;
  totalRevenue: number;
}> {
  const snapshot = await getDocs(ordersCollection);

  let totalOrders = 0;
  let pendingOrders = 0;
  let printingOrders = 0;
  let completedOrders = 0;
  let totalRevenue = 0;

  snapshot.forEach((doc) => {
    const data = doc.data();
    totalOrders++;

    if (data.status === 'pending' || data.status === 'payment_processing') {
      pendingOrders++;
    } else if (data.status === 'printing') {
      printingOrders++;
    } else if (data.status === 'completed' || data.status === 'shipped' || data.status === 'delivered') {
      completedOrders++;
    }

    if (data.paymentStatus === 'completed' && data.pricing?.total) {
      totalRevenue += data.pricing.total;
    }
  });

  return {
    totalOrders,
    pendingOrders,
    printingOrders,
    completedOrders,
    totalRevenue,
  };
}
