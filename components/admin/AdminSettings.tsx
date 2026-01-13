'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { formatPrice } from '@/lib/pricing/engine';
import { useAppSettings, useUpdateSettings } from '@/hooks/useAdminSettings';
import { AppSettings } from '@/lib/firebase/settings';
import {
  Settings,
  DollarSign,
  Building2,
  Bell,
  Loader2,
  Save,
  RefreshCw,
} from 'lucide-react';

// Tab type
type SettingsTab = 'pricing' | 'business' | 'notifications';

// Main component
export function AdminSettings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('pricing');
  const [formData, setFormData] = useState<AppSettings | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const { settings, isLoading, refetch } = useAppSettings();
  const updateMutation = useUpdateSettings();

  // Initialize form data when settings load
  useEffect(() => {
    if (settings && !formData) {
      setFormData(settings);
    }
  }, [settings, formData]);

  // Track changes
  useEffect(() => {
    if (settings && formData) {
      const changed = JSON.stringify(settings) !== JSON.stringify(formData);
      setHasChanges(changed);
    }
  }, [settings, formData]);

  const handleSave = async () => {
    if (!formData) return;

    try {
      await updateMutation.mutateAsync(formData);
      toast.success('Lưu cài đặt thành công');
      setHasChanges(false);
    } catch (error) {
      toast.error('Lưu cài đặt thất bại');
    }
  };

  const handleReset = () => {
    if (settings) {
      setFormData(settings);
      setHasChanges(false);
    }
  };

  if (isLoading || !formData) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl font-display font-semibold text-neutral-900">
              Cài Đặt Hệ Thống
            </h3>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Làm mới
              </Button>
              {hasChanges && (
                <>
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    Hủy thay đổi
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSave}
                    isLoading={updateMutation.isPending}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Lưu
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-neutral-200 pb-2">
        <button
          onClick={() => setActiveTab('pricing')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'pricing'
              ? 'bg-primary-100 text-primary-700 font-medium'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Giá Cả
        </button>
        <button
          onClick={() => setActiveTab('business')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'business'
              ? 'bg-primary-100 text-primary-700 font-medium'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Doanh Nghiệp
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'notifications'
              ? 'bg-primary-100 text-primary-700 font-medium'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Bell className="w-4 h-4" />
          Thông Báo
        </button>
      </div>

      {/* Pricing Settings */}
      {activeTab === 'pricing' && (
        <Card>
          <CardHeader>
            <h4 className="text-lg font-semibold text-neutral-900">
              Cấu Hình Giá
            </h4>
            <p className="text-sm text-neutral-600 mt-1">
              Thiết lập các thông số tính giá cho dịch vụ in 3D
            </p>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Phí Cơ Bản (VNĐ)
                </label>
                <input
                  type="number"
                  value={formData.pricing.baseFee}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pricing: { ...formData.pricing, baseFee: Number(e.target.value) },
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  min="0"
                  step="1000"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Hiện tại: {formatPrice(formData.pricing.baseFee)}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Giá Công/Giờ (VNĐ)
                </label>
                <input
                  type="number"
                  value={formData.pricing.laborRatePerHour}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pricing: { ...formData.pricing, laborRatePerHour: Number(e.target.value) },
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  min="0"
                  step="1000"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Hiện tại: {formatPrice(formData.pricing.laborRatePerHour)}/giờ
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Tỷ Lệ Lợi Nhuận (%)
                </label>
                <input
                  type="number"
                  value={formData.pricing.marginPercentage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pricing: { ...formData.pricing, marginPercentage: Number(e.target.value) },
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  min="0"
                  max="100"
                  step="1"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Cộng thêm {formData.pricing.marginPercentage}% vào giá thành
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Phí Vận Chuyển (VNĐ)
                </label>
                <input
                  type="number"
                  value={formData.pricing.shippingFee}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pricing: { ...formData.pricing, shippingFee: Number(e.target.value) },
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  min="0"
                  step="1000"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Hiện tại: {formatPrice(formData.pricing.shippingFee)}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Business Settings */}
      {activeTab === 'business' && (
        <Card>
          <CardHeader>
            <h4 className="text-lg font-semibold text-neutral-900">
              Thông Tin Doanh Nghiệp
            </h4>
            <p className="text-sm text-neutral-600 mt-1">
              Thông tin hiển thị trên hóa đơn và email
            </p>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Tên Doanh Nghiệp
                </label>
                <input
                  type="text"
                  value={formData.business.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      business: { ...formData.business, name: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Email Liên Hệ
                  </label>
                  <input
                    type="email"
                    value={formData.business.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        business: { ...formData.business, email: e.target.value },
                      })
                    }
                    className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Số Điện Thoại
                  </label>
                  <input
                    type="tel"
                    value={formData.business.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        business: { ...formData.business, phone: e.target.value },
                      })
                    }
                    className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Địa Chỉ
                </label>
                <textarea
                  value={formData.business.address}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      business: { ...formData.business, address: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  rows={2}
                />
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Notification Settings */}
      {activeTab === 'notifications' && (
        <Card>
          <CardHeader>
            <h4 className="text-lg font-semibold text-neutral-900">
              Cài Đặt Thông Báo
            </h4>
            <p className="text-sm text-neutral-600 mt-1">
              Quản lý thông báo email cho đơn hàng
            </p>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
                <div>
                  <p className="font-medium text-neutral-900">Thông Báo Email</p>
                  <p className="text-sm text-neutral-600">
                    Gửi email thông báo khi có đơn hàng mới hoặc thay đổi trạng thái
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.notifications.emailEnabled}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        notifications: {
                          ...formData.notifications,
                          emailEnabled: e.target.checked,
                        },
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Email Admin (nhận thông báo đơn hàng)
                </label>
                <input
                  type="email"
                  value={formData.notifications.adminEmail}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      notifications: {
                        ...formData.notifications,
                        adminEmail: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  placeholder="admin@example.com"
                />
                <p className="text-xs text-neutral-500 mt-1">
                  Email này sẽ nhận thông báo khi có đơn hàng mới
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Save Button (sticky at bottom when changes exist) */}
      {hasChanges && (
        <div className="sticky bottom-4 flex justify-end">
          <div className="bg-warning-50 border border-warning-200 rounded-lg p-4 flex items-center gap-4 shadow-lg">
            <p className="text-sm text-warning-700">
              Bạn có thay đổi chưa lưu
            </p>
            <Button variant="outline" size="sm" onClick={handleReset}>
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleSave}
              isLoading={updateMutation.isPending}
            >
              <Save className="w-4 h-4 mr-2" />
              Lưu Thay Đổi
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
