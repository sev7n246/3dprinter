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
  User,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  LogOut,
  Settings,
  Upload,
  ShoppingCart
} from 'lucide-react';

// Mock data for demonstration
const MOCK_ORDERS = [
  {
    id: '001',
    status: 'completed',
    modelName: 'Custom Bracket.stl',
    material: 'PLA Standard',
    color: 'Đen',
    quantity: 2,
    total: 250000,
    createdAt: '2026-01-10',
    completedAt: '2026-01-12',
  },
  {
    id: '002',
    status: 'printing',
    modelName: 'Phone Stand.stl',
    material: 'PETG Strong',
    color: 'Xanh',
    quantity: 1,
    total: 180000,
    createdAt: '2026-01-11',
    estimatedCompletion: '2026-01-13',
  },
  {
    id: '003',
    status: 'pending',
    modelName: 'Gear Assembly.stl',
    material: 'ABS Premium',
    color: 'Trắng',
    quantity: 3,
    total: 420000,
    createdAt: '2026-01-12',
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, setUser } = useUserStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'models' | 'profile'>('overview');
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

  // Redirect if not logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardBody>
            <p className="text-center text-neutral-600 mb-4">
              Vui lòng đăng nhập để truy cập Dashboard
            </p>
            <div className="flex gap-3">
              <Link href="/login" className="flex-1">
                <Button variant="primary" size="lg" fullWidth>
                  Đăng Nhập
                </Button>
              </Link>
              <Link href="/" className="flex-1">
                <Button variant="outline" size="lg" fullWidth>
                  Trang Chủ
                </Button>
              </Link>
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
      pending: { label: 'Chờ xử lý', color: 'bg-warning-100 text-warning-700', icon: Clock },
      cancelled: { label: 'Đã hủy', color: 'bg-error-100 text-error-700', icon: XCircle },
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
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-neutral-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <h1 className="text-2xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
                🖨️ 3D Print SaaS
              </h1>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/upload">
                <Button variant="primary" size="md">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Model
                </Button>
              </Link>
              <Link href="/cart">
                <Button variant="outline" size="md">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Giỏ Hàng
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="md"
                onClick={handleLogout}
                isLoading={isLoggingOut}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Đăng Xuất
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-4xl font-display font-bold text-neutral-900 mb-2">
              Xin chào, {user.displayName || user.email}! 👋
            </h1>
            <p className="text-neutral-600">
              Chào mừng bạn quay trở lại Dashboard
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card>
                <CardBody>
                  <nav className="space-y-2">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'overview'
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Package className="w-5 h-5" />
                      Tổng Quan
                    </button>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'orders'
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <FileText className="w-5 h-5" />
                      Đơn Hàng
                    </button>
                    <button
                      onClick={() => setActiveTab('models')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'models'
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      <Upload className="w-5 h-5" />
                      Mô Hình 3D
                    </button>
                    <button
                      onClick={() => setActiveTab('profile')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        activeTab === 'profile'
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

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardBody>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-neutral-600 mb-1">Tổng Đơn Hàng</p>
                            <p className="text-3xl font-bold text-neutral-900">
                              {MOCK_ORDERS.length}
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
                            <p className="text-sm text-neutral-600 mb-1">Đang Xử Lý</p>
                            <p className="text-3xl font-bold text-secondary-600">
                              {MOCK_ORDERS.filter(o => o.status === 'printing' || o.status === 'pending').length}
                            </p>
                          </div>
                          <Clock className="w-12 h-12 text-secondary-500 opacity-20" />
                        </div>
                      </CardBody>
                    </Card>

                    <Card>
                      <CardBody>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-neutral-600 mb-1">Hoàn Thành</p>
                            <p className="text-3xl font-bold text-accent-600">
                              {MOCK_ORDERS.filter(o => o.status === 'completed').length}
                            </p>
                          </div>
                          <CheckCircle className="w-12 h-12 text-accent-500 opacity-20" />
                        </div>
                      </CardBody>
                    </Card>
                  </div>

                  {/* Recent Orders */}
                  <Card>
                    <CardHeader>
                      <h3 className="text-xl font-display font-semibold text-neutral-900">
                        Đơn Hàng Gần Đây
                      </h3>
                    </CardHeader>
                    <CardBody>
                      <div className="space-y-4">
                        {MOCK_ORDERS.slice(0, 3).map((order) => (
                          <div
                            key={order.id}
                            className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="font-semibold text-neutral-900">
                                  #{order.id} - {order.modelName}
                                </h4>
                                {getStatusBadge(order.status)}
                              </div>
                              <p className="text-sm text-neutral-600">
                                {order.material} • {order.color} • x{order.quantity}
                              </p>
                              <p className="text-xs text-neutral-500 mt-1">
                                Đặt hàng: {order.createdAt}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-primary-600">
                                {formatPrice(order.total)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardBody>
                    <CardFooter>
                      <Button
                        variant="outline"
                        size="md"
                        fullWidth
                        onClick={() => setActiveTab('orders')}
                      >
                        Xem Tất Cả Đơn Hàng
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <h3 className="text-xl font-display font-semibold text-neutral-900">
                        Tất Cả Đơn Hàng
                      </h3>
                    </CardHeader>
                    <CardBody>
                      <div className="space-y-4">
                        {MOCK_ORDERS.map((order) => (
                          <div
                            key={order.id}
                            className="p-6 border border-neutral-200 rounded-lg hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h4 className="text-lg font-semibold text-neutral-900 mb-1">
                                  Đơn Hàng #{order.id}
                                </h4>
                                <p className="text-sm text-neutral-600">
                                  Đặt hàng: {order.createdAt}
                                </p>
                              </div>
                              {getStatusBadge(order.status)}
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div>
                                <p className="text-sm text-neutral-600">Mô hình:</p>
                                <p className="font-medium text-neutral-900">{order.modelName}</p>
                              </div>
                              <div>
                                <p className="text-sm text-neutral-600">Vật liệu:</p>
                                <p className="font-medium text-neutral-900">{order.material}</p>
                              </div>
                              <div>
                                <p className="text-sm text-neutral-600">Màu sắc:</p>
                                <p className="font-medium text-neutral-900">{order.color}</p>
                              </div>
                              <div>
                                <p className="text-sm text-neutral-600">Số lượng:</p>
                                <p className="font-medium text-neutral-900">x{order.quantity}</p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
                              <div className="text-sm text-neutral-600">
                                {order.completedAt && `Hoàn thành: ${order.completedAt}`}
                                {order.estimatedCompletion && `Dự kiến: ${order.estimatedCompletion}`}
                              </div>
                              <p className="text-xl font-bold text-primary-600">
                                {formatPrice(order.total)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardBody>
                  </Card>
                </div>
              )}

              {/* Models Tab */}
              {activeTab === 'models' && (
                <Card>
                  <CardHeader>
                    <h3 className="text-xl font-display font-semibold text-neutral-900">
                      Mô Hình 3D Đã Lưu
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <div className="text-center py-12">
                      <Upload className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
                      <p className="text-neutral-600 mb-4">
                        Chưa có mô hình nào được lưu
                      </p>
                      <Link href="/upload">
                        <Button variant="primary" size="md">
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Model Mới
                        </Button>
                      </Link>
                    </div>
                  </CardBody>
                </Card>
              )}

              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <h3 className="text-xl font-display font-semibold text-neutral-900">
                        Thông Tin Cá Nhân
                      </h3>
                    </CardHeader>
                    <CardBody>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-neutral-700">Họ và tên</label>
                          <p className="text-lg text-neutral-900 mt-1">{user.displayName || 'Chưa cập nhật'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-neutral-700">Email</label>
                          <p className="text-lg text-neutral-900 mt-1">{user.email}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-neutral-700">Vai trò</label>
                          <p className="text-lg text-neutral-900 mt-1 capitalize">{user.role}</p>
                        </div>
                      </div>
                    </CardBody>
                    <CardFooter>
                      <Button variant="outline" size="md">
                        <Settings className="w-4 h-4 mr-2" />
                        Chỉnh Sửa Thông Tin
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card>
                    <CardHeader>
                      <h3 className="text-xl font-display font-semibold text-neutral-900">
                        Bảo Mật
                      </h3>
                    </CardHeader>
                    <CardBody>
                      <Button variant="outline" size="md">
                        Đổi Mật Khẩu
                      </Button>
                    </CardBody>
                  </Card>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
