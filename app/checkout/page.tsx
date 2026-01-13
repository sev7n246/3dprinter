'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { useCartStore } from '@/store/cartStore';
import { useUserStore } from '@/store/userStore';
import { formatPrice, formatPrintTime } from '@/lib/pricing/engine';
import { createOrder } from '@/lib/firebase/orders';
import { OrderItem, PriceBreakdown } from '@/types/models';
import { CreditCard, Building2, Smartphone, ArrowLeft, CheckCircle } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useCartStore();
  const { user } = useUserStore();

  // Pre-fill shipping info from user's default address
  const defaultAddr = user?.defaultAddress;
  const [paymentMethod, setPaymentMethod] = useState<'credit-card' | 'bank-transfer' | 'e-wallet'>('credit-card');
  const [shippingInfo, setShippingInfo] = useState({
    fullName: defaultAddr?.fullName || user?.displayName || '',
    phone: defaultAddr?.phone || user?.phone || '',
    address: defaultAddr?.addressLine1 || '',
    addressLine2: defaultAddr?.addressLine2 || '',
    city: defaultAddr?.city || '',
    district: defaultAddr?.district || '',
    ward: defaultAddr?.ward || '',
    notes: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setShippingInfo({
      ...shippingInfo,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (!shippingInfo.fullName || !shippingInfo.phone || !shippingInfo.address || !shippingInfo.city) {
      toast.error('Vui lòng điền đầy đủ thông tin giao hàng');
      return false;
    }

    // Validate Vietnamese phone number (10-11 digits, starts with 0 or +84)
    const phoneClean = shippingInfo.phone.replace(/\s/g, '');
    if (!/^(0|\+84)[0-9]{9,10}$/.test(phoneClean)) {
      toast.error('Số điện thoại không hợp lệ');
      return false;
    }

    return true;
  };

  const handleCheckout = async () => {
    if (!validateForm()) {
      return;
    }

    if (cart.totalItems === 0) {
      toast.error('Giỏ hàng trống');
      return;
    }

    setIsProcessing(true);
    try {
      // Convert cart items to order items
      const orderItems: OrderItem[] = cart.items.map((item, index) => ({
        id: `item-${index}`,
        printJob: item.printJob,
        quantity: item.quantity,
        unitPrice: item.priceBreakdown.total,
        totalPrice: item.priceBreakdown.total * item.quantity,
      }));

      // Calculate total pricing
      const totalPricing: PriceBreakdown = {
        materialCost: cart.items.reduce((sum, item) => sum + item.priceBreakdown.materialCost * item.quantity, 0),
        laborCost: cart.items.reduce((sum, item) => sum + item.priceBreakdown.laborCost * item.quantity, 0),
        baseFee: cart.items.reduce((sum, item) => sum + item.priceBreakdown.baseFee, 0),
        shippingFee: 0, // Free shipping
        subtotal: cart.totalPrice,
        tax: 0,
        total: cart.totalPrice,
        estimatedPrintTime: cart.items.reduce((sum, item) => sum + item.priceBreakdown.estimatedPrintTime * item.quantity, 0),
      };

      // Create order in Firestore
      const orderId = await createOrder({
        userId: user?.id || 'guest',
        userEmail: user?.email || '',
        items: orderItems,
        pricing: totalPricing,
        shippingAddress: {
          fullName: shippingInfo.fullName,
          phone: shippingInfo.phone,
          addressLine1: shippingInfo.address,
          addressLine2: shippingInfo.addressLine2 || undefined,
          city: shippingInfo.city,
          district: shippingInfo.district || undefined,
          ward: shippingInfo.ward || undefined,
          country: 'Việt Nam',
        },
        customerNotes: shippingInfo.notes || undefined,
      });

      toast.success(`🎉 Đơn hàng #${orderId.slice(-6).toUpperCase()} đã được tạo thành công!`);
      clearCart();

      // Send email notifications (non-blocking)
      fetch('/api/orders/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      }).catch((err) => console.error('Failed to send order notifications:', err));

      // Redirect to dashboard or order confirmation page
      if (user) {
        router.push('/dashboard?tab=orders');
      } else {
        router.push('/');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (cart.totalItems === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardBody>
            <div className="text-center">
              <p className="text-neutral-600 mb-4">
                Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.
              </p>
              <Link href="/upload">
                <Button variant="primary" size="lg" fullWidth>
                  📤 Upload Model
                </Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-neutral-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <h1 className="text-2xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
                🖨️ 3D Print SaaS
              </h1>
            </Link>
            <Link href="/cart">
              <Button variant="ghost" size="md">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Quay Lại Giỏ Hàng
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Checkout Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-display font-bold text-neutral-900 mb-2">
              Thanh Toán
            </h1>
            <p className="text-neutral-600">
              Vui lòng điền thông tin giao hàng và chọn phương thức thanh toán
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Forms */}
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Information */}
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-display font-semibold text-neutral-900">
                    Thông Tin Giao Hàng
                  </h3>
                </CardHeader>
                <CardBody>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Họ và tên"
                        name="fullName"
                        value={shippingInfo.fullName}
                        onChange={handleInputChange}
                        placeholder="Nguyễn Văn A"
                        required
                      />
                      <Input
                        label="Số điện thoại"
                        name="phone"
                        value={shippingInfo.phone}
                        onChange={handleInputChange}
                        placeholder="0912345678"
                        required
                      />
                    </div>

                    <Input
                      label="Địa chỉ"
                      name="address"
                      value={shippingInfo.address}
                      onChange={handleInputChange}
                      placeholder="Số nhà, tên đường"
                      required
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Input
                        label="Phường/Xã"
                        name="ward"
                        value={shippingInfo.ward}
                        onChange={handleInputChange}
                        placeholder="Phường 1"
                      />
                      <Input
                        label="Quận/Huyện"
                        name="district"
                        value={shippingInfo.district}
                        onChange={handleInputChange}
                        placeholder="Quận 1"
                      />
                      <Input
                        label="Tỉnh/Thành phố"
                        name="city"
                        value={shippingInfo.city}
                        onChange={handleInputChange}
                        placeholder="TP. Hồ Chí Minh"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-2">
                        Ghi chú (tuỳ chọn)
                      </label>
                      <textarea
                        name="notes"
                        value={shippingInfo.notes}
                        onChange={handleInputChange}
                        placeholder="Ghi chú thêm cho đơn hàng..."
                        rows={3}
                        className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                </CardBody>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-display font-semibold text-neutral-900">
                    Phương Thức Thanh Toán
                  </h3>
                </CardHeader>
                <CardBody>
                  <div className="space-y-3">
                    <button
                      onClick={() => setPaymentMethod('credit-card')}
                      className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-all ${
                        paymentMethod === 'credit-card'
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <CreditCard className="w-6 h-6 text-primary-600" />
                      <div className="flex-1 text-left">
                        <p className="font-medium text-neutral-900">Thẻ tín dụng/ghi nợ</p>
                        <p className="text-sm text-neutral-600">Visa, Mastercard, JCB</p>
                      </div>
                      {paymentMethod === 'credit-card' && (
                        <CheckCircle className="w-5 h-5 text-primary-600" />
                      )}
                    </button>

                    <button
                      onClick={() => setPaymentMethod('bank-transfer')}
                      className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-all ${
                        paymentMethod === 'bank-transfer'
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <Building2 className="w-6 h-6 text-primary-600" />
                      <div className="flex-1 text-left">
                        <p className="font-medium text-neutral-900">Chuyển khoản ngân hàng</p>
                        <p className="text-sm text-neutral-600">Vietcombank, ACB, Techcombank</p>
                      </div>
                      {paymentMethod === 'bank-transfer' && (
                        <CheckCircle className="w-5 h-5 text-primary-600" />
                      )}
                    </button>

                    <button
                      onClick={() => setPaymentMethod('e-wallet')}
                      className={`w-full flex items-center gap-4 p-4 border-2 rounded-lg transition-all ${
                        paymentMethod === 'e-wallet'
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <Smartphone className="w-6 h-6 text-primary-600" />
                      <div className="flex-1 text-left">
                        <p className="font-medium text-neutral-900">Ví điện tử</p>
                        <p className="text-sm text-neutral-600">Momo, ZaloPay, ShopeePay</p>
                      </div>
                      {paymentMethod === 'e-wallet' && (
                        <CheckCircle className="w-5 h-5 text-primary-600" />
                      )}
                    </button>
                  </div>
                </CardBody>
              </Card>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <h3 className="text-xl font-display font-semibold text-neutral-900">
                    Tóm Tắt Đơn Hàng
                  </h3>
                </CardHeader>

                <CardBody>
                  <div className="space-y-4">
                    {/* Order Items */}
                    <div className="space-y-3">
                      {cart.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <div className="flex-1">
                            <p className="font-medium text-neutral-900">
                              Mô hình 3D #{item.printJob.modelFileId.substring(0, 8)}
                            </p>
                            <p className="text-neutral-600">
                              {item.printJob.settings.materialId} • x{item.quantity}
                            </p>
                          </div>
                          <p className="font-medium text-neutral-900">
                            {formatPrice(item.priceBreakdown.total * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-neutral-200 pt-4 space-y-2">
                      <div className="flex justify-between text-sm text-neutral-700">
                        <span>Tạm tính</span>
                        <span className="font-medium">{formatPrice(cart.totalPrice)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-neutral-700">
                        <span>Phí vận chuyển</span>
                        <span className="font-medium text-accent-600">Miễn phí</span>
                      </div>
                      <div className="border-t border-neutral-200 pt-2">
                        <div className="flex justify-between">
                          <span className="font-semibold text-neutral-900">Tổng cộng</span>
                          <span className="text-xl font-bold text-primary-600">
                            {formatPrice(cart.totalPrice)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Print Time */}
                    <div className="bg-neutral-50 rounded-lg p-3 text-sm">
                      <p className="font-medium text-neutral-700 mb-1">
                        ⏱️ Thời gian in dự kiến:
                      </p>
                      <p className="text-neutral-600">
                        {formatPrintTime(
                          cart.items.reduce(
                            (total, item) =>
                              total + item.priceBreakdown.estimatedPrintTime * item.quantity,
                            0
                          )
                        )}
                      </p>
                    </div>
                  </div>
                </CardBody>

                <CardFooter>
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={handleCheckout}
                    isLoading={isProcessing}
                  >
                    {isProcessing ? 'Đang xử lý...' : '💳 Xác Nhận Thanh Toán'}
                  </Button>

                  <div className="text-center mt-4">
                    <p className="text-xs text-neutral-500">
                      Bằng việc thanh toán, bạn đồng ý với{' '}
                      <Link href="/terms" className="text-primary-600 hover:underline">
                        Điều khoản dịch vụ
                      </Link>
                    </p>
                  </div>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
