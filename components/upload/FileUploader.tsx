'use client';

/**
 * File Uploader Component with Drag & Drop
 */

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { validateModelFile } from '@/lib/firebase/storage';
import { parseSTLFile } from '@/lib/3d/parser';
import { useUploadStore } from '@/store/uploadStore';
import { toast } from 'sonner';

interface FileUploaderProps {
  onUploadComplete?: (file: File, geometry: any) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onUploadComplete }) => {
  const { setFile, setGeometry, setError, setIsUploading } = useUploadStore();
  const [isDragging, setIsDragging] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];

      // Validate file
      const validation = validateModelFile(file);
      if (!validation.valid) {
        toast.error(validation.error);
        setError(validation.error || 'File không hợp lệ');
        return;
      }

      setIsUploading(true);
      setError(null);

      try {
        toast.info('Đang phân tích file 3D...');

        // Parse STL file
        const geometry = await parseSTLFile(file);

        // Update store
        setFile(file);
        setGeometry(geometry);

        toast.success('Upload thành công! ✅');

        // Callback
        onUploadComplete?.(file, geometry);
      } catch (error: any) {
        console.error('❌ Lỗi parse file:', error);
        toast.error(error.message || 'Không thể đọc file 3D');
        setError(error.message);
      } finally {
        setIsUploading(false);
      }
    },
    [setFile, setGeometry, setError, setIsUploading, onUploadComplete]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'model/stl': ['.stl'],
      'model/obj': ['.obj'],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
    onDropAccepted: () => setIsDragging(false),
    onDropRejected: (fileRejections) => {
      setIsDragging(false);
      const error = fileRejections[0]?.errors[0];
      if (error?.code === 'file-too-large') {
        toast.error('File quá lớn. Kích thước tối đa là 50MB');
      } else if (error?.code === 'file-invalid-type') {
        toast.error('Định dạng file không hợp lệ. Chỉ chấp nhận .stl hoặc .obj');
      } else {
        toast.error('Upload thất bại. Vui lòng thử lại');
      }
    },
  });

  return (
    <Card variant="bordered" padding="lg">
      <CardHeader
        title="Upload Model 3D"
        description="Kéo thả file STL/OBJ hoặc click để chọn file"
      />
      <CardBody>
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-none p-12 text-center cursor-pointer
            transition-all duration-200
            ${
              isDragActive || isDragging
                ? 'border-primary-500 bg-primary-50'
                : 'border-neutral-300 bg-neutral-50 hover:border-primary-400 hover:bg-primary-50/50'
            }
          `}
        >
          <input {...getInputProps()} />

          <div className="flex flex-col items-center gap-4">
            <div className="text-6xl">
              {isDragActive || isDragging ? '📥' : '📤'}
            </div>

            {isDragActive ? (
              <div>
                <p className="text-lg font-semibold text-primary-600">
                  Thả file vào đây...
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-lg font-semibold text-neutral-700">
                  Kéo thả file 3D vào đây
                </p>
                <p className="text-sm text-neutral-500">
                  hoặc click để chọn file từ máy tính
                </p>
              </div>
            )}

            <div className="flex gap-2 mt-2">
              <span className="px-3 py-1 bg-neutral-200 text-neutral-700 text-xs font-mono">
                .STL
              </span>
              <span className="px-3 py-1 bg-neutral-200 text-neutral-700 text-xs font-mono">
                .OBJ
              </span>
            </div>

            <p className="text-xs text-neutral-400 mt-2">
              Kích thước tối đa: 50MB
            </p>

            <Button variant="primary" size="md" className="mt-4">
              Chọn File
            </Button>
          </div>
        </div>

        {/* Upload Instructions */}
        <div className="mt-6 p-4 bg-info-50 border-l-4 border-info-500">
          <h4 className="font-semibold text-info-900 mb-2">💡 Lưu ý:</h4>
          <ul className="text-sm text-info-800 space-y-1 list-disc list-inside">
            <li>File phải là định dạng STL hoặc OBJ</li>
            <li>Model nên là mesh kín (watertight) để đảm bảo in tốt</li>
            <li>Kích thước model không vượt quá 30×30×40cm</li>
            <li>Hệ thống sẽ tự động tính toán thể tích và giá</li>
          </ul>
        </div>
      </CardBody>
    </Card>
  );
};
