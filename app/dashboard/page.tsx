'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { ProfileForm, AvatarUploader, ChangePasswordForm, AddressForm } from '@/components/profile';
import { useUserStore } from '@/store/userStore';
import { logoutUser } from '@/lib/firebase/auth';
import { formatPrice } from '@/lib/pricing/engine';
import { useUserOrders } from '@/hooks/useUserOrders';
import { Order, OrderStatus } from '@/types/models';
import { Timestamp } from 'firebase/firestore';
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
  ShoppingCart,
  Loader2
} from 'lucide-react';

// Helper to format Firestore Timestamp to string
function formatDate(timestamp: Timestamp | undefined): string {
  if (!timestamp) return '-';
  const date = timestamp.toDate();
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

// Loading fallback component
function DashboardLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
        <p className="text-neutral-600">Đang tải...</p>
      </div>
    </div>
  );
}

// Main dashboard content component
function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, setUser, isHydrated } = useUserStore();

  // Check for tab query param
  const tabParam = searchParams.get('tab');
  const initialTab = tabParam === 'orders' ? 'orders' : 'overview';

  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'models' | 'profile'>(initialTab);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Fetch real orders from Firestore
  const { orders, isLoading: ordersLoading, refetch: refetchOrders } = useUserOrders(user?.id);

  // Calculate stats from real orders
  const orderStats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending' || o.status === 'payment_processing').length,
    processing: orders.filter(o => o.status === 'paid' || o.status === 'printing').length,
    completed: orders.filter(o => o.status === 'completed' || o.status === 'shipped' || o.status === 'delivered').length,
  };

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

  // Redirect to login if not authenticated (only after hydration)
  useEffect(() => {
    if (isHydrated && !user) {
      router.push('/login?redirect=/dashboard');
    }
  }, [user, router, isHydrated]);

  // Show loading while hydrating or redirecting
  if (!isHydrated || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-neutral-600">Đang chuyển hướng...</p>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: OrderStatus) => {
    const badges = {
      pending: { label: 'Chờ xử lý', color: 'bg-warning-100 text-warning-700', icon: Clock },
      payment_processing: { label: 'Đang thanh toán', color: 'bg-warning-100 text-warning-700', icon: Clock },
      paid: { label: 'Đã thanh toán', color: 'bg-primary-100 text-primary-700', icon: CheckCircle },
      printing: { label: 'Đang in', color: 'bg-secondary-100 text-secondary-700', icon: Clock },
      completed: { label: 'Hoàn thành', color: 'bg-accent-100 text-accent-700', icon: CheckCircle },
      shipped: { label: 'Đang giao', color: 'bg-primary-100 text-primary-700', icon: Package },
      delivered: { label: 'Đã giao', color: 'bg-accent-100 text-accent-700', icon: CheckCircle },
      cancelled: { label: 'Đã hủy', color: 'bg-error-100 text-error-700', icon: XCircle },
    };
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${badge.color}`}>
        <Icon className="w-4 h-4" />
        {badge.label}
      </span>
    );
  };

  // Get first material name from order items
  const getOrderMaterial = (order: Order): string => {
    if (order.items.length > 0) {
      return order.items[0].printJob.settings.materialId;
    }
    return '-';
  };

  // Get total quantity from order
  const getOrderQuantity = (order: Order): number => {
    return order.items.reduce((sum, item) => sum + item.quantity, 0);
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
                              {ordersLoading ? '-' : orderStats.total}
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
                              {ordersLoading ? '-' : orderStats.pending + orderStats.processing}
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
                              {ordersLoading ? '-' : orderStats.completed}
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
                      {ordersLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        </div>
                      ) : orders.length === 0 ? (
                        <div className="text-center py-8">
                          <Package className="w-12 h-12 mx-auto text-neutral-300 mb-4" />
                          <p className="text-neutral-600">Bạn chưa có đơn hàng nào</p>
                          <Link href="/upload" className="mt-4 inline-block">
                            <Button variant="primary" size="md">
                              <Upload className="w-4 h-4 mr-2" />
                              Tạo Đơn Hàng Đầu Tiên
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {orders.slice(0, 3).map((order) => (
                            <div
                              key={order.id}
                              className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="font-semibold text-neutral-900">
                                    #{order.orderNumber}
                                  </h4>
                                  {getStatusBadge(order.status)}
                                </div>
                                <p className="text-sm text-neutral-600">
                                  {getOrderMaterial(order)} • x{getOrderQuantity(order)}
                                </p>
                                <p className="text-xs text-neutral-500 mt-1">
                                  Đặt hàng: {formatDate(order.createdAt)}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold text-primary-600">
                                  {formatPrice(order.pricing.total)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardBody>
                    {orders.length > 0 && (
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
                    )}
                  </Card>
                </div>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-display font-semibold text-neutral-900">
                          Tất Cả Đơn Hàng
                        </h3>
                        <Button variant="ghost" size="sm" onClick={() => refetchOrders()}>
                          <Loader2 className={`w-4 h-4 mr-2 ${ordersLoading ? 'animate-spin' : ''}`} />
                          Làm mới
                        </Button>
                      </div>
                    </CardHeader>
                    <CardBody>
                      {ordersLoading ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        </div>
                      ) : orders.length === 0 ? (
                        <div className="text-center py-12">
                          <Package className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
                          <p className="text-neutral-600 mb-4">Bạn chưa có đơn hàng nào</p>
                          <Link href="/upload">
                            <Button variant="primary" size="md">
                              <Upload className="w-4 h-4 mr-2" />
                              Tạo Đơn Hàng Đầu Tiên
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {orders.map((order) => (
                            <div
                              key={order.id}
                              className="p-6 border border-neutral-200 rounded-lg hover:shadow-md transition-shadow"
                            >
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <h4 className="text-lg font-semibold text-neutral-900 mb-1">
                                    Đơn Hàng #{order.orderNumber}
                                  </h4>
                                  <p className="text-sm text-neutral-600">
                                    Đặt hàng: {formatDate(order.createdAt)}
                                  </p>
                                </div>
                                {getStatusBadge(order.status)}
                              </div>

                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                <div>
                                  <p className="text-sm text-neutral-600">Số sản phẩm:</p>
                                  <p className="font-medium text-neutral-900">{order.items.length} mô hình</p>
                                </div>
                                <div>
                                  <p className="text-sm text-neutral-600">Tổng số lượng:</p>
                                  <p className="font-medium text-neutral-900">x{getOrderQuantity(order)}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-neutral-600">Vật liệu:</p>
                                  <p className="font-medium text-neutral-900">{getOrderMaterial(order)}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-neutral-600">Thanh toán:</p>
                                  <p className="font-medium text-neutral-900">
                                    {order.paymentStatus === 'completed' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
                                <div className="text-sm text-neutral-600">
                                  {order.printCompletedAt && `Hoàn thành: ${formatDate(order.printCompletedAt)}`}
                                  {order.shippedAt && ` • Giao hàng: ${formatDate(order.shippedAt)}`}
                                </div>
                                <p className="text-xl font-bold text-primary-600">
                                  {formatPrice(order.pricing.total)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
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
                  {/* Avatar & Basic Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <AvatarUploader user={user} />
                    <ProfileForm user={user} />
                  </div>

                  {/* Address Form */}
                  <AddressForm user={user} />

                  {/* Change Password */}
                  <ChangePasswordForm />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Export default with Suspense wrapper
export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
