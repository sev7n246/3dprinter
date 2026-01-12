'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { useUserStore } from '@/store/userStore';
import { logoutUser } from '@/lib/firebase/auth';
import { formatPrice } from '@/lib/pricing/engine';
import {
  LayoutDashboard,
  Package,
  Users,
  Settings,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  LogOut,
  AlertCircle,
  CheckCircle,
  Clock,
  Box
} from 'lucide-react';

// Mock data for admin dashboard
const MOCK_STATS = {
  totalOrders: 156,
  pendingOrders: 12,
  completedOrders: 128,
  cancelledOrders: 16,
  totalRevenue: 45750000,
  totalCustomers: 89,
  activePrints: 8,
};

const MOCK_RECENT_ORDERS = [
  {
    id: '156',
    customer: 'Nguyễn Văn A',
    model: 'Custom Bracket.stl',
    status: 'pending',
    total: 250000,
    date: '2026-01-12 14:30',
  },
  {
    id: '155',
    customer: 'Trần Thị B',
    model: 'Phone Stand.stl',
    status: 'printing',
    total: 180000,
    date: '2026-01-12 10:15',
  },
  {
    id: '154',
    customer: 'Lê Văn C',
    model: 'Gear Assembly.stl',
    status: 'completed',
    total: 420000,
    date: '2026-01-11 16:45',
  },
];

