'use client';

/**
 * Model Statistics Display Component
 */

import React from 'react';
import { ModelGeometry } from '@/types/models';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';

interface ModelStatsProps {
  geometry: ModelGeometry;
  scale?: number;
}

export const ModelStats: React.FC<ModelStatsProps> = ({ geometry, scale = 100 }) => {
  const scaledGeometry = scale !== 100 ? scaleGeometry(geometry, scale) : geometry;

  const stats = [
    {
      label: 'Kích thước (L×W×H)',
      value: `${scaledGeometry.dimensions.x.toFixed(1)} × ${scaledGeometry.dimensions.y.toFixed(1)} × ${scaledGeometry.dimensions.z.toFixed(1)} mm`,
      icon: '📏',
    },
    {
      label: 'Thể tích',
      value: `${scaledGeometry.volume.toFixed(2)} cm³`,
      icon: '📦',
    },
    {
      label: 'Diện tích bề mặt',
      value: `${scaledGeometry.surfaceArea.toFixed(2)} cm²`,
      icon: '🔳',
    },
    {
      label: 'Số polygon',
      value: scaledGeometry.polygonCount.toLocaleString('vi-VN'),
      icon: '🔺',
    },
    {
      label: 'Mesh kín',
      value: scaledGeometry.isWatertight ? 'Có ✓' : 'Không ✗',
      icon: '🔒',
      alert: !scaledGeometry.isWatertight,
    },
  ];

  return (
    <Card variant="bordered" padding="md">
      <CardHeader title="Thông tin Model" />
      <CardBody>
        <div className="space-y-3">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-neutral-50 hover:bg-neutral-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{stat.icon}</span>
                <span className="text-sm font-medium text-neutral-700">
                  {stat.label}
                </span>
              </div>
              <span
                className={`text-sm font-mono font-semibold ${
                  stat.alert ? 'text-warning-600' : 'text-neutral-900'
                }`}
              >
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {!scaledGeometry.isWatertight && (
          <div className="mt-4 p-3 bg-warning-50 border-l-4 border-warning-500">
            <p className="text-sm text-warning-800">
              ⚠️ Model không kín (non-watertight). Có thể gặp vấn đề khi in.
              Vui lòng sửa model trong phần mềm 3D.
            </p>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

function scaleGeometry(geometry: ModelGeometry, scale: number): ModelGeometry {
  const scaleFactor = scale / 100;
  return {
    ...geometry,
    volume: geometry.volume * Math.pow(scaleFactor, 3),
    surfaceArea: geometry.surfaceArea * Math.pow(scaleFactor, 2),
    dimensions: {
      x: geometry.dimensions.x * scaleFactor,
      y: geometry.dimensions.y * scaleFactor,
      z: geometry.dimensions.z * scaleFactor,
    },
  };
}
