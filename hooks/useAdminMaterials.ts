/**
 * Admin Materials Hooks
 * React Query hooks for admin material management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAllMaterials,
  getMaterial,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from '@/lib/firebase/firestore';
import { Material } from '@/types/models';

// Query keys
const ADMIN_MATERIALS_KEY = 'admin-materials';
const MATERIAL_DETAIL_KEY = 'material-detail';

/**
 * Hook to fetch all materials for admin
 */
export function useAdminMaterials() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [ADMIN_MATERIALS_KEY],
    queryFn: getAllMaterials,
    staleTime: 60 * 1000, // 1 minute
  });

  return {
    materials: data || [],
    isLoading,
    isError,
    error,
    refetch,
  };
}

/**
 * Hook to fetch single material details
 */
export function useMaterialDetail(materialId: string | null) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [MATERIAL_DETAIL_KEY, materialId],
    queryFn: () => (materialId ? getMaterial(materialId) : null),
    enabled: !!materialId,
    staleTime: 30 * 1000,
  });

  return {
    material: data,
    isLoading,
    isError,
    refetch,
  };
}

/**
 * Hook to create a new material
 */
export function useCreateMaterial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>) => {
      return createMaterial(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_MATERIALS_KEY] });
    },
  });
}

/**
 * Hook to update a material
 */
export function useUpdateMaterial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      materialId,
      data,
    }: {
      materialId: string;
      data: Partial<Material>;
    }) => {
      await updateMaterial(materialId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_MATERIALS_KEY] });
      queryClient.invalidateQueries({ queryKey: [MATERIAL_DETAIL_KEY] });
    },
  });
}

/**
 * Hook to delete a material
 */
export function useDeleteMaterial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (materialId: string) => {
      await deleteMaterial(materialId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_MATERIALS_KEY] });
    },
  });
}
