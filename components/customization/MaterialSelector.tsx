'use client';

/**
 * Material Selector Component
 */

import React from 'react';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Material } from '@/types/models';
import clsx from 'clsx';

interface MaterialSelectorProps {
  materials: Material[];
  selectedMaterialId?: string;
  onSelect: (materialId: string) => void;
}

export const MaterialSelector: React.FC<MaterialSelectorProps> = ({
  materials,
  selectedMaterialId,
  onSelect,
}) => {
  if (materials.length === 0) {
    return (
      <Card variant="bordered" padding="md">
        <CardHeader title="Chọn Vật Liệu" />
        <CardBody>
          <p className="text-neutral-500 text-center py-8">
            Không có vật liệu khả dụng
          </p>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card variant="bordered" padding="md">
      <CardHeader
        title="Chọn Vật Liệu"
        description="Chọn loại vật liệu phù hợp cho model của bạn"
      />
      <CardBody>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {materials.map((material) => (
            <div
              key={material.id}
              onClick={() => material.inStock && onSelect(material.id)}
              className={clsx(
                'p-4 border-2 rounded-none cursor-pointer transition-all duration-200',
                selectedMaterialId === material.id
                  ? 'border-primary-500 bg-primary-50 shadow-md'
                  : material.inStock
                  ? 'border-neutral-300 hover:border-primary-300 hover:bg-neutral-50'
                  : 'border-neutral-200 bg-neutral-100 opacity-50 cursor-not-allowed'
              )}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-display font-semibold text-lg text-neutral-900">
                    {material.name}
                  </h4>
                  <span className="text-xs font-mono text-neutral-600 bg-neutral-200 px-2 py-0.5">
                    {material.type}
                  </span>
                </div>
                {selectedMaterialId === material.id && (
                  <div className="text-primary-600 text-xl">✓</div>
                )}
              </div>

              <p className="text-sm text-neutral-600 mb-3">
                {material.pricePerGram.toLocaleString('vi-VN')} VNĐ/gram
              </p>

              <div className="flex flex-wrap gap-1 mb-3">
                {material.colors.slice(0, 5).map((color, idx) => (
                  <div
                    key={idx}
                    className="w-6 h-6 border border-neutral-300"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
                {material.colors.length > 5 && (
                  <div className="w-6 h-6 bg-neutral-200 border border-neutral-300 flex items-center justify-center text-xs text-neutral-600">
                    +{material.colors.length - 5}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1">
                  <span className="text-neutral-500">💪</span>
                  <span className="text-neutral-600">
                    Độ bền: {material.properties.strength}/10
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-neutral-500">🔄</span>
                  <span className="text-neutral-600">
                    Độ dẻo: {material.properties.flexibility}/10
                  </span>
                </div>
              </div>

              {!material.inStock && (
                <div className="mt-2 text-xs text-error-600 font-semibold">
                  ❌ Tạm hết hàng
                </div>
              )}
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
};
