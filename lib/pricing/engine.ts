/**
 * Pricing Calculator Engine
 */

import { Material, ModelGeometry, PrintSettings, PriceBreakdown, PricingConfig } from '@/types/models';

// Default pricing config (có thể lấy từ Firestore)
const DEFAULT_PRICING_CONFIG: PricingConfig = {
  baseFee: 20000, // 20,000 VNĐ
  laborRatePerHour: 50000, // 50,000 VNĐ/giờ
  marginPercentage: 20, // 20%
  shippingFee: 30000, // 30,000 VNĐ
};

/**
 * Tính giá in 3D
 */
export function calculatePrintPrice(
  geometry: ModelGeometry,
  material: Material,
  settings: PrintSettings,
  config: PricingConfig = DEFAULT_PRICING_CONFIG
): PriceBreakdown {
  // 1. Tính khối lượng vật liệu cần dùng (tính cả infill)
  const materialWeight = calculateMaterialWeight(geometry, material, settings);

  // 2. Tính giá vật liệu
  const materialCost = materialWeight * material.pricePerGram;

  // 3. Tính thời gian in ước tính
  const estimatedPrintTime = estimatePrintTime(geometry, settings);

  // 4. Tính giá công (labor cost)
  const laborCost = (estimatedPrintTime / 60) * config.laborRatePerHour;

  // 5. Tính subtotal
  const subtotal = materialCost + laborCost + config.baseFee;

  // 6. Thêm margin
  const subtotalWithMargin = subtotal * (1 + config.marginPercentage / 100);

  // 7. Tính VAT (10%)
  const tax = subtotalWithMargin * 0.1;

  // 8. Total
  const total = Math.round(subtotalWithMargin + tax + config.shippingFee);

  return {
    materialCost: Math.round(materialCost),
    laborCost: Math.round(laborCost),
    baseFee: config.baseFee,
    shippingFee: config.shippingFee,
    subtotal: Math.round(subtotal),
    tax: Math.round(tax),
    total,
    estimatedPrintTime,
  };
}

/**
 * Tính khối lượng vật liệu (grams)
 */
function calculateMaterialWeight(
  geometry: ModelGeometry,
  material: Material,
  settings: PrintSettings
): number {
  // Volume của model (cm³)
  let volume = geometry.volume;

  // Áp dụng scale
  if (settings.scale !== 100) {
    const scaleFactor = settings.scale / 100;
    volume = volume * Math.pow(scaleFactor, 3);
  }

  // Áp dụng infill density
  const solidVolume = volume * (settings.infillDensity / 100);

  // Thêm volume cho walls (giả sử 2mm walls)
  const wallThickness = 0.2; // cm
  const surfaceAreaScaled = geometry.surfaceArea * Math.pow(settings.scale / 100, 2);
  const wallVolume = surfaceAreaScaled * wallThickness;

  const totalVolume = solidVolume + wallVolume;

  // Thêm support material nếu có (ước tính 15% volume)
  const volumeWithSupport = settings.supports
    ? totalVolume * 1.15
    : totalVolume;

  // Chuyển từ volume sang weight (density: g/cm³)
  const weight = volumeWithSupport * material.density;

  // Thêm 5% waste
  return weight * 1.05;
}

/**
 * Ước tính thời gian in (phút)
 */
function estimatePrintTime(
  geometry: ModelGeometry,
  settings: PrintSettings
): number {
  // Công thức đơn giản hóa dựa trên volume và layer height
  const volume = geometry.volume * Math.pow(settings.scale / 100, 3);
  const height = geometry.dimensions.z * (settings.scale / 100);

  // Số layer
  const numLayers = height / settings.layerHeight;

  // Thời gian mỗi layer (giây)
  // Phụ thuộc vào complexity (surface area)
  const surfaceArea = geometry.surfaceArea * Math.pow(settings.scale / 100, 2);
  const timePerLayer = 30 + (surfaceArea / 100) * 5; // seconds

  // Total time (phút)
  let totalTime = (numLayers * timePerLayer) / 60;

  // Thêm thời gian cho support
  if (settings.supports) {
    totalTime *= 1.2;
  }

  // Thêm thời gian cho raft/brim
  if (settings.raftBrim !== 'none') {
    totalTime += 15; // thêm 15 phút
  }

  return Math.round(totalTime);
}

/**
 * Validate pricing inputs
 */
export function validatePricingInputs(
  geometry: ModelGeometry,
  material: Material,
  settings: PrintSettings
): { valid: boolean; error?: string } {
  // Kiểm tra volume
  if (geometry.volume <= 0) {
    return {
      valid: false,
      error: 'Volume model không hợp lệ',
    };
  }

  // Kiểm tra material có sẵn không
  if (!material.inStock) {
    return {
      valid: false,
      error: 'Vật liệu đã chọn tạm hết hàng',
    };
  }

  // Kiểm tra dimensions sau khi scale
  const scaledDimensions = {
    x: geometry.dimensions.x * (settings.scale / 100),
    y: geometry.dimensions.y * (settings.scale / 100),
    z: geometry.dimensions.z * (settings.scale / 100),
  };

  const maxDimension = 300; // mm
  if (
    scaledDimensions.x > maxDimension ||
    scaledDimensions.y > maxDimension ||
    scaledDimensions.z > maxDimension
  ) {
    return {
      valid: false,
      error: `Model vượt quá kích thước in tối đa (${maxDimension}mm)`,
    };
  }

  return { valid: true };
}

/**
 * Format giá tiền VNĐ
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
}

/**
 * Format thời gian in
 */
export function formatPrintTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);

  if (hours === 0) {
    return `${mins} phút`;
  } else if (mins === 0) {
    return `${hours} giờ`;
  } else {
    return `${hours}h ${mins}ph`;
  }
}
