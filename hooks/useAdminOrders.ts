/**
 * Admin Orders Hooks
 * React Query hooks for admin order management
 */

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAllOrders,
  getOrderStats,
  updateOrderStatus,
  updatePaymentStatus,
  cancelOrder,
  addAdminNote,
  getOrderById,
  PaginatedOrders,
} from '@/lib/firebase/orders';
import { Order, OrderStatus, PaymentStatus } from '@/types/models';
import { DocumentSnapshot } from 'firebase/firestore';

// Query keys
const ADMIN_ORDERS_KEY = 'admin-orders';
const ORDER_STATS_KEY = 'order-stats';
const ORDER_DETAIL_KEY = 'order-detail';

/**
 * Hook to fetch all orders for admin with pagination
 */
export function useAdminOrders(status?: OrderStatus) {
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const { isLoading, isError, error, refetch } = useQuery({
    queryKey: [ADMIN_ORDERS_KEY, status],
    queryFn: async () => {
      const result = await getAllOrders({ pageSize: 20, status });
      setAllOrders(result.orders);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);
      return result;
    },
    staleTime: 30 * 1000, // 30 seconds
  });

  const loadMore = useCallback(async () => {
    if (!hasMore || !lastDoc) return;

    const result = await getAllOrders({ pageSize: 20, lastDoc, status });
    setAllOrders((prev) => [...prev, ...result.orders]);
    setLastDoc(result.lastDoc);
    setHasMore(result.hasMore);
  }, [hasMore, lastDoc, status]);

  const reset = useCallback(() => {
    setAllOrders([]);
    setLastDoc(null);
    setHasMore(true);
    refetch();
  }, [refetch]);

  return {
    orders: allOrders,
    isLoading,
    isError,
    error,
    hasMore,
    loadMore,
    refetch: reset,
  };
}

/**
 * Hook to fetch order statistics for admin dashboard
 */
export function useOrderStats() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [ORDER_STATS_KEY],
    queryFn: getOrderStats,
    staleTime: 60 * 1000, // 1 minute
  });

  return {
    stats: data,
    isLoading,
    isError,
    refetch,
  };
}

/**
 * Hook to fetch single order details
 */
export function useOrderDetail(orderId: string | null) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [ORDER_DETAIL_KEY, orderId],
    queryFn: () => (orderId ? getOrderById(orderId) : null),
    enabled: !!orderId,
    staleTime: 30 * 1000,
  });

  return {
    order: data,
    isLoading,
    isError,
    refetch,
  };
}

/**
 * Hook to update order status
 */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      status,
      note,
    }: {
      orderId: string;
      status: OrderStatus;
      note?: string;
    }) => {
      await updateOrderStatus(orderId, status, note);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_ORDERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_STATS_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_DETAIL_KEY] });
    },
  });
}

/**
 * Hook to update payment status
 */
export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      paymentStatus,
      transactionId,
      paidAmount,
    }: {
      orderId: string;
      paymentStatus: PaymentStatus;
      transactionId?: string;
      paidAmount?: number;
    }) => {
      await updatePaymentStatus(orderId, paymentStatus, transactionId, paidAmount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_ORDERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_STATS_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_DETAIL_KEY] });
    },
  });
}

/**
 * Hook to cancel order
 */
export function useCancelOrderAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: string; reason?: string }) => {
      await cancelOrder(orderId, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_ORDERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_STATS_KEY] });
    },
  });
}

/**
 * Hook to add admin note
 */
export function useAddAdminNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, note }: { orderId: string; note: string }) => {
      await addAdminNote(orderId, note);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORDER_DETAIL_KEY] });
    },
  });
}
