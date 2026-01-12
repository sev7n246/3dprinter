'use client';

/**
 * Price Calculator Display Component
 */

import React from 'react';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PriceBreakdown } from '@/types/models';
import { formatPrice, formatPrintTime } from '@/lib/pricing/engine';

interface PriceCalculatorProps {
  priceBreakdown: PriceBreakdown | null;
  isCalculating?: boolean;
  onAddToCart?: () => void;
}

export const PriceCalculator: React.FC<PriceCalculatorProps> = ({
  priceBreakdown,
  isCalculating = false,
  onAddToCart,
}) => {
  if (!priceBreakdown && !isCalculating) {
    return (
      <Card variant="bordered" padding="md">
        <CardHeader title="Báo Giá" />
        <CardBody>
          <p className="text-neutral-500 text-center py-8">
            Hoàn tất các bước trên để xem giá
          </p>
        </CardBody>
      </Card>
    );
  }

  if (isCalculating) {
    return (
      <Card variant="bordered" padding="md">
        <CardHeader title="Báo Giá" />
        <CardBody>
          <div className="flex flex-col items-center justify-center py-8">
            <div className="animate-spin text-4xl mb-4">⚙️</div>
            <p className="text-neutral-600">Đang tính toán giá...</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card variant="elevated" padding="lg" className="sticky top-6">
      <CardHeader
        title="Báo Giá Chi Tiết"
        description={`Thời gian in: ${formatPrintTime(priceBreakdown!.estimatedPrintTime)}`}
      />
      <CardBody>
        <div className="space-y-3">
          {/* Material Cost */}
          <div className="flex justify-between items-center pb-2 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <span className="text-lg">🧱</span>
              <span className="text-sm text-neutral-700">Chi phí vật liệu</span>
            </div>
            <span className="font-mono font-semibold text-neutral-900">
              {formatPrice(priceBreakdown!.materialCost)}
            </span>
          </div>

          {/* Labor Cost */}
          <div className="flex justify-between items-center pb-2 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <span className="text-lg">⏱️</span>
              <span className="text-sm text-neutral-700">Chi phí công</span>
            </div>
            <span className="font-mono font-semibold text-neutral-900">
              {formatPrice(priceBreakdown!.laborCost)}
            </span>
          </div>

          {/* Base Fee */}
          <div className="flex justify-between items-center pb-2 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <span className="text-lg">📋</span>
              <span className="text-sm text-neutral-700">Phí cơ bản</span>
            </div>
            <span className="font-mono font-semibold text-neutral-900">
              {formatPrice(priceBreakdown!.baseFee)}
            </span>
          </div>

          {/* Subtotal */}
          <div className="flex justify-between items-center pt-2">
            <span className="text-sm font-medium text-neutral-700">Tạm tính</span>
            <span className="font-mono font-semibold text-neutral-900">
              {formatPrice(priceBreakdown!.subtotal)}
            </span>
          </div>

          {/* Tax */}
          <div className="flex justify-between items-center">
            <span className="text-sm text-neutral-600">VAT (10%)</span>
            <span className="font-mono text-neutral-700">
              {formatPrice(priceBreakdown!.tax)}
            </span>
          </div>

          {/* Shipping */}
          <div className="flex justify-between items-center pb-3 border-b-2 border-neutral-300">
            <div className="flex items-center gap-2">
              <span className="text-lg">🚚</span>
              <span className="text-sm text-neutral-600">Phí vận chuyển</span>
            </div>
            <span className="font-mono text-neutral-700">
              {formatPrice(priceBreakdown!.shippingFee)}
            </span>
          </div>

          {/* Total */}
          <div className="flex justify-between items-center pt-3 bg-primary-50 p-4 -mx-4">
            <span className="text-lg font-display font-bold text-neutral-900">
              Tổng Cộng
            </span>
            <span className="text-2xl font-display font-bold text-primary-600">
              {formatPrice(priceBreakdown!.total)}
            </span>
          </div>
        </div>

        {/* Estimated Print Info */}
        <div className="mt-4 p-3 bg-info-50 border-l-4 border-info-500">
          <div className="flex items-start gap-2">
            <span className="text-lg">💡</span>
            <div className="text-sm text-info-800">
              <p className="font-semibold mb-1">Thông tin in:</p>
              <ul className="space-y-1">
                <li>• Thời gian in ước tính: <strong>{formatPrintTime(priceBreakdown!.estimatedPrintTime)}</strong></li>
                <li>• Sản xuất: 1-2 ngày làm việc</li>
                <li>• Giao hàng: 2-3 ngày làm việc</li>
              </ul>
            </div>
          </div>
        </div>
      </CardBody>

      {onAddToCart && (
        <CardFooter>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={onAddToCart}
          >
            🛒 Thêm Vào Giỏ Hàng
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};
