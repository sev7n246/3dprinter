import { NextRequest, NextResponse } from 'next/server';

/**
 * SePay Payment Creation API Route
 * POST /api/payment/create
 */

interface PaymentRequest {
  orderId: string;
  amount: number;
  customerInfo: {
    name: string;
    email: string;
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: PaymentRequest = await req.json();
    const { orderId, amount, customerInfo } = body;

    // Validate input
    if (!orderId || !amount || !customerInfo.name || !customerInfo.email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // SePay configuration
    const merchantId = process.env.SEPAY_MERCHANT_ID;
    const secretKey = process.env.SEPAY_SECRET_KEY;
    const apiUrl = process.env.SEPAY_API_URL;

    if (!merchantId || !secretKey || !apiUrl) {
      console.error('❌ SePay configuration missing');
      return NextResponse.json(
        { error: 'Payment configuration error' },
        { status: 500 }
      );
    }

    // Create basic auth header
    const authString = `${merchantId}:${secretKey}`;
    const authHeader = `Basic ${Buffer.from(authString).toString('base64')}`;

    // Create payment request
    const paymentData = {
      order_id: orderId,
      amount: amount,
      currency: 'VND',
      customer_name: customerInfo.name,
      customer_email: customerInfo.email,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`,
      webhook_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/sepay`,
      description: `Thanh toán đơn hàng #${orderId}`,
    };

    // Call SePay API
    const response = await fetch(`${apiUrl}/payment/create`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    });

    const data = await response.json();

    if (data.success && data.payment_url) {
      return NextResponse.json({
        success: true,
        paymentUrl: data.payment_url,
        transactionId: data.transaction_id,
      });
    } else {
      console.error('❌ SePay payment creation failed:', data);
      return NextResponse.json(
        { error: data.message || 'Failed to create payment' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('❌ Payment creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
