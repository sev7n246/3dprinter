/**
 * React Query hooks for user orders
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DocumentSnapshot } from 'firebase/firestore';
import {
  getOrdersByUser,
  getOrderById,
  createOrder,
  cancelOrder,
  CreateOrderData,
  PaginatedOrders,
} from '@/lib/firebase/orders';
import { Order, OrderStatus } from '@/types/models';
import { useState, useCallback } from 'react';

/**
 * Hook to fetch user's orders with pagination
 */
export function useUserOrders(userId: string | undefined, status?: OrderStatus) {
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);

  const query = useQuery({
    queryKey: ['orders', userId, status],
    queryFn: async (): Promise<PaginatedOrders> => {
      if (!userId) {
        return { orders: [], lastDoc: null, hasMore: false };
      }
      return getOrdersByUser({ userId, status });
    },
    enabled: !!userId,
    staleTime: 30 * 1000, // 30 seconds
  });

  const loadMore = useCallback(async () => {
    if (!userId || !query.data?.hasMore) return;

    const moreOrders = await getOrdersByUser({
      userId,
      status,
      lastDoc: lastDoc || undefined,
    });

    setLastDoc(moreOrders.lastDoc);
    return moreOrders;
  }, [userId, status, lastDoc, query.data?.hasMore]);

  return {
    orders: query.data?.orders || [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    hasMore: query.data?.hasMore || false,
    loadMore,
    refetch: query.refetch,
  };
}

/**
 * Hook to fetch a single order by ID
 */
export function useOrder(orderId: string | undefined) {
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: async (): Promise<Order | null> => {
      if (!orderId) return null;
      return getOrderById(orderId);
    },
    enabled: !!orderId,
    staleTime: 30 * 1000,
  });
}

/**
 * Hook to create a new order
 */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateOrderData) => {
      return createOrder(data);
    },
    onSuccess: (orderId, variables) => {
      // Invalidate user orders cache
      queryClient.invalidateQueries({ queryKey: ['orders', variables.userId] });
    },
  });
}

/**
 * Hook to cancel an order
 */
export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: string; reason?: string }) => {
      return cancelOrder(orderId, reason);
    },
    onSuccess: () => {
      // Invalidate all order caches
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order'] });
    },
  });
}

/**
 * Hook for order statistics (simple version for dashboard)
 */
export function useOrderStats(userId: string | undefined) {
  const { orders, isLoading } = useUserOrders(userId);

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending' || o.status === 'payment_processing').length,
    processing: orders.filter(o => o.status === 'paid' || o.status === 'printing').length,
    completed: orders.filter(o => o.status === 'completed' || o.status === 'shipped' || o.status === 'delivered').length,
  };

  return {
    stats,
    isLoading,
  };
}
