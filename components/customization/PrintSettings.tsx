'use client';

/**
 * Print Settings Component
 */

import React from 'react';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { PrintSettings as PrintSettingsType } from '@/types/models';

interface PrintSettingsProps {
  settings: PrintSettingsType;
  onSettingsChange: (settings: PrintSettingsType) => void;
  selectedMaterialColors?: string[];
}

export const PrintSettings: React.FC<PrintSettingsProps> = ({
  settings,
  onSettingsChange,
  selectedMaterialColors = [],
}) => {
  const updateSetting = <K extends keyof PrintSettingsType>(
    key: K,
    value: PrintSettingsType[K]
  ) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <Card variant="bordered" padding="md">
      <CardHeader
        title="Cài Đặt In"
        description="Tùy chỉnh các thông số in cho model của bạn"
      />
      <CardBody>
        <div className="space-y-6">
          {/* Color Selection */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Màu Sắc
            </label>
            <div className="flex flex-wrap gap-2">
              {selectedMaterialColors.length > 0 ? (
                selectedMaterialColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => updateSetting('color', color)}
                    className={`
                      w-12 h-12 border-2 transition-all duration-200
                      ${
                        settings.color === color
                          ? 'border-primary-500 scale-110 shadow-md'
                          : 'border-neutral-300 hover:border-primary-300'
                      }
                    `}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))
              ) : (
                <p className="text-sm text-neutral-500">
                  Chọn vật liệu để xem màu sắc khả dụng
                </p>
              )}
            </div>
          </div>

          {/* Layer Height */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Độ Cao Layer: {settings.layerHeight}mm
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[0.1, 0.2, 0.3].map((height) => (
                <button
                  key={height}
                  onClick={() => updateSetting('layerHeight', height as any)}
                  className={`
                    px-4 py-2 border-2 font-medium transition-all duration-200
                    ${
                      settings.layerHeight === height
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-300 bg-white text-neutral-700 hover:border-primary-300'
                    }
                  `}
                >
                  {height}mm
                  <span className="block text-xs text-neutral-500 mt-1">
                    {height === 0.1 && 'Chi tiết cao'}
                    {height === 0.2 && 'Cân bằng'}
                    {height === 0.3 && 'Nhanh'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Infill Density */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Độ Đặc (Infill): {settings.infillDensity}%
            </label>
            <input
              type="range"
              min="10"
              max="100"
              step="10"
              value={settings.infillDensity}
              onChange={(e) =>
                updateSetting('infillDensity', parseInt(e.target.value))
              }
              className="w-full h-2 bg-neutral-200 appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-neutral-500 mt-1">
              <span>10%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
            <p className="text-xs text-neutral-600 mt-2">
              {settings.infillDensity < 30 && '💨 Nhẹ, tiết kiệm vật liệu'}
              {settings.infillDensity >= 30 && settings.infillDensity < 70 && '⚖️ Cân bằng độ bền và chi phí'}
              {settings.infillDensity >= 70 && '💪 Rất bền, tốn vật liệu'}
            </p>
          </div>

          {/* Supports */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.supports}
                onChange={(e) => updateSetting('supports', e.target.checked)}
                className="w-5 h-5 text-primary-600 border-neutral-300 focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-neutral-700">
                Thêm Support (chống đỡ)
              </span>
            </label>
            <p className="text-xs text-neutral-500 ml-7 mt-1">
              Tự động thêm cấu trúc chống đỡ cho phần nhô ra
            </p>
          </div>

          {/* Raft/Brim */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Raft/Brim
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'none', label: 'Không' },
                { value: 'raft', label: 'Raft' },
                { value: 'brim', label: 'Brim' },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => updateSetting('raftBrim', option.value as any)}
                  className={`
                    px-4 py-2 border-2 font-medium transition-all duration-200
                    ${
                      settings.raftBrim === option.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-neutral-300 bg-white text-neutral-700 hover:border-primary-300'
                    }
                  `}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-neutral-500 mt-2">
              Giúp model bám tốt hơn vào bàn in
            </p>
          </div>

          {/* Scale */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Tỷ Lệ: {settings.scale}%
            </label>
            <input
              type="range"
              min="10"
              max="200"
              step="10"
              value={settings.scale}
              onChange={(e) =>
                updateSetting('scale', parseInt(e.target.value))
              }
              className="w-full h-2 bg-neutral-200 appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-neutral-500 mt-1">
              <span>10%</span>
              <span>100% (Gốc)</span>
              <span>200%</span>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};
