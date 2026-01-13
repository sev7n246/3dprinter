/**
 * Email Notification Functions
 * Handles sending order-related emails via Resend
 */

import { resend, EMAIL_FROM, ADMIN_EMAIL } from './resend';
import {
  orderConfirmationTemplate,
  adminNewOrderTemplate,
  orderStatusUpdateTemplate,
} from './templates';
import { Order, OrderStatus } from '@/types/models';

// Status labels for email notifications
const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ xử lý',
  payment_processing: 'Đang thanh toán',
  paid: 'Đã thanh toán',
  printing: 'Đang in',
  completed: 'Hoàn thành',
  shipped: 'Đang giao hàng',
  delivered: 'Đã giao hàng',
  cancelled: 'Đã hủy',
};

/**
 * Send order confirmation email to customer
 */
export async function sendOrderConfirmation(order: Order): Promise<boolean> {
  if (!resend) {
    console.log('[Email] Resend not configured. Skipping order confirmation email.');
    return false;
  }

  if (!order.userEmail) {
    console.log('[Email] No user email provided. Skipping order confirmation.');
    return false;
  }

  try {
    const { subject, html } = orderConfirmationTemplate(order);

    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: order.userEmail,
      subject,
      html,
    });

    if (error) {
      console.error('[Email] Failed to send order confirmation:', error);
      return false;
    }

    console.log(`[Email] Order confirmation sent to ${order.userEmail}. ID: ${data?.id}`);
    return true;
  } catch (error) {
    console.error('[Email] Error sending order confirmation:', error);
    return false;
  }
}

/**
 * Notify admin about new order
 */
export async function notifyAdminNewOrder(order: Order): Promise<boolean> {
  if (!resend) {
    console.log('[Email] Resend not configured. Skipping admin notification.');
    return false;
  }

  try {
    const { subject, html } = adminNewOrderTemplate(order);

    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: ADMIN_EMAIL,
      subject,
      html,
    });

    if (error) {
      console.error('[Email] Failed to send admin notification:', error);
      return false;
    }

    console.log(`[Email] Admin notification sent. ID: ${data?.id}`);
    return true;
  } catch (error) {
    console.error('[Email] Error sending admin notification:', error);
    return false;
  }
}

/**
 * Send order status update email to customer
 */
export async function sendOrderStatusUpdate(
  order: Order,
  newStatus: OrderStatus
): Promise<boolean> {
  if (!resend) {
    console.log('[Email] Resend not configured. Skipping status update email.');
    return false;
  }

  if (!order.userEmail) {
    console.log('[Email] No user email provided. Skipping status update.');
    return false;
  }

  // Only send updates for significant status changes
  const notifyStatuses: OrderStatus[] = ['paid', 'printing', 'shipped', 'delivered', 'cancelled'];
  if (!notifyStatuses.includes(newStatus)) {
    return false;
  }

  try {
    const statusLabel = STATUS_LABELS[newStatus];
    const { subject, html } = orderStatusUpdateTemplate(order, newStatus, statusLabel);

    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: order.userEmail,
      subject,
      html,
    });

    if (error) {
      console.error('[Email] Failed to send status update:', error);
      return false;
    }

    console.log(`[Email] Status update (${newStatus}) sent to ${order.userEmail}. ID: ${data?.id}`);
    return true;
  } catch (error) {
    console.error('[Email] Error sending status update:', error);
    return false;
  }
}

/**
 * Send all notifications for a new order (customer + admin)
 */
export async function sendNewOrderNotifications(order: Order): Promise<{
  customerNotified: boolean;
  adminNotified: boolean;
}> {
  const [customerNotified, adminNotified] = await Promise.all([
    sendOrderConfirmation(order),
    notifyAdminNewOrder(order),
  ]);

  return { customerNotified, adminNotified };
}
