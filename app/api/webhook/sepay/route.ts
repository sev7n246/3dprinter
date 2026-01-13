import { NextRequest, NextResponse } from 'next/server';
import { updateDocument } from '@/lib/firebase/firestore';
import { getOrderById } from '@/lib/firebase/orders';
import { sendOrderConfirmation, notifyAdminNewOrder, sendOrderStatusUpdate } from '@/lib/email/notifications';
import crypto from 'crypto';

/**
 * SePay Webhook Handler
 * POST /api/webhook/sepay
 */

interface SePayWebhookPayload {
  transaction_id: string;
  order_id: string;
  amount: number;
  status: 'success' | 'failed' | 'pending';
  payment_method: string;
  paid_at: string;
  signature: string;
}

/**
 * Verify SePay webhook signature
 */
function verifySePaySignature(payload: any, signature: string): boolean {
  const secretKey = process.env.SEPAY_SECRET_KEY;

  if (!secretKey) {
    console.error('❌ SEPAY_SECRET_KEY not configured');
    return false;
  }

  // Create data string for hashing (alphabetically sorted keys)
  const dataString = Object.keys(payload)
    .filter(key => key !== 'signature')
    .sort()
    .map(key => `${key}=${payload[key]}`)
    .join('&');

  // Calculate expected signature
  const expectedSignature = crypto
    .createHmac('sha256', secretKey)
    .update(dataString)
    .digest('hex');

  return signature === expectedSignature;
}

export async function POST(req: NextRequest) {
  try {
    const payload: SePayWebhookPayload = await req.json();

    console.log('📥 SePay webhook received:', {
      order_id: payload.order_id,
      status: payload.status,
      transaction_id: payload.transaction_id,
    });

    // STEP 1: Verify signature
    const isValid = verifySePaySignature(payload, payload.signature);

    if (!isValid) {
      console.error('❌ Invalid SePay webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    console.log('✅ Webhook signature verified');

    // STEP 2: Process payment based on status
    const { order_id, status, amount, transaction_id } = payload;

    if (status === 'success') {
      // Update order in Firestore
      await updateDocument('orders', order_id, {
        status: 'paid',
        payment_status: 'completed',
        transaction_id: transaction_id,
        paid_amount: amount,
        paid_at: new Date(payload.paid_at),
      });

      console.log(`✅ Order #${order_id} marked as PAID`);

      // Send email notifications
      try {
        const order = await getOrderById(order_id);
        if (order) {
          // Send confirmation email to customer
          await sendOrderConfirmation(order);
          console.log(`📧 Confirmation email sent for order #${order_id}`);

          // Notify admin about paid order
          await notifyAdminNewOrder(order);
          console.log(`📧 Admin notified about paid order #${order_id}`);
        }
      } catch (emailError) {
        // Don't fail the webhook if email fails
        console.error('⚠️ Email notification failed:', emailError);
      }

    } else if (status === 'failed') {
      // Update order as failed
      await updateDocument('orders', order_id, {
        payment_status: 'failed',
      });

      console.log(`❌ Payment failed for order #${order_id}`);

      // Send failure notification
      // Note: sendOrderStatusUpdate expects OrderStatus, so we skip for payment failures
        // The order status is still 'pending' at this point
        console.log(`⚠️ Payment failed for order #${order_id}. Consider sending custom failure email.`);
    }

    // STEP 3: Respond with 200 OK to acknowledge receipt
    return NextResponse.json(
      {
        received: true,
        message: 'Webhook processed successfully',
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('❌ Webhook processing error:', error);

    // Return 500 to trigger SePay retry
    return NextResponse.json(
      { error: 'Processing failed' },
      { status: 500 }
    );
  }
}
