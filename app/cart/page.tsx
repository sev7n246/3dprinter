'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { useCartStore } from '@/store/cartStore';
import { formatPrice, formatPrintTime } from '@/lib/pricing/engine';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const { cart, removeItem, updateQuantity, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = async () => {
    if (cart.totalItems === 0) {
      toast.error('Giỏ hàng trống');
      return;
    }

    setIsProcessing(true);
    try {
      // TODO: Create order in Firestore
      // TODO: Redirect to payment
      toast.success('Đang chuyển đến thanh toán...');
      // Simulate delay
      await new Promise((resolve) => setTimeout(resolve, 1500));
      router.push('/checkout');
    } catch (error) {
      toast.error('Có lỗi xảy ra, vui lòng thử lại');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClearCart = () => {
    if (confirm('Bạn có chắc muốn xóa tất cả sản phẩm trong giỏ hàng?')) {
      clearCart();
      toast.success('Đã xóa giỏ hàng');
    }
  };

  if (cart.totalItems === 0) {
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
              <Link href="/upload">
                <Button variant="primary" size="md">
                  📤 Upload Model
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Empty Cart */}
        <div className="container mx-auto px-6 py-20">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <ShoppingBag className="w-24 h-24 mx-auto text-neutral-300" />
            </div>
            <h2 className="text-3xl font-display font-bold text-neutral-900 mb-4">
              Giỏ Hàng Trống
            </h2>
            <p className="text-lg text-neutral-600 mb-8">
              Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy upload mô hình 3D để bắt đầu!
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/">
                <Button variant="outline" size="lg">
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Trang Chủ
                </Button>
              </Link>
              <Link href="/upload">
                <Button variant="primary" size="lg">
                  📤 Upload Model Ngay
                </Button>
              </Link>
            </div>
          </div>
        </div>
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
            <div className="flex items-center gap-4">
              <Link href="/upload">
                <Button variant="outline" size="md">
                  📤 Upload Thêm
                </Button>
              </Link>
              <div className="relative">
                <Button variant="ghost" size="md">
                  🛒 Giỏ Hàng ({cart.totalItems})
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Cart Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-display font-bold text-neutral-900 mb-2">
              Giỏ Hàng
            </h1>
            <p className="text-neutral-600">
              Bạn có {cart.totalItems} sản phẩm trong giỏ hàng
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <Card key={item.id}>
                  <CardBody>
                    <div className="flex gap-6">
                      {/* Item Image/Preview */}
                      <div className="w-32 h-32 bg-neutral-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <div className="text-4xl">🖨️</div>
                      </div>

                      {/* Item Details */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                          Mô Hình 3D #{item.printJob.modelFileId.substring(0, 8)}
                        </h3>

                        <div className="space-y-1 text-sm text-neutral-600">
                          <p>
                            <span className="font-medium">Vật liệu:</span> {item.printJob.settings.materialId}
                          </p>
                          <p>
                            <span className="font-medium">Màu sắc:</span> {item.printJob.settings.color}
                          </p>
                          <p>
                            <span className="font-medium">Layer:</span> {item.printJob.settings.layerHeight}mm
                          </p>
                          <p>
                            <span className="font-medium">Infill:</span> {item.printJob.settings.infillDensity}%
                          </p>
                          <p>
                            <span className="font-medium">Thời gian in:</span>{' '}
                            {formatPrintTime(item.priceBreakdown.estimatedPrintTime)}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3 mt-4">
                          <div className="flex items-center border border-neutral-300 rounded-lg">
                            <button
                              onClick={() => {
                                if (item.quantity > 1) {
                                  updateQuantity(item.id, item.quantity - 1);
                                }
                              }}
                              className="p-2 hover:bg-neutral-100 transition-colors disabled:opacity-50"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="px-4 py-2 font-medium min-w-[3rem] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-2 hover:bg-neutral-100 transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <button
                            onClick={() => {
                              removeItem(item.id);
                              toast.success('Đã xóa khỏi giỏ hàng');
                            }}
                            className="p-2 text-error-600 hover:bg-error-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>

                      {/* Item Price */}
                      <div className="text-right flex-shrink-0">
                        <p className="text-2xl font-bold text-primary-600">
                          {formatPrice(item.priceBreakdown.total * item.quantity)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-sm text-neutral-500 mt-1">
                            {formatPrice(item.priceBreakdown.total)} × {item.quantity}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}

              {/* Clear Cart Button */}
              <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={handleClearCart}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Xóa Tất Cả
                </Button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-display font-semibold text-neutral-900">
                    Tổng Đơn Hàng
                  </h3>
                </CardHeader>

                <CardBody>
                  <div className="space-y-3">
                    {/* Subtotal */}
                    <div className="flex justify-between text-neutral-700">
                      <span>Tạm tính ({cart.totalItems} sản phẩm)</span>
                      <span className="font-medium">{formatPrice(cart.totalPrice)}</span>
                    </div>

                    {/* Shipping */}
                    <div className="flex justify-between text-neutral-700">
                      <span>Phí vận chuyển</span>
                      <span className="font-medium">Miễn phí</span>
                    </div>

                    <div className="border-t border-neutral-200 pt-3">
                      <div className="flex justify-between text-lg font-bold text-neutral-900">
                        <span>Tổng cộng</span>
                        <span className="text-primary-600">{formatPrice(cart.totalPrice)}</span>
                      </div>
                    </div>

                    {/* Estimated Time */}
                    <div className="bg-neutral-50 rounded-lg p-3 text-sm text-neutral-600">
                      <p className="font-medium mb-1">⏱️ Thời gian in dự kiến:</p>
                      <p>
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
                    {isProcessing ? 'Đang xử lý...' : '💳 Tiến Hành Thanh Toán'}
                  </Button>

                  <div className="text-center mt-4">
                    <Link href="/upload" className="text-sm text-primary-600 hover:text-primary-700">
                      ← Tiếp tục mua sắm
                    </Link>
                  </div>
                </CardFooter>
              </Card>

              {/* Payment Methods */}
              <Card className="mt-4">
                <CardBody>
                  <p className="text-sm font-medium text-neutral-700 mb-3">
                    Phương thức thanh toán:
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <span>💳</span>
                      <span>Thẻ tín dụng/ghi nợ</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <span>🏦</span>
                      <span>Chuyển khoản ngân hàng</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <span>📱</span>
                      <span>Ví điện tử (Momo, ZaloPay)</span>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
