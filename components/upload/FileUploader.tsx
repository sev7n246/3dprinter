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

export const FileUploader: React.FC<FileUploaderProps> = ({
  onUploadComplete,
}) => {
  const { file, fileName, setFile, setGeometry, setError, setIsUploading } =
    useUploadStore();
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

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    noClick: !!file, // Disable click to open if file exists (we use a manual button)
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

  if (file) {
    return (
      <div className="animate-fadeIn">
        <div
          {...getRootProps()}
          className={`
          flex items-center justify-between p-5 bg-white border border-neutral-200 shadow-sm
          transition-all duration-200
          ${isDragActive ? 'ring-2 ring-primary-500 border-transparent bg-primary-50' : ''}
        `}
        >
          <input {...getInputProps()} />
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-success-50 text-success-500 flex items-center justify-center text-2xl border border-success-100">
              ✅
            </div>
            <div>
              <p className="text-xs text-neutral-500 font-medium uppercase tracking-wider mb-0.5">
                Model Đã Chọn
              </p>
              <h3 className="text-lg font-display font-bold text-neutral-900 line-clamp-1 max-w-[200px] md:max-w-md">
                {fileName}
              </h3>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={open} className="gap-2">
            🔄 Thay đổi model
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Card variant="bordered" padding="lg" className="animate-fadeIn">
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
            ${isDragActive || isDragging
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
        <div className="mt-6 p-4 bg-primary-50 border-l-4 border-primary-500">
          <h4 className="font-semibold text-primary-900 mb-1">💡 Lưu ý:</h4>
          <ul className="text-sm text-primary-800 space-y-1 list-disc list-inside">
            <li>File phải là định dạng STL hoặc OBJ</li>
            <li>Model nên là mesh kín (watertight) để đảm bảo in tốt</li>
            <li>Hệ thống sẽ tự động tính toán thể tích và giá</li>
          </ul>
        </div>
      </CardBody>
    </Card>
  );
};

