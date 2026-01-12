'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { loginUser, resetPassword } from '@/lib/firebase/auth';
import { useUserStore } from '@/store/userStore';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    setIsLoading(true);
    try {
      const user = await loginUser(email, password);
      setUser(user);
      toast.success('🎉 Đăng nhập thành công!');
      router.push('/upload');
    } catch (error: any) {
      toast.error(error.message || 'Đăng nhập thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!resetEmail) {
      toast.error('Vui lòng nhập email');
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword(resetEmail);
      toast.success('📧 Email đặt lại mật khẩu đã được gửi!');
      setShowResetPassword(false);
      setResetEmail('');
    } catch (error: any) {
      toast.error(error.message || 'Gửi email thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="text-4xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
              🖨️ 3D Print SaaS
            </h1>
          </Link>
          <p className="text-neutral-600 mt-2">
            Đăng nhập để tiếp tục
          </p>
        </div>

        {/* Login/Reset Password Card */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-display font-semibold text-neutral-900">
              {showResetPassword ? 'Đặt Lại Mật Khẩu' : 'Đăng Nhập'}
            </h2>
          </CardHeader>

          <CardBody>
            {!showResetPassword ? (
              // Login Form
              <form onSubmit={handleLogin} className="space-y-4">
                <Input
                  type="email"
                  label="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  autoComplete="email"
                  required
                />

                <Input
                  type="password"
                  label="Mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />

                <div className="flex items-center justify-between">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-primary-500 border-neutral-300 rounded focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-neutral-600">Ghi nhớ đăng nhập</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowResetPassword(true)}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Quên mật khẩu?
                  </button>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  isLoading={isLoading}
                >
                  {isLoading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
                </Button>
              </form>
            ) : (
              // Reset Password Form
              <form onSubmit={handleResetPassword} className="space-y-4">
                <p className="text-sm text-neutral-600 mb-4">
                  Nhập email của bạn và chúng tôi sẽ gửi link đặt lại mật khẩu.
                </p>

                <Input
                  type="email"
                  label="Email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="your@email.com"
                  autoComplete="email"
                  required
                />

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    fullWidth
                    onClick={() => {
                      setShowResetPassword(false);
                      setResetEmail('');
                    }}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isLoading}
                  >
                    {isLoading ? 'Đang gửi...' : 'Gửi Email'}
                  </Button>
                </div>
              </form>
            )}
          </CardBody>

          <CardFooter>
            {!showResetPassword && (
              <div className="text-center">
                <p className="text-sm text-neutral-600">
                  Chưa có tài khoản?{' '}
                  <Link
                    href="/register"
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Đăng ký ngay
                  </Link>
                </p>
              </div>
            )}
          </CardFooter>
        </Card>

        {/* Divider */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50 text-neutral-500">
                hoặc
              </span>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mt-6 text-center space-y-2">
          <Link href="/" className="block text-sm text-neutral-600 hover:text-primary-600">
            ← Quay về trang chủ
          </Link>
          <Link href="/upload" className="block text-sm text-neutral-600 hover:text-primary-600">
            Tiếp tục không đăng nhập →
          </Link>
        </div>
      </div>
    </div>
  );
}
