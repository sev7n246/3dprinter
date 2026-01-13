'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { updateUserProfile } from '@/lib/firebase/auth';
import { useUserStore } from '@/store/userStore';
import { User, ShippingAddress } from '@/types/models';

interface AddressFormProps {
  user: User;
}

export function AddressForm({ user }: AddressFormProps) {
  const updateProfileStore = useUserStore((state) => state.updateProfile);

  const defaultAddr = user.defaultAddress;
  const [fullName, setFullName] = useState(defaultAddr?.fullName || user.displayName || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || user.phone || '');
  const [addressLine1, setAddressLine1] = useState(defaultAddr?.addressLine1 || '');
  const [addressLine2, setAddressLine2] = useState(defaultAddr?.addressLine2 || '');
  const [ward, setWard] = useState(defaultAddr?.ward || '');
  const [district, setDistrict] = useState(defaultAddr?.district || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !phone.trim() || !addressLine1.trim() || !city.trim()) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    // Validate phone number
    if (!/^(0|\+84)[0-9]{9,10}$/.test(phone.replace(/\s/g, ''))) {
      toast.error('Số điện thoại không hợp lệ');
      return;
    }

    setIsLoading(true);
    try {
      const defaultAddress: ShippingAddress = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim() || undefined,
        ward: ward.trim() || undefined,
        district: district.trim() || undefined,
        city: city.trim(),
        postalCode: postalCode.trim() || undefined,
        country: 'Việt Nam',
      };

      await updateUserProfile(user.id, { defaultAddress });
      updateProfileStore({ defaultAddress });

      toast.success('Cập nhật địa chỉ thành công!');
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
          Địa Chỉ Mặc Định
        </h3>
        <p className="text-sm text-neutral-500 mt-1">
          Địa chỉ này sẽ được tự động điền khi đặt hàng
        </p>
      </CardHeader>
      <CardBody>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="text"
              label="Họ và tên *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn A"
              required
            />

            <Input
              type="tel"
              label="Số điện thoại *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912345678"
              required
            />
          </div>

          <Input
            type="text"
            label="Địa chỉ *"
            value={addressLine1}
            onChange={(e) => setAddressLine1(e.target.value)}
            placeholder="Số nhà, tên đường"
            required
          />

          <Input
            type="text"
            label="Địa chỉ bổ sung"
            value={addressLine2}
            onChange={(e) => setAddressLine2(e.target.value)}
            placeholder="Tòa nhà, căn hộ (tùy chọn)"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              type="text"
              label="Phường/Xã"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              placeholder="Phường 1"
            />

            <Input
              type="text"
              label="Quận/Huyện"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Quận 1"
            />

            <Input
              type="text"
              label="Tỉnh/Thành phố *"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="TP. Hồ Chí Minh"
              required
            />
          </div>

          <Input
            type="text"
            label="Mã bưu chính"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            placeholder="700000"
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
            >
              {isLoading ? 'Đang lưu...' : 'Lưu Địa Chỉ'}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
