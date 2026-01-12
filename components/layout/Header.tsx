'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useCartStore } from '@/store/cartStore';
import { useUserStore } from '@/store/userStore';
import { logoutUser } from '@/lib/firebase/auth';
import { toast } from 'sonner';
import { ShoppingCart, LogOut, User, Settings } from 'lucide-react';

interface HeaderProps {
  variant?: 'default' | 'minimal';
  showCart?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  variant = 'default',
  showCart = true
}) => {
  const router = useRouter();
  const { cart } = useCartStore();
  const { user, setUser } = useUserStore();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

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

  if (variant === 'minimal') {
    return (
      <header className="bg-white/80 backdrop-blur-sm border-b border-neutral-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary flex items-center justify-center rounded-lg">
                <span className="text-2xl">🖨️</span>
              </div>
              <h1 className="text-2xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
                3D Print SaaS
              </h1>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="sm">
                ← Trang Chủ
              </Button>
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white border-b border-neutral-200 shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-primary flex items-center justify-center rounded-lg">
              <span className="text-2xl">🖨️</span>
            </div>
            <h1 className="text-2xl font-display font-bold text-neutral-900">
              3D Print SaaS
            </h1>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/upload" className="text-neutral-600 hover:text-primary-600 font-medium transition-colors">
              Upload
            </Link>
            <Link href="#pricing" className="text-neutral-600 hover:text-primary-600 font-medium transition-colors">
              Bảng Giá
            </Link>
            <Link href="#how-it-works" className="text-neutral-600 hover:text-primary-600 font-medium transition-colors">
              Quy Trình
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm">
                    <User className="w-4 h-4 mr-2" />
                    {user.displayName || 'Dashboard'}
                  </Button>
                </Link>
                {user.role === 'admin' && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm">
                      <Settings className="w-4 h-4 mr-2" />
                      Admin
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Đăng xuất
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">
                    Đăng ký
                  </Button>
                </Link>
              </>
            )}
            {showCart && (
              <Link href="/cart">
                <Button variant="outline" size="sm" className="relative">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Giỏ hàng
                  {cart.totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.totalItems}
                    </span>
                  )}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
