import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-primary-50 to-secondary-50 flex flex-col">
      <Header variant="minimal" showCart={false} />

      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="text-center max-w-2xl">
          {/* 404 Illustration */}
          <div className="mb-8">
            <div className="text-9xl font-display font-bold text-primary-500 opacity-20">
              404
            </div>
            <div className="text-6xl mb-4">🔍</div>
          </div>

          {/* Content */}
          <h1 className="text-4xl font-display font-bold text-neutral-900 mb-4">
            Không Tìm Thấy Trang
          </h1>
          <p className="text-xl text-neutral-600 mb-8">
            Xin lỗi, trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button variant="primary" size="lg">
                🏠 Về Trang Chủ
              </Button>
            </Link>
            <Link href="/upload">
              <Button variant="outline" size="lg">
                📤 Upload Model
              </Button>
            </Link>
          </div>

          {/* Helpful Links */}
          <div className="mt-12 pt-8 border-t border-neutral-200">
            <p className="text-sm text-neutral-600 mb-4">
              Bạn có thể quan tâm:
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/login" className="text-primary-600 hover:underline text-sm">
                Đăng nhập
              </Link>
              <Link href="/register" className="text-primary-600 hover:underline text-sm">
                Đăng ký
              </Link>
              <Link href="/cart" className="text-primary-600 hover:underline text-sm">
                Giỏ hàng
              </Link>
              <Link href="#" className="text-primary-600 hover:underline text-sm">
                Trợ giúp
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
