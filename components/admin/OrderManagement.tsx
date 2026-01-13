'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Order, OrderStatus } from '@/types/models';
import { formatPrice } from '@/lib/pricing/engine';
import { Timestamp } from 'firebase/firestore';
import {
  useAdminOrders,
  useUpdateOrderStatus,
  useCancelOrderAdmin,
} from '@/hooks/useAdminOrders';
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Printer,
  CreditCard,
  Eye,
  Loader2,
  RefreshCw,
  ChevronDown,
  X,
} from 'lucide-react';

// Helper to format Firestore Timestamp
function formatDate(timestamp: Timestamp | undefined): string {
  if (!timestamp) return '-';
  const date = timestamp.toDate();
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Status filter options
const STATUS_FILTERS: { value: OrderStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'pending', label: 'Chờ xử lý' },
  { value: 'payment_processing', label: 'Đang thanh toán' },
  { value: 'paid', label: 'Đã thanh toán' },
  { value: 'printing', label: 'Đang in' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'shipped', label: 'Đang giao' },
  { value: 'delivered', label: 'Đã giao' },
  { value: 'cancelled', label: 'Đã hủy' },
];

// Status badge component
function StatusBadge({ status }: { status: OrderStatus }) {
  const badges = {
    pending: { label: 'Chờ xử lý', color: 'bg-warning-100 text-warning-700', icon: Clock },
    payment_processing: { label: 'Đang thanh toán', color: 'bg-warning-100 text-warning-700', icon: CreditCard },
    paid: { label: 'Đã thanh toán', color: 'bg-primary-100 text-primary-700', icon: CheckCircle },
    printing: { label: 'Đang in', color: 'bg-secondary-100 text-secondary-700', icon: Printer },
    completed: { label: 'Hoàn thành', color: 'bg-accent-100 text-accent-700', icon: CheckCircle },
    shipped: { label: 'Đang giao', color: 'bg-primary-100 text-primary-700', icon: Truck },
    delivered: { label: 'Đã giao', color: 'bg-accent-100 text-accent-700', icon: Package },
    cancelled: { label: 'Đã hủy', color: 'bg-error-100 text-error-700', icon: XCircle },
  };

  const badge = badges[status as keyof typeof badges] || badges.pending;
  const Icon = badge.icon;

  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${badge.color}`}>
      <Icon className="w-4 h-4" />
      {badge.label}
    </span>
  );
}

// Order detail modal
function OrderDetailModal({
  order,
  onClose,
  onStatusChange,
  isUpdating,
}: {
  order: Order;
  onClose: () => void;
  onStatusChange: (status: OrderStatus, note?: string) => void;
  isUpdating: boolean;
}) {
  const [newStatus, setNewStatus] = useState<OrderStatus>(order.status);
  const [statusNote, setStatusNote] = useState('');

  const handleStatusUpdate = () => {
    if (newStatus !== order.status) {
      onStatusChange(newStatus, statusNote);
    }
  };

  // Next status options based on current status
  const getNextStatusOptions = (current: OrderStatus): OrderStatus[] => {
    const flow: Record<OrderStatus, OrderStatus[]> = {
      pending: ['payment_processing', 'cancelled'],
      payment_processing: ['paid', 'pending', 'cancelled'],
      paid: ['printing', 'cancelled'],
      printing: ['completed', 'cancelled'],
      completed: ['shipped'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: [],
    };
    return flow[current] || [];
  };

  const nextOptions = getNextStatusOptions(order.status);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">
              Đơn Hàng #{order.orderNumber}
            </h2>
            <p className="text-sm text-neutral-600 mt-1">
              Tạo lúc: {formatDate(order.createdAt)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-neutral-700">Trạng thái:</span>
            <StatusBadge status={order.status} />
          </div>

          {/* Customer Info */}
          <div className="bg-neutral-50 p-4 rounded-lg">
            <h3 className="font-semibold text-neutral-900 mb-3">Thông Tin Khách Hàng</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-neutral-600">Email:</span>
                <p className="font-medium">{order.userEmail}</p>
              </div>
              <div>
                <span className="text-neutral-600">Thanh toán:</span>
                <p className="font-medium">
                  {order.paymentStatus === 'completed' ? '✅ Đã thanh toán' : '⏳ Chưa thanh toán'}
                </p>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-neutral-50 p-4 rounded-lg">
            <h3 className="font-semibold text-neutral-900 mb-3">Địa Chỉ Giao Hàng</h3>
            <div className="text-sm space-y-1">
              <p className="font-medium">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && (
                <p>{order.shippingAddress.addressLine2}</p>
              )}
              <p>
                {order.shippingAddress.ward && `${order.shippingAddress.ward}, `}
                {order.shippingAddress.district && `${order.shippingAddress.district}, `}
                {order.shippingAddress.city}
              </p>
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h3 className="font-semibold text-neutral-900 mb-3">Sản Phẩm</h3>
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border border-neutral-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-neutral-900">{item.printJob.modelFileId || 'Model'}</p>
                    <p className="text-sm text-neutral-600">
                      {item.printJob.settings.materialId} • {item.printJob.settings.layerHeight}mm •
                      x{item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold text-primary-600">
                    {formatPrice(item.totalPrice)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-primary-50 p-4 rounded-lg">
            <h3 className="font-semibold text-neutral-900 mb-3">Chi Tiết Thanh Toán</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Tạm tính:</span>
                <span>{formatPrice(order.pricing.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Phí vận chuyển:</span>
                <span>{formatPrice(order.pricing.shippingFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-primary-200">
                <span>Tổng cộng:</span>
                <span className="text-primary-600">{formatPrice(order.pricing.total)}</span>
              </div>
            </div>
          </div>

          {/* Customer Notes */}
          {order.customerNotes && (
            <div className="bg-warning-50 p-4 rounded-lg">
              <h3 className="font-semibold text-neutral-900 mb-2">Ghi Chú Khách Hàng</h3>
              <p className="text-sm text-neutral-700">{order.customerNotes}</p>
            </div>
          )}

          {/* Status Update */}
          {nextOptions.length > 0 && (
            <div className="border-t border-neutral-200 pt-6">
              <h3 className="font-semibold text-neutral-900 mb-3">Cập Nhật Trạng Thái</h3>
              <div className="space-y-3">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                >
                  <option value={order.status}>-- Giữ nguyên --</option>
                  {nextOptions.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_FILTERS.find((s) => s.value === status)?.label || status}
                    </option>
                  ))}
                </select>
                <textarea
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Ghi chú (tùy chọn)..."
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  rows={2}
                />
                <Button
                  variant="primary"
                  onClick={handleStatusUpdate}
                  isLoading={isUpdating}
                  disabled={newStatus === order.status}
                >
                  Cập Nhật Trạng Thái
                </Button>
              </div>
            </div>
          )}

          {/* Status History */}
          {order.statusHistory && order.statusHistory.length > 0 && (
            <div>
              <h3 className="font-semibold text-neutral-900 mb-3">Lịch Sử Trạng Thái</h3>
              <div className="space-y-2">
                {order.statusHistory.map((history, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 text-sm p-2 bg-neutral-50 rounded"
                  >
                    <StatusBadge status={history.status} />
                    <span className="text-neutral-600">
                      {history.timestamp?.toDate?.()
                        ? formatDate(history.timestamp)
                        : '-'}
                    </span>
                    {history.note && (
                      <span className="text-neutral-500 italic">- {history.note}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Main component
export function OrderManagement() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const {
    orders,
    isLoading,
    hasMore,
    loadMore,
    refetch,
  } = useAdminOrders(statusFilter === 'all' ? undefined : statusFilter);

  const updateStatusMutation = useUpdateOrderStatus();
  const cancelOrderMutation = useCancelOrderAdmin();

  const handleStatusChange = async (orderId: string, status: OrderStatus, note?: string) => {
    try {
      await updateStatusMutation.mutateAsync({ orderId, status, note });
      toast.success('Cập nhật trạng thái thành công');
      setSelectedOrder(null);
      refetch();
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;

    try {
      await cancelOrderMutation.mutateAsync({ orderId, reason: 'Admin hủy đơn hàng' });
      toast.success('Đã hủy đơn hàng');
      refetch();
    } catch (error) {
      toast.error('Hủy đơn hàng thất bại');
    }
  };

  // Get order item summary
  const getOrderSummary = (order: Order) => {
    const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const firstItem = order.items[0]?.printJob.modelFileId || '-';
    return { totalItems, firstItem };
  };

  return (
    <div className="space-y-4">
      {/* Header with filter */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl font-display font-semibold text-neutral-900">
              Quản Lý Đơn Hàng
            </h3>
            <div className="flex items-center gap-3">
              {/* Status Filter */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
                  className="appearance-none pl-4 pr-10 py-2 border-2 border-neutral-300 rounded-lg bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-200 text-sm"
                >
                  {STATUS_FILTERS.map((filter) => (
                    <option key={filter.value} value={filter.value}>
                      {filter.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              </div>

              {/* Refresh Button */}
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Làm mới
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          {isLoading && orders.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
              <p className="text-neutral-600">Không có đơn hàng nào</p>
            </div>
          ) : (
            <>
              {/* Orders Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Mã ĐH
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Khách Hàng
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Sản Phẩm
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Trạng Thái
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-neutral-700">
                        Tổng Tiền
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Ngày Tạo
                      </th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-neutral-700">
                        Thao Tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const summary = getOrderSummary(order);
                      return (
                        <tr
                          key={order.id}
                          className="border-b border-neutral-100 hover:bg-neutral-50"
                        >
                          <td className="py-3 px-4 text-sm font-medium text-neutral-900">
                            #{order.orderNumber}
                          </td>
                          <td className="py-3 px-4 text-sm text-neutral-700">
                            <div>
                              <p className="font-medium">{order.shippingAddress.fullName}</p>
                              <p className="text-xs text-neutral-500">{order.userEmail}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-neutral-700">
                            <div>
                              <p className="truncate max-w-[200px]">{summary.firstItem}</p>
                              <p className="text-xs text-neutral-500">
                                x{summary.totalItems} sản phẩm
                              </p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="py-3 px-4 text-sm font-semibold text-right text-primary-600">
                            {formatPrice(order.pricing.total)}
                          </td>
                          <td className="py-3 px-4 text-sm text-neutral-600">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => setSelectedOrder(order)}
                                className="p-2 hover:bg-primary-100 rounded-lg transition-colors text-primary-600"
                                title="Xem chi tiết"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {order.status !== 'cancelled' && order.status !== 'delivered' && (
                                <button
                                  onClick={() => handleCancelOrder(order.id)}
                                  className="p-2 hover:bg-error-100 rounded-lg transition-colors text-error-600"
                                  title="Hủy đơn"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Load More */}
              {hasMore && (
                <div className="text-center mt-4">
                  <Button variant="outline" onClick={loadMore} isLoading={isLoading}>
                    Tải Thêm
                  </Button>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={(status, note) =>
            handleStatusChange(selectedOrder.id, status, note)
          }
          isUpdating={updateStatusMutation.isPending}
        />
      )}
    </div>
  );
}
