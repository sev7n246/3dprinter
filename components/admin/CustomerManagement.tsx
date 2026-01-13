'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { User, UserRole } from '@/types/models';
import { Timestamp } from 'firebase/firestore';
import {
  useAdminCustomers,
  useCustomerStats,
  useUpdateUserRole,
} from '@/hooks/useAdminCustomers';
import {
  Users,
  Shield,
  User as UserIcon,
  Loader2,
  RefreshCw,
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
} from 'lucide-react';

// Helper to format Firestore Timestamp
function formatDate(timestamp: Timestamp | undefined): string {
  if (!timestamp) return '-';
  const date = timestamp.toDate();
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

// Role badge component
function RoleBadge({ role }: { role: UserRole }) {
  if (role === 'admin') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
        <Shield className="w-3 h-3" />
        Admin
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 bg-neutral-100 text-neutral-700 rounded-full text-xs font-medium">
      <UserIcon className="w-3 h-3" />
      Khách Hàng
    </span>
  );
}

// Customer detail modal
function CustomerDetailModal({
  customer,
  onClose,
  onRoleChange,
  isUpdating,
}: {
  customer: User;
  onClose: () => void;
  onRoleChange: (role: UserRole) => void;
  isUpdating: boolean;
}) {
  const [newRole, setNewRole] = useState<UserRole>(customer.role);

  const handleRoleUpdate = () => {
    if (newRole !== customer.role) {
      onRoleChange(newRole);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">
              Chi Tiết Khách Hàng
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Avatar & Basic Info */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              {customer.photoURL ? (
                <img
                  src={customer.photoURL}
                  alt={customer.displayName || 'User'}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <UserIcon className="w-8 h-8 text-primary-500" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900">
                {customer.displayName || 'Chưa đặt tên'}
              </h3>
              <RoleBadge role={customer.role} />
            </div>
          </div>

          {/* Contact Info */}
          <div className="bg-neutral-50 p-4 rounded-lg space-y-3">
            <h4 className="font-semibold text-neutral-900">Thông Tin Liên Hệ</h4>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-neutral-700">
                <Mail className="w-4 h-4 text-neutral-500" />
                {customer.email}
              </p>
              {customer.phone && (
                <p className="flex items-center gap-2 text-neutral-700">
                  <Phone className="w-4 h-4 text-neutral-500" />
                  {customer.phone}
                </p>
              )}
              <p className="flex items-center gap-2 text-neutral-700">
                <Calendar className="w-4 h-4 text-neutral-500" />
                Đăng ký: {formatDate(customer.createdAt)}
              </p>
            </div>
          </div>

          {/* Default Address */}
          {customer.defaultAddress && (
            <div className="bg-neutral-50 p-4 rounded-lg space-y-3">
              <h4 className="font-semibold text-neutral-900">Địa Chỉ Mặc Định</h4>
              <div className="text-sm text-neutral-700 space-y-1">
                <p className="font-medium">{customer.defaultAddress.fullName}</p>
                <p>{customer.defaultAddress.phone}</p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-neutral-500 mt-0.5" />
                  <span>
                    {customer.defaultAddress.addressLine1}
                    {customer.defaultAddress.addressLine2 && `, ${customer.defaultAddress.addressLine2}`}
                    {customer.defaultAddress.ward && `, ${customer.defaultAddress.ward}`}
                    {customer.defaultAddress.district && `, ${customer.defaultAddress.district}`}
                    , {customer.defaultAddress.city}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Role Management */}
          <div className="border-t border-neutral-200 pt-6">
            <h4 className="font-semibold text-neutral-900 mb-3">Quản Lý Quyền</h4>
            <div className="space-y-3">
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full px-4 py-2 border-2 border-neutral-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              >
                <option value="customer">Khách Hàng</option>
                <option value="admin">Admin</option>
              </select>
              <Button
                variant="primary"
                onClick={handleRoleUpdate}
                isLoading={isUpdating}
                disabled={newRole === customer.role}
                fullWidth
              >
                Cập Nhật Quyền
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main component
export function CustomerManagement() {
  const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null);

  const { customers, isLoading, hasMore, loadMore, refetch } = useAdminCustomers();
  const { stats, isLoading: statsLoading } = useCustomerStats();
  const updateRoleMutation = useUpdateUserRole();

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      await updateRoleMutation.mutateAsync({ userId, role });
      toast.success('Cập nhật quyền thành công');
      setSelectedCustomer(null);
      refetch();
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600 mb-1">Tổng Người Dùng</p>
                <p className="text-3xl font-bold text-neutral-900">
                  {statsLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    stats?.totalUsers || 0
                  )}
                </p>
              </div>
              <Users className="w-12 h-12 text-primary-500 opacity-20" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600 mb-1">Khách Hàng</p>
                <p className="text-3xl font-bold text-accent-600">
                  {statsLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    stats?.customerCount || 0
                  )}
                </p>
              </div>
              <UserIcon className="w-12 h-12 text-accent-500 opacity-20" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-600 mb-1">Admin</p>
                <p className="text-3xl font-bold text-primary-600">
                  {statsLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    stats?.adminCount || 0
                  )}
                </p>
              </div>
              <Shield className="w-12 h-12 text-primary-500 opacity-20" />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Customer List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-xl font-display font-semibold text-neutral-900">
              Danh Sách Người Dùng
            </h3>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Làm mới
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          {isLoading && customers.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          ) : customers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
              <p className="text-neutral-600">Chưa có người dùng nào</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-neutral-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Người Dùng
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Email
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Điện Thoại
                      </th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-neutral-700">
                        Quyền
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">
                        Ngày Đăng Ký
                      </th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-neutral-700">
                        Thao Tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="border-b border-neutral-100 hover:bg-neutral-50"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                              {customer.photoURL ? (
                                <img
                                  src={customer.photoURL}
                                  alt={customer.displayName || 'User'}
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              ) : (
                                <UserIcon className="w-5 h-5 text-primary-500" />
                              )}
                            </div>
                            <span className="font-medium text-neutral-900">
                              {customer.displayName || 'Chưa đặt tên'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-neutral-700">
                          {customer.email}
                        </td>
                        <td className="py-3 px-4 text-sm text-neutral-700">
                          {customer.phone || '-'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <RoleBadge role={customer.role} />
                        </td>
                        <td className="py-3 px-4 text-sm text-neutral-600">
                          {formatDate(customer.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedCustomer(customer)}
                            >
                              Chi Tiết
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Load More */}
              {hasMore && (
                <div className="text-center mt-4">
                  <Button variant="outline" onClick={loadMore} isLoading={isLoading}>
                    Tải Thêm
                  </Button>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          onRoleChange={(role) => handleRoleChange(selectedCustomer.id, role)}
          isUpdating={updateRoleMutation.isPending}
        />
      )}
    </div>
  );
}
