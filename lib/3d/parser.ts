/**
 * STL File Parser and 3D Model Utilities
 */

import { STLLoader } from 'three-stdlib';
import * as THREE from 'three';
import { ModelGeometry } from '@/types/models';

/**
 * Parse STL file và tính toán geometry
 */
export async function parseSTLFile(file: File): Promise<ModelGeometry> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const contents = event.target?.result;

        if (!contents) {
          throw new Error('Không thể đọc file');
        }

        const loader = new STLLoader();
        const geometry = loader.parse(contents as ArrayBuffer);

        if (!geometry || geometry.attributes.position.count === 0) {
          throw new Error('File STL không hợp lệ hoặc rỗng');
        }

        // Tính toán geometry
        const modelGeometry = calculateGeometry(geometry);

        resolve(modelGeometry);
      } catch (error) {
        console.error('❌ Lỗi parse STL:', error);
        reject(new Error('Không thể đọc file 3D. File có thể bị lỗi'));
      }
    };

    reader.onerror = () => {
      reject(new Error('Lỗi đọc file'));
    };

    reader.readAsArrayBuffer(file);
  });
}

/**
 * Parse OBJ file
 */
export async function parseOBJFile(file: File): Promise<ModelGeometry> {
  // OBJ parsing sẽ phức tạp hơn, tạm thời placeholder
  throw new Error('OBJ parsing chưa được implement');
}

/**
 * Tính toán geometry từ THREE.BufferGeometry
 */
export function calculateGeometry(
  geometry: THREE.BufferGeometry
): ModelGeometry {
  // Tính bounding box
  geometry.computeBoundingBox();
  const bbox = geometry.boundingBox!;

  const dimensions = {
    x: (bbox.max.x - bbox.min.x) * 10, // convert to mm
    y: (bbox.max.y - bbox.min.y) * 10,
    z: (bbox.max.z - bbox.min.z) * 10,
  };

  // Tính volume (sử dụng signed volume method)
  const volume = calculateVolume(geometry) * 1000; // convert to cm³

  // Tính surface area
  geometry.computeVertexNormals();
  const surfaceArea = calculateSurfaceArea(geometry) * 100; // convert to cm²

  // Kiểm tra watertight (mesh kín)
  const isWatertight = checkWatertight(geometry);

  return {
    volume,
    surfaceArea,
    dimensions,
    boundingBox: {
      min: { x: bbox.min.x, y: bbox.min.y, z: bbox.min.z },
      max: { x: bbox.max.x, y: bbox.max.y, z: bbox.max.z },
    },
    polygonCount: geometry.attributes.position.count / 3,
    isWatertight,
  };
}

/**
 * Tính volume của mesh sử dụng signed volume method
 */
function calculateVolume(geometry: THREE.BufferGeometry): number {
  const positions = geometry.attributes.position.array;
  let volume = 0;

  for (let i = 0; i < positions.length; i += 9) {
    const p1 = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]);
    const p2 = new THREE.Vector3(positions[i + 3], positions[i + 4], positions[i + 5]);
    const p3 = new THREE.Vector3(positions[i + 6], positions[i + 7], positions[i + 8]);

    // Signed volume of tetrahedron
    volume += signedVolumeOfTriangle(p1, p2, p3);
  }

  return Math.abs(volume);
}

/**
 * Tính signed volume của một triangle
 */
function signedVolumeOfTriangle(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  p3: THREE.Vector3
): number {
  return p1.dot(p2.cross(p3)) / 6.0;
}

/**
 * Tính surface area
 */
function calculateSurfaceArea(geometry: THREE.BufferGeometry): number {
  const positions = geometry.attributes.position.array;
  let area = 0;

  for (let i = 0; i < positions.length; i += 9) {
    const p1 = new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]);
    const p2 = new THREE.Vector3(positions[i + 3], positions[i + 4], positions[i + 5]);
    const p3 = new THREE.Vector3(positions[i + 6], positions[i + 7], positions[i + 8]);

    const a = p2.clone().sub(p1);
    const b = p3.clone().sub(p1);
    const cross = a.cross(b);
    area += cross.length() / 2;
  }

  return area;
}

/**
 * Kiểm tra mesh có watertight không (đơn giản hóa)
 */
function checkWatertight(geometry: THREE.BufferGeometry): boolean {
  // Simplified check - trong thực tế cần kiểm tra edge connectivity
  // Placeholder: assume watertight nếu có đủ số polygon
  return geometry.attributes.position.count > 0;
}

/**
 * Scale geometry
 */
export function scaleGeometry(
  geometry: ModelGeometry,
  scale: number
): ModelGeometry {
  const scaleFactor = scale / 100; // Convert percentage to factor

  return {
    ...geometry,
    volume: geometry.volume * Math.pow(scaleFactor, 3),
    surfaceArea: geometry.surfaceArea * Math.pow(scaleFactor, 2),
    dimensions: {
      x: geometry.dimensions.x * scaleFactor,
      y: geometry.dimensions.y * scaleFactor,
      z: geometry.dimensions.z * scaleFactor,
    },
    boundingBox: {
      min: {
        x: geometry.boundingBox.min.x * scaleFactor,
        y: geometry.boundingBox.min.y * scaleFactor,
        z: geometry.boundingBox.min.z * scaleFactor,
      },
      max: {
        x: geometry.boundingBox.max.x * scaleFactor,
        y: geometry.boundingBox.max.y * scaleFactor,
        z: geometry.boundingBox.max.z * scaleFactor,
      },
    },
  };
}

/**
 * Validate model dimensions
 */
export function validateModelDimensions(
  geometry: ModelGeometry
): { valid: boolean; error?: string } {
  const maxDimension = 300; // mm (30cm)

  if (
    geometry.dimensions.x > maxDimension ||
    geometry.dimensions.y > maxDimension ||
    geometry.dimensions.z > maxDimension
  ) {
    return {
      valid: false,
      error: `Model vượt quá kích thước tối đa (${maxDimension}mm). Vui lòng giảm tỷ lệ.`,
    };
  }

  if (geometry.volume <= 0) {
    return {
      valid: false,
      error: 'Model không hợp lệ. Volume phải lớn hơn 0.',
    };
  }

  return { valid: true };
}
