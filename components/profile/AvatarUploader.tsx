'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { uploadAvatar, validateImageFile } from '@/lib/firebase/storage';
import { updateUserProfile } from '@/lib/firebase/auth';
import { useUserStore } from '@/store/userStore';
import { User } from '@/types/models';

interface AvatarUploaderProps {
  user: User;
}

export function AvatarUploader({ user }: AvatarUploaderProps) {
  const updateProfileStore = useUserStore((state) => state.updateProfile);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(user.photoURL);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const photoURL = await uploadAvatar(file, user.id, (progress) => {
        setUploadProgress(progress);
      });

      // Update user profile with new avatar URL
      await updateUserProfile(user.id, { photoURL });
      updateProfileStore({ photoURL });

      toast.success('Cập nhật ảnh đại diện thành công!');
    } catch (error: unknown) {
      const err = error as Error;
      toast.error(err.message || 'Upload thất bại');
      setPreviewUrl(user.photoURL);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="text-xl font-display font-semibold text-neutral-900">
          Ảnh Đại Diện
        </h3>
      </CardHeader>
      <CardBody>
        <div className="flex flex-col items-center gap-4">
          {/* Avatar Preview */}
          <div className="relative w-32 h-32 rounded-full overflow-hidden bg-neutral-100 border-4 border-primary-200">
            {previewUrl ? (
              <Image
                src={previewUrl}
                alt="Avatar"
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl text-neutral-400">
                {user.displayName?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
              </div>
            )}

            {/* Upload Progress Overlay */}
            {isUploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="text-white text-sm font-medium">
                  {Math.round(uploadProgress)}%
                </div>
              </div>
            )}
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Upload Button */}
          <Button
            type="button"
            variant="outline"
            onClick={triggerFileInput}
            disabled={isUploading}
          >
            {isUploading ? 'Đang tải lên...' : 'Thay Đổi Ảnh'}
          </Button>

          <p className="text-sm text-neutral-500 text-center">
            Chấp nhận JPEG, PNG, GIF, WebP. Tối đa 5MB.
          </p>
        </div>
      </CardBody>
    </Card>
  );
}