export default function AdminPage() {
  const router = useRouter();
  const { user, setUser } = useUserStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'customers' | 'materials' | 'settings'>('dashboard');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutUser();
      setUser(null);
      toast.success('Đã đăng xuất');
      router.push('/');
    } catch (error) {
      toast.error('Đăng xuất thất bại');
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Check if user is admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-error-50 to-warning-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardBody>
            <div className="text-center mb-4">
              <AlertCircle className="w-16 h-16 text-error-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-neutral-900 mb-2">
                Truy Cập Bị Từ Chối
              </h2>
              <p className="text-neutral-600">
                Bạn không có quyền truy cập trang Admin
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/" className="flex-1">
                <Button variant="primary" size="lg" fullWidth>
                  Trang Chủ
                </Button>
              </Link>
              {!user && (
                <Link href="/login" className="flex-1">
                  <Button variant="outline" size="lg" fullWidth>
                    Đăng Nhập
                  </Button>
                </Link>
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      completed: { label: 'Hoàn thành', color: 'bg-accent-100 text-accent-700', icon: CheckCircle },
      printing: { label: 'Đang in', color: 'bg-secondary-100 text-secondary-700', icon: Clock },
      pending: { label: 'Chờ xử lý', color: 'bg-warning-100 text-warning-700', icon: AlertCircle },
      cancelled: { label: 'Đã hủy', color: 'bg-error-100 text-error-700', icon: AlertCircle },
    };
    const badge = badges[status as keyof typeof badges] || badges.pending;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${badge.color}`}>
        <Icon className="w-4 h-4" />
        {badge.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50">
      {/* Admin Header */}
      <header className="bg-neutral-900 text-white border-b border-neutral-800 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-display font-bold">
                🔧 Admin Panel
              </h1>
              <span className="px-3 py-1 bg-primary-500 text-white text-sm font-medium rounded-full">
                Administrator
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="md" className="text-white hover:text-primary-300">
                  Xem Trang Web
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="md"
                onClick={handleLogout}
                isLoading={isLoggingOut}
                className="text-white hover:text-error-300"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Đăng Xuất
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Admin Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              <Card>
                <CardBody>
                  <nav className="space-y-2">
                    <button
                      onClick={() => setActiveTab('dashboard')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'dashboard'
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <LayoutDashboard className="w-5 h-5" />
                      Dashboard
                    </button>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'orders'
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <ShoppingCart className="w-5 h-5" />
                      Đơn Hàng
                    </button>
                    <button
                      onClick={() => setActiveTab('customers')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'customers'
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Users className="w-5 h-5" />
                      Khách Hàng
                    </button>
                    <button
                      onClick={() => setActiveTab('materials')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'materials'
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Box className="w-5 h-5" />
                      Vật Liệu
                    </button>
                    <button
                      onClick={() => setActiveTab('settings')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'settings'
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Settings className="w-5 h-5" />
                      Cài Đặt
                    </button>
                  </nav>
                </CardBody>
              </Card>
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-4">
              {/* Dashboard Tab */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                      <CardBody>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-neutral-600 mb-1">Tổng Đơn Hàng</p>
                            <p className="text-3xl font-bold text-neutral-900">
                              {MOCK_STATS.totalOrders}
                            </p>
                          </div>
                          <Package className="w-12 h-12 text-primary-500 opacity-20" />
                        </div>
                      </CardBody>
                    </Card>

                    <Card>
                      <CardBody>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-neutral-600 mb-1">Chờ Xử Lý</p>
                            <p className="text-3xl font-bold text-warning-600">
                              {MOCK_STATS.pendingOrders}
                            </p>
                          </div>
                          <AlertCircle className="w-12 h-12 text-warning-500 opacity-20" />
                        </div>
                      </CardBody>
                    </Card>

                    <Card>
                      <CardBody>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-neutral-600 mb-1">Doanh Thu</p>
                            <p className="text-2xl font-bold text-accent-600">
                              {formatPrice(MOCK_STATS.totalRevenue)}
                            </p>
                          </div>
                          <DollarSign className="w-12 h-12 text-accent-500 opacity-20" />
                        </div>
                      </CardBody>
                    </Card>

                    <Card>
                      <CardBody>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-neutral-600 mb-1">Khách Hàng</p>
                            <p className="text-3xl font-bold text-secondary-600">
                              {MOCK_STATS.totalCustomers}
                            </p>
                          </div>
                          <Users className="w-12 h-12 text-secondary-500 opacity-20" />
                        </div>
                      </CardBody>
                    </Card>
                  </div>

                  {/* Recent Orders */}
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-display font-semibold text-neutral-900">
                          Đơn Hàng Mới Nhất
                        </h3>
                        <Button variant="outline" size="sm" onClick={() => setActiveTab('orders')}>
                          Xem Tất Cả
                        </Button>
                      </div>
                    </CardHeader>
                    <CardBody>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-neutral-200">
                              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">ID</th>
                              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Khách Hàng</th>
                              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Mô Hình</th>
                              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Trạng Thái</th>
                              <th className="text-right py-3 px-4 text-sm font-medium text-neutral-700">Tổng Tiền</th>
                            </tr>
                          </thead>
                          <tbody>
                            {MOCK_RECENT_ORDERS.map((order) => (
                              <tr key={order.id} className="border-b border-neutral-100 hover:bg-neutral-50">
                                <td className="py-3 px-4 text-sm font-medium text-neutral-900">#{order.id}</td>
                                <td className="py-3 px-4 text-sm text-neutral-700">{order.customer}</td>
                                <td className="py-3 px-4 text-sm text-neutral-700">{order.model}</td>
                                <td className="py-3 px-4">{getStatusBadge(order.status)}</td>
                                <td className="py-3 px-4 text-sm font-semibold text-right text-primary-600">
                                  {formatPrice(order.total)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardBody>
                  </Card>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card>
                      <CardHeader>
                        <h3 className="text-lg font-display font-semibold text-neutral-900">
                          Thao Tác Nhanh
                        </h3>
                      </CardHeader>
                      <CardBody>
                        <div className="space-y-2">
                          <Button variant="outline" size="md" fullWidth>
                            <Package className="w-4 h-4 mr-2" />
                            Tạo Đơn Hàng Mới
                          </Button>
                          <Button variant="outline" size="md" fullWidth>
                            <Users className="w-4 h-4 mr-2" />
                            Thêm Khách Hàng
                          </Button>
                          <Button variant="outline" size="md" fullWidth>
                            <Box className="w-4 h-4 mr-2" />
                            Quản Lý Vật Liệu
                          </Button>
                        </div>
                      </CardBody>
                    </Card>

                    <Card>
                      <CardHeader>
                        <h3 className="text-lg font-display font-semibold text-neutral-900">
                          Hoạt Động Hệ Thống
                        </h3>
                      </CardHeader>
                      <CardBody>
                        <div className="space-y-3 text-sm text-neutral-600">
                          <p className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-secondary-500" />
                            Đang in: {MOCK_STATS.activePrints} mô hình
                          </p>
                          <p className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-accent-500" />
                            Hoàn thành hôm nay: 5 đơn hàng
                          </p>
                          <p className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-primary-500" />
                            Doanh thu tháng này: {formatPrice(MOCK_STATS.totalRevenue)}
                          </p>
                        </div>
                      </CardBody>
                    </Card>
                  </div>
                </div>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <Card>
                  <CardHeader>
                    <h3 className="text-xl font-display font-semibold text-neutral-900">
                      Quản Lý Đơn Hàng
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <p className="text-neutral-600 text-center py-12">
                      Tính năng quản lý đơn hàng đang được phát triển...
                    </p>
                  </CardBody>
                </Card>
              )}

              {/* Customers Tab */}
              {activeTab === 'customers' && (
                <Card>
                  <CardHeader>
                    <h3 className="text-xl font-display font-semibold text-neutral-900">
                      Quản Lý Khách Hàng
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <p className="text-neutral-600 text-center py-12">
                      Tính năng quản lý khách hàng đang được phát triển...
                    </p>
                  </CardBody>
                </Card>
              )}

              {/* Materials Tab */}
              {activeTab === 'materials' && (
                <Card>
                  <CardHeader>
                    <h3 className="text-xl font-display font-semibold text-neutral-900">
                      Quản Lý Vật Liệu
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <p className="text-neutral-600 text-center py-12">
                      Tính năng quản lý vật liệu đang được phát triển...
                    </p>
                  </CardBody>
                </Card>
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <Card>
                  <CardHeader>
                    <h3 className="text-xl font-display font-semibold text-neutral-900">
                      Cài Đặt Hệ Thống
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <p className="text-neutral-600 text-center py-12">
                      Tính năng cài đặt đang được phát triển...
                    </p>
                  </CardBody>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
