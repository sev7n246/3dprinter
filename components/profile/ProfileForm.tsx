'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { updateUserProfile } from '@/lib/firebase/auth';
import { useUserStore } from '@/store/userStore';
import { User, UserProfileUpdate } from '@/types/models';

interface ProfileFormProps {
  user: User;
}

export function ProfileForm({ user }: ProfileFormProps) {
  const updateProfileStore = useUserStore((state) => state.updateProfile);

  const [displayName, setDisplayName] = useState(user.displayName || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!displayName.trim()) {
      toast.error('Vui lòng nhập tên hiển thị');
      return;
    }

    // Validate phone number (Vietnamese format)
    if (phone && !/^(0|\+84)[0-9]{9,10}$/.test(phone.replace(/\s/g, ''))) {
      toast.error('Số điện thoại không hợp lệ');
      return;
    }

    setIsLoading(true);
    try {
      const data: UserProfileUpdate = {
        displayName: displayName.trim(),
        phone: phone.trim() || undefined,
      };

      const updatedUser = await updateUserProfile(user.id, data);
      updateProfileStore(data);
      toast.success('Cập nhật thông tin thành công!');
    } catch (error: unknown) {
      const err = error as Error;
      toast.error(err.message || 'Cập nhật thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="text-xl font-display font-semibold text-neutral-900">
          Thông Tin Cá Nhân
        </h3>
      </CardHeader>
      <CardBody>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            label="Email"
            value={user.email}
            disabled
            helperText="Email không thể thay đổi"
          />

          <Input
            type="text"
            label="Tên hiển thị"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Nhập tên của bạn"
            required
          />

          <Input
            type="tel"
            label="Số điện thoại"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0912345678"
            helperText="Dùng để liên hệ khi giao hàng"
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
            >
              {isLoading ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
