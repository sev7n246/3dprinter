/**
 * Admin Settings Hooks
 * React Query hooks for admin settings management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAppSettings,
  updateAppSettings,
  AppSettings,
} from '@/lib/firebase/settings';

// Query keys
const APP_SETTINGS_KEY = 'app-settings';

/**
 * Hook to fetch application settings
 */
export function useAppSettings() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [APP_SETTINGS_KEY],
    queryFn: getAppSettings,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    settings: data,
    isLoading,
    isError,
    error,
    refetch,
  };
}

/**
 * Hook to update application settings
 */
export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: Partial<AppSettings>) => {
      await updateAppSettings(settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [APP_SETTINGS_KEY] });
    },
  });
}
