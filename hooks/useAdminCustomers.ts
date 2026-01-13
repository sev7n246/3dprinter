/**
 * Admin Customers Hooks
 * React Query hooks for admin customer management
 */

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAllUsers,
  updateUserRole,
  getUserStats,
  PaginatedUsers,
} from '@/lib/firebase/users';
import { User, UserRole } from '@/types/models';
import { DocumentSnapshot } from 'firebase/firestore';

// Query keys
const ADMIN_CUSTOMERS_KEY = 'admin-customers';
const CUSTOMER_STATS_KEY = 'customer-stats';

/**
 * Hook to fetch all customers for admin with pagination
 */
export function useAdminCustomers() {
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const { isLoading, isError, error, refetch } = useQuery({
    queryKey: [ADMIN_CUSTOMERS_KEY],
    queryFn: async () => {
      const result = await getAllUsers({ pageSize: 20 });
      setAllUsers(result.users);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);
      return result;
    },
    staleTime: 30 * 1000, // 30 seconds
  });

  const loadMore = useCallback(async () => {
    if (!hasMore || !lastDoc) return;

    const result = await getAllUsers({ pageSize: 20, lastDoc });
    setAllUsers((prev) => [...prev, ...result.users]);
    setLastDoc(result.lastDoc);
    setHasMore(result.hasMore);
  }, [hasMore, lastDoc]);

  const reset = useCallback(() => {
    setAllUsers([]);
    setLastDoc(null);
    setHasMore(true);
    refetch();
  }, [refetch]);

  return {
    customers: allUsers,
    isLoading,
    isError,
    error,
    hasMore,
    loadMore,
    refetch: reset,
  };
}

/**
 * Hook to fetch customer statistics
 */
export function useCustomerStats() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [CUSTOMER_STATS_KEY],
    queryFn: getUserStats,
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
 * Hook to update user role
 */
export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      role,
    }: {
      userId: string;
      role: UserRole;
    }) => {
      await updateUserRole(userId, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_CUSTOMERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [CUSTOMER_STATS_KEY] });
    },
  });
}
