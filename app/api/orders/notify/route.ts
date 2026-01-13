/**
 * API Route: Send order notifications
 * POST /api/orders/notify
 */

import { NextRequest, NextResponse } from 'next/server';
import { getOrderById } from '@/lib/firebase/orders';
import { sendNewOrderNotifications } from '@/lib/email/notifications';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    // Fetch the order from Firestore
    const order = await getOrderById(orderId);

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Send email notifications
    const result = await sendNewOrderNotifications(order);

    return NextResponse.json({
      success: true,
      orderId,
      notifications: result,
    });
  } catch (error) {
    console.error('[API] Error sending order notifications:', error);
    return NextResponse.json(
      { error: 'Failed to send notifications' },
      { status: 500 }
    );
  }
}
