'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { registerUser } from '@/lib/firebase/auth';
import { useUserStore } from '@/store/userStore';

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);

  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (!formData.displayName || !formData.email || !formData.password || !formData.confirmPassword) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return false;
    }

    if (formData.displayName.length < 2) {
      toast.error('Tên phải có ít nhất 2 ký tự');
      return false;
    }

    if (formData.password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return false;
    }

    if (!acceptTerms) {
      toast.error('Vui lòng đồng ý với Điều khoản sử dụng');
      return false;
    }

    return true;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const user = await registerUser(
        formData.email,
        formData.password,
        formData.displayName,
        'customer'
      );
      setUser(user);
      toast.success('🎉 Đăng ký thành công!');
      router.push('/upload');
    } catch (error: any) {
      toast.error(error.message || 'Đăng ký thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-secondary-50 to-accent-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="text-4xl font-display font-bold bg-gradient-secondary bg-clip-text text-transparent">
              🖨️ 3D Print SaaS
            </h1>
          </Link>
          <p className="text-neutral-600 mt-2">
            Tạo tài khoản mới
          </p>
        </div>

        {/* Register Card */}
        <Card>
          <CardHeader>
            <h2 className="text-2xl font-display font-semibold text-neutral-900">
              Đăng Ký
            </h2>
            <p className="text-sm text-neutral-600 mt-1">
              Bắt đầu in 3D ngay hôm nay
            </p>
          </CardHeader>

          <CardBody>
            <form onSubmit={handleRegister} className="space-y-4">
              <Input
                type="text"
                name="displayName"
                label="Họ và tên"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
                autoComplete="name"
                required
              />

              <Input
                type="email"
                name="email"
                label="Email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                autoComplete="email"
                required
              />

              <Input
                type="password"
                name="password"
                label="Mật khẩu"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="new-password"
                helperText="Tối thiểu 6 ký tự"
                required
              />

              <Input
                type="password"
                name="confirmPassword"
                label="Xác nhận mật khẩu"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="new-password"
                required
              />

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded ${
                          formData.password.length >= level * 2
                            ? formData.password.length >= 8
                              ? 'bg-accent-500'
                              : formData.password.length >= 6
                              ? 'bg-secondary-500'
                              : 'bg-warning-500'
                            : 'bg-neutral-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-600">
                    {formData.password.length < 6 && 'Mật khẩu yếu'}
                    {formData.password.length >= 6 && formData.password.length < 8 && 'Mật khẩu trung bình'}
                    {formData.password.length >= 8 && 'Mật khẩu mạnh'}
                  </p>
                </div>
              )}

              {/* Terms and Conditions */}
              <label className="flex items-start">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4 mt-1 text-primary-500 border-neutral-300 rounded focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-neutral-600">
                  Tôi đồng ý với{' '}
                  <Link href="/terms" className="text-primary-600 hover:text-primary-700 font-medium">
                    Điều khoản sử dụng
                  </Link>
                  {' '}và{' '}
                  <Link href="/privacy" className="text-primary-600 hover:text-primary-700 font-medium">
                    Chính sách bảo mật
                  </Link>
                </span>
              </label>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isLoading}
              >
                {isLoading ? 'Đang đăng ký...' : 'Đăng Ký'}
              </Button>
            </form>
          </CardBody>

          <CardFooter>
            <div className="text-center">
              <p className="text-sm text-neutral-600">
                Đã có tài khoản?{' '}
                <Link
                  href="/login"
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  Đăng nhập
                </Link>
              </p>
            </div>
          </CardFooter>
        </Card>

        {/* Benefits */}
        <div className="mt-8 space-y-3">
          <p className="text-center text-sm font-medium text-neutral-700">
            Lợi ích khi đăng ký:
          </p>
          <div className="space-y-2">
            {[
              '✅ Lưu trữ mô hình 3D của bạn',
              '✅ Theo dõi đơn hàng dễ dàng',
              '✅ Nhận ưu đãi độc quyền',
              '✅ Lịch sử giá và đơn hàng',
            ].map((benefit, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-sm text-neutral-600 bg-white/50 rounded-lg px-4 py-2"
              >
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-neutral-600 hover:text-primary-600">
            ← Quay về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
