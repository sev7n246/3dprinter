'use client';

/**
 * Upload Page - Complete workflow for uploading and customizing 3D models
 */

import React, { useState, useEffect } from 'react';
import { FileUploader } from '@/components/upload/FileUploader';
import { ModelViewer } from '@/components/viewer/ModelViewer';
import { ModelStats } from '@/components/viewer/ModelStats';
import { MaterialSelector } from '@/components/customization/MaterialSelector';
import { PrintSettings } from '@/components/customization/PrintSettings';
import { PriceCalculator } from '@/components/customization/PriceCalculator';
import { Button } from '@/components/ui/Button';
import { useUploadStore } from '@/store/uploadStore';
import { useCartStore } from '@/store/cartStore';
import { calculatePrintPrice, validatePricingInputs } from '@/lib/pricing/engine';
import { Material, PrintSettings as PrintSettingsType, PriceBreakdown } from '@/types/models';
import { toast } from 'sonner';
import * as THREE from 'three';

// Mock materials data (trong thực tế sẽ fetch từ Firebase)
const MOCK_MATERIALS: Material[] = [
  {
    id: 'pla-1',
    name: 'PLA Standard',
    type: 'PLA',
    colors: ['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF'],
    pricePerGram: 200,
    density: 1.24,
    inStock: true,
    properties: {
      strength: 6,
      flexibility: 4,
      durability: 5,
      printTemp: '190-220°C',
    },
    createdAt: {} as any,
    updatedAt: {} as any,
  },
  {
    id: 'abs-1',
    name: 'ABS Premium',
    type: 'ABS',
    colors: ['#FFFFFF', '#000000', '#FF0000', '#0000FF'],
    pricePerGram: 250,
    density: 1.04,
    inStock: true,
    properties: {
      strength: 8,
      flexibility: 5,
      durability: 8,
      printTemp: '220-250°C',
    },
    createdAt: {} as any,
    updatedAt: {} as any,
  },
  {
    id: 'petg-1',
    name: 'PETG Strong',
    type: 'PETG',
    colors: ['#FFFFFF', '#000000', '#FF0000'],
    pricePerGram: 280,
    density: 1.27,
    inStock: true,
    properties: {
      strength: 9,
      flexibility: 6,
      durability: 9,
      printTemp: '220-250°C',
    },
    createdAt: {} as any,
    updatedAt: {} as any,
  },
];

export default function UploadPage() {
  const { file, geometry } = useUploadStore();
  const { addItem } = useCartStore();

  const [threeGeometry, setThreeGeometry] = useState<THREE.BufferGeometry | null>(null);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('');
  const [printSettings, setPrintSettings] = useState<PrintSettingsType>({
    materialId: '',
    color: '#FFFFFF',
    layerHeight: 0.2,
    infillDensity: 20,
    supports: false,
    raftBrim: 'none',
    scale: 100,
  });
  const [priceBreakdown, setPriceBreakdown] = useState<PriceBreakdown | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Update material ID when selected
  useEffect(() => {
    if (selectedMaterialId) {
      const material = MOCK_MATERIALS.find(m => m.id === selectedMaterialId);
      setPrintSettings(prev => ({
        ...prev,
        materialId: selectedMaterialId,
        color: material?.colors[0] || '#FFFFFF',
      }));
    }
  }, [selectedMaterialId]);

  // Recalculate price when settings change
  useEffect(() => {
    if (!geometry || !selectedMaterialId) {
      setPriceBreakdown(null);
      return;
    }

    const material = MOCK_MATERIALS.find(m => m.id === selectedMaterialId);
    if (!material) return;

    setIsCalculating(true);

    // Simulate calculation delay
    const timer = setTimeout(() => {
      const validation = validatePricingInputs(geometry, material, printSettings);

      if (!validation.valid) {
        toast.error(validation.error);
        setPriceBreakdown(null);
        setIsCalculating(false);
        return;
      }

      const price = calculatePrintPrice(geometry, material, printSettings);
      setPriceBreakdown(price);
      setIsCalculating(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [geometry, selectedMaterialId, printSettings]);

  const handleUploadComplete = async (uploadedFile: File, parsedGeometry: any) => {
    // Convert to THREE.BufferGeometry for viewer
    try {
      const { STLLoader } = await import('three-stdlib');
      const loader = new STLLoader();
      const reader = new FileReader();

      reader.onload = (e) => {
        const geometry = loader.parse(e.target?.result as ArrayBuffer);
        setThreeGeometry(geometry);
      };

      reader.readAsArrayBuffer(uploadedFile);
    } catch (error) {
      console.error('Error creating THREE geometry:', error);
    }
  };

  const handleAddToCart = () => {
    if (!file || !geometry || !priceBreakdown || !selectedMaterialId) {
      toast.error('Vui lòng hoàn tất tất cả các bước');
      return;
    }

    const printJob = {
      modelFileId: 'temp-id', // Will be set after upload to Firebase
      settings: printSettings,
      geometry,
      estimatedPrintTime: priceBreakdown.estimatedPrintTime,
      estimatedMaterialWeight: 0, // Calculate from geometry
    };

    addItem(printJob, 1, priceBreakdown);
    toast.success('✅ Đã thêm vào giỏ hàng!');
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <a href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary flex items-center justify-center">
                <span className="text-2xl">🖨️</span>
              </div>
              <h1 className="text-2xl font-display font-bold text-neutral-900">
                3D Print SaaS
              </h1>
            </a>
            <Button variant="outline" size="sm">
              ← Về Trang Chủ
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {[
              { step: 1, label: 'Upload Model', active: !file },
              { step: 2, label: 'Chọn Vật Liệu', active: file && !selectedMaterialId },
              { step: 3, label: 'Cài Đặt In', active: !!selectedMaterialId && !priceBreakdown },
              { step: 4, label: 'Xác Nhận', active: !!priceBreakdown },
            ].map((item, idx) => (
              <React.Fragment key={item.step}>
                <div className="flex items-center gap-2">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center font-display font-bold
                      ${item.active
                        ? 'bg-primary-500 text-white'
                        : 'bg-neutral-200 text-neutral-600'
                      }
                    `}
                  >
                    {item.step}
                  </div>
                  <span className={`text-sm font-medium ${item.active ? 'text-neutral-900' : 'text-neutral-500'}`}>
                    {item.label}
                  </span>
                </div>
                {idx < 3 && <div className="w-16 h-0.5 bg-neutral-300" />}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Steps */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Upload */}
            <FileUploader onUploadComplete={handleUploadComplete} />

            {/* Step 2: 3D Preview */}
            {geometry && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="h-96">
                  <ModelViewer
                    geometry={threeGeometry}
                    color={printSettings.color}
                    scale={printSettings.scale}
                  />
                </div>
                <ModelStats geometry={geometry} scale={printSettings.scale} />
              </div>
            )}

            {/* Step 3: Material Selection */}
            {file && (
              <MaterialSelector
                materials={MOCK_MATERIALS}
                selectedMaterialId={selectedMaterialId}
                onSelect={setSelectedMaterialId}
              />
            )}

            {/* Step 4: Print Settings */}
            {selectedMaterialId && (
              <PrintSettings
                settings={printSettings}
                onSettingsChange={setPrintSettings}
                selectedMaterialColors={
                  MOCK_MATERIALS.find(m => m.id === selectedMaterialId)?.colors
                }
              />
            )}
          </div>

          {/* Right Column - Price Calculator */}
          <div className="lg:col-span-1">
            <PriceCalculator
              priceBreakdown={priceBreakdown}
              isCalculating={isCalculating}
              onAddToCart={handleAddToCart}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
