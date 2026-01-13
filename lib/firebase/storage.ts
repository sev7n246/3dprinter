/**
 * Firebase Storage Helper Functions
 */

import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  UploadTask,
  UploadTaskSnapshot,
} from 'firebase/storage';
import { storage } from './config';

/**
 * Upload file với progress tracking
 */
export async function uploadFile(
  file: File,
  path: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask: UploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot: UploadTaskSnapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      (error) => {
        console.error('❌ Lỗi upload file:', error);
        reject(getStorageErrorMessage(error.code));
      },
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        } catch (error) {
          reject('Không thể lấy URL của file');
        }
      }
    );
  });
}

/**
 * Upload model 3D file
 */
export async function uploadModelFile(
  file: File,
  userId: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  const timestamp = Date.now();
  const fileName = `${timestamp}_${sanitizeFileName(file.name)}`;
  const path = `models/${userId}/${fileName}`;

  return uploadFile(file, path, onProgress);
}

/**
 * Upload avatar người dùng
 */
export async function uploadAvatar(
  file: File,
  userId: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  // Validate file
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const timestamp = Date.now();
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
  const fileName = `avatar_${timestamp}${extension}`;
  const path = `avatars/${userId}/${fileName}`;

  return uploadFile(file, path, onProgress);
}

/**
 * Validate file ảnh
 */
export function validateImageFile(file: File): {
  valid: boolean;
  error?: string;
} {
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Định dạng file không hợp lệ. Chỉ chấp nhận JPEG, PNG, GIF, WebP',
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File vượt quá kích thước cho phép (5MB)',
    };
  }

  return { valid: true };
}

/**
 * Xóa file từ Storage
 */
export async function deleteFile(fileUrl: string): Promise<void> {
  try {
    const fileRef = ref(storage, fileUrl);
    await deleteObject(fileRef);
  } catch (error: any) {
    console.error('❌ Lỗi xóa file:', error);
    throw new Error('Không thể xóa file');
  }
}

/**
 * Làm sạch tên file (remove special characters)
 */
function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
}

/**
 * Validate file type cho 3D models
 */
export function validateModelFile(file: File): {
  valid: boolean;
  error?: string;
} {
  const maxSize = 50 * 1024 * 1024; // 50MB
  const allowedTypes = ['.stl', '.obj'];

  // Kiểm tra extension
  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
  if (!allowedTypes.includes(extension)) {
    return {
      valid: false,
      error: 'Định dạng file không hợp lệ. Chỉ chấp nhận .stl hoặc .obj',
    };
  }

  // Kiểm tra kích thước
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File vượt quá kích thước cho phép (50MB)',
    };
  }

  return { valid: true };
}

/**
 * Chuyển đổi Storage error codes sang tiếng Việt
 */
function getStorageErrorMessage(code: string): string {
  const errorMessages: Record<string, string> = {
    'storage/unauthorized': 'Không có quyền upload file',
    'storage/canceled': 'Upload bị hủy',
    'storage/quota-exceeded': 'Vượt quá dung lượng lưu trữ',
    'storage/unknown': 'Lỗi không xác định. Vui lòng thử lại',
  };

  return errorMessages[code] || 'Upload thất bại. Vui lòng thử lại';
}
