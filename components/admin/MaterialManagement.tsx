'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Material } from '@/types/models';
import { formatPrice } from '@/lib/pricing/engine';
import {
  useAdminMaterials,
  useCreateMaterial,
  useUpdateMaterial,
  useDeleteMaterial,
} from '@/hooks/useAdminMaterials';
import {
  Box,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  RefreshCw,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';

// Material type options
const MATERIAL_TYPES: Material['type'][] = [
  'PLA',
  'ABS',
  'PETG',
  'TPU',
  'Nylon',
  'Resin',
  'Other',
];

// Default material properties
const DEFAULT_PROPERTIES = {
  strength: 50,
  flexibility: 50,
  durability: 50,
  printTemp: '200-220°C',
};

// Material form component
function MaterialForm({
  material,
  onClose,
  onSubmit,
  isLoading,
}: {
  material?: Material;
  onClose: () => void;
  onSubmit: (data: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    name: material?.name || '',
    type: material?.type || 'PLA' as Material['type'],
    colors: material?.colors?.join(', ') || '',
    pricePerGram: material?.pricePerGram || 0,
    density: material?.density || 1.24,
    inStock: material?.inStock ?? true,
    properties: material?.properties || DEFAULT_PROPERTIES,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Vui lòng nhập tên vật liệu');
      return;
    }

    const colorsArray = formData.colors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    onSubmit({
      name: formData.name.trim(),
      type: formData.type,
      colors: colorsArray,
      pricePerGram: Number(formData.pricePerGram),
      density: Number(formData.density),
      inStock: formData.inStock,
      properties: formData.properties,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <h2 className="text-xl font-bold text-neutral-900">
            {material ? 'Chỉnh Sửa Vật Liệu' : 'Thêm Vật Liệu Mới'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Tên Vật Liệu *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              placeholder="VD: PLA Premium"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Loại Vật Liệu
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as Material['type'] })}
              className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            >
              {MATERIAL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Colors */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Màu Sắc (phân cách bằng dấu phẩy)
            </label>
            <input
              type="text"
              value={formData.colors}
              onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
              className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              placeholder="VD: Đỏ, Xanh, Trắng, Đen"
            />
          </div>

          {/* Price and Density */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Giá/Gram (VNĐ)
              </label>
              <input
                type="number"
                value={formData.pricePerGram}
                onChange={(e) => setFormData({ ...formData, pricePerGram: Number(e.target.value) })}
                className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                min="0"
                step="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Mật Độ (g/cm³)
              </label>
              <input
                type="number"
                value={formData.density}
                onChange={(e) => setFormData({ ...formData, density: Number(e.target.value) })}
                className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Properties */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-neutral-700">
              Thuộc Tính
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-neutral-600 mb-1">
                  Độ Bền ({formData.properties.strength}%)
                </label>
                <input
                  type="range"
                  value={formData.properties.strength}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      properties: { ...formData.properties, strength: Number(e.target.value) },
                    })
                  }
                  className="w-full"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">
                  Độ Dẻo ({formData.properties.flexibility}%)
                </label>
                <input
                  type="range"
                  value={formData.properties.flexibility}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      properties: { ...formData.properties, flexibility: Number(e.target.value) },
                    })
                  }
                  className="w-full"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">
                  Độ Bền Lâu ({formData.properties.durability}%)
                </label>
                <input
                  type="range"
                  value={formData.properties.durability}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      properties: { ...formData.properties, durability: Number(e.target.value) },
                    })
                  }
                  className="w-full"
                  min="0"
                  max="100"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1">
                  Nhiệt Độ In
                </label>
                <input
                  type="text"
                  value={formData.properties.printTemp}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      properties: { ...formData.properties, printTemp: e.target.value },
                    })
                  }
                  className="w-full px-3 py-1.5 border-2 border-neutral-300 rounded-lg focus:border-primary-500 text-sm"
                  placeholder="200-220°C"
                />
              </div>
            </div>
          </div>

          {/* In Stock */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="inStock"
              checked={formData.inStock}
              onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
              className="w-5 h-5 text-primary-500 border-2 border-neutral-300 rounded focus:ring-primary-200"
            />
            <label htmlFor="inStock" className="text-sm font-medium text-neutral-700">
              Còn Hàng
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} fullWidth>
              Hủy
            </Button>
            <Button type="submit" variant="primary" isLoading={isLoading} fullWidth>
              {material ? 'Cập Nhật' : 'Thêm Mới'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Main component
export function MaterialManagement() {
  const [showForm, setShowForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);

  const { materials, isLoading, refetch } = useAdminMaterials();
  const createMutation = useCreateMaterial();
  const updateMutation = useUpdateMaterial();
  const deleteMutation = useDeleteMaterial();

  const handleCreate = async (data: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createMutation.mutateAsync(data);
      toast.success('Thêm vật liệu thành công');
      setShowForm(false);
      refetch();
    } catch (error) {
      toast.error('Thêm vật liệu thất bại');
    }
  };

  const handleUpdate = async (data: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editingMaterial) return;

    try {
      await updateMutation.mutateAsync({
        materialId: editingMaterial.id,
        data,
      });
      toast.success('Cập nhật vật liệu thành công');
      setEditingMaterial(null);
      refetch();
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  const handleDelete = async (materialId: string) => {
    if (!confirm('Bạn có chắc muốn xóa vật liệu này?')) return;

    try {
      await deleteMutation.mutateAsync(materialId);
      toast.success('Đã xóa vật liệu');
      refetch();
    } catch (error) {
      toast.error('Xóa vật liệu thất bại');
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl font-display font-semibold text-neutral-900">
              Quản Lý Vật Liệu
            </h3>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Làm mới
              </Button>
              <Button variant="primary" size="sm" onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Thêm Mới
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          {isLoading && materials.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          ) : materials.length === 0 ? (
            <div className="text-center py-12">
              <Box className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
              <p className="text-neutral-600 mb-4">Chưa có vật liệu nào</p>
              <Button variant="primary" onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Thêm Vật Liệu Đầu Tiên
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-neutral-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                      Tên
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                      Loại
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                      Màu Sắc
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-neutral-700">
                      Giá/Gram
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-neutral-700">
                      Trạng Thái
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-neutral-700">
                      Thao Tác
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {materials.map((material) => (
                    <tr
                      key={material.id}
                      className="border-b border-neutral-100 hover:bg-neutral-50"
                    >
                      <td className="py-3 px-4 text-sm font-medium text-neutral-900">
                        {material.name}
                      </td>
                      <td className="py-3 px-4 text-sm text-neutral-700">
                        <span className="px-2 py-1 bg-secondary-100 text-secondary-700 rounded-full text-xs font-medium">
                          {material.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-neutral-700">
                        <div className="flex flex-wrap gap-1">
                          {material.colors.slice(0, 3).map((color, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded text-xs"
                            >
                              {color}
                            </span>
                          ))}
                          {material.colors.length > 3 && (
                            <span className="px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded text-xs">
                              +{material.colors.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-right text-primary-600">
                        {formatPrice(material.pricePerGram)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {material.inStock ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-accent-100 text-accent-700 rounded-full text-xs font-medium">
                            <Check className="w-3 h-3" />
                            Còn Hàng
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-error-100 text-error-700 rounded-full text-xs font-medium">
                            <AlertCircle className="w-3 h-3" />
                            Hết Hàng
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setEditingMaterial(material)}
                            className="p-2 hover:bg-primary-100 rounded-lg transition-colors text-primary-600"
                            title="Chỉnh sửa"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(material.id)}
                            className="p-2 hover:bg-error-100 rounded-lg transition-colors text-error-600"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Create Form Modal */}
      {showForm && (
        <MaterialForm
          onClose={() => setShowForm(false)}
          onSubmit={handleCreate}
          isLoading={createMutation.isPending}
        />
      )}

      {/* Edit Form Modal */}
      {editingMaterial && (
        <MaterialForm
          material={editingMaterial}
          onClose={() => setEditingMaterial(null)}
          onSubmit={handleUpdate}
          isLoading={updateMutation.isPending}
        />
      )}
    </div>
  );
}
