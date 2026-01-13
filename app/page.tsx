'use client';

import Link from 'next/link';
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { useCartStore } from "@/store/cartStore";
import { useUserStore } from "@/store/userStore";

export default function Home() {
  const { cart } = useCartStore();
  const { user } = useUserStore();

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-primary-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary flex items-center justify-center">
                <span className="text-2xl">🖨️</span>
              </div>
              <h1 className="text-2xl font-display font-bold text-neutral-900">
                3D Print SaaS
              </h1>
            </Link>
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <Link href="/dashboard">
                    <Button variant="ghost" size="sm">
                      👤 {user.displayName || 'Dashboard'}
                    </Button>
                  </Link>
                  {user.role === 'admin' && (
                    <Link href="/admin">
                      <Button variant="ghost" size="sm">
                        🔧 Admin
                      </Button>
                    </Link>
                  )}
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
              <Link href="/cart">
                <div className="relative">
                  <Button variant="outline" size="sm">
                    🛒 Giỏ hàng ({cart.totalItems})
                  </Button>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-6xl font-display font-bold text-neutral-900 mb-6 leading-tight">
            In 3D Theo Yêu Cầu
            <br />
            <span className="text-primary-600">Chuyên Nghiệp & Nhanh Chóng</span>
          </h2>
          <p className="text-xl text-neutral-600 mb-8 leading-relaxed">
            Upload model 3D của bạn, tùy chỉnh vật liệu và màu sắc,
            nhận báo giá tức thì và đặt hàng chỉ trong vài phút.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/upload">
              <Button variant="primary" size="lg">
                📤 Upload Model Ngay
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              📊 Xem Bảng Giá
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-16">
        <h3 className="text-3xl font-display font-bold text-center text-neutral-900 mb-12">
          Tại Sao Chọn Chúng Tôi?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="elevated" padding="lg">
            <div className="text-center">
              <div className="text-5xl mb-4">⚡</div>
              <h4 className="text-xl font-display font-semibold mb-3">
                Báo Giá Tức Thì
              </h4>
              <p className="text-neutral-600">
                Tính toán giá dựa trên thể tích, vật liệu và thời gian in.
                Minh bạch 100%.
              </p>
            </div>
          </Card>

          <Card variant="elevated" padding="lg">
            <div className="text-center">
              <div className="text-5xl mb-4">🎨</div>
              <h4 className="text-xl font-display font-semibold mb-3">
                Đa Dạng Vật Liệu
              </h4>
              <p className="text-neutral-600">
                PLA, ABS, PETG, TPU, Nylon và nhiều loại vật liệu khác.
                Nhiều màu sắc lựa chọn.
              </p>
            </div>
          </Card>

          <Card variant="elevated" padding="lg">
            <div className="text-center">
              <div className="text-5xl mb-4">🚀</div>
              <h4 className="text-xl font-display font-semibold mb-3">
                Giao Hàng Nhanh
              </h4>
              <p className="text-neutral-600">
                In và giao hàng trong 3-5 ngày làm việc.
                Theo dõi đơn hàng realtime.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-6 py-16 bg-white/50 rounded-lg">
        <h3 className="text-3xl font-display font-bold text-center text-neutral-900 mb-12">
          Quy Trình Đặt Hàng
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { step: 1, icon: '📤', title: 'Upload Model', desc: 'Tải file STL/OBJ lên hệ thống' },
            { step: 2, icon: '⚙️', title: 'Tùy Chỉnh', desc: 'Chọn vật liệu, màu sắc, cài đặt in' },
            { step: 3, icon: '💳', title: 'Thanh Toán', desc: 'Đặt hàng và thanh toán an toàn' },
            { step: 4, icon: '📦', title: 'Nhận Hàng', desc: 'Nhận sản phẩm tại nhà trong 3-5 ngày' },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary-500 text-white font-display font-bold text-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                {item.step}
              </div>
              <div className="text-4xl mb-3">{item.icon}</div>
              <h4 className="font-display font-semibold text-lg mb-2">
                {item.title}
              </h4>
              <p className="text-sm text-neutral-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 py-20">
        <Card variant="elevated" padding="lg">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-3xl font-display font-bold text-neutral-900 mb-4">
              Sẵn Sàng Bắt Đầu?
            </h3>
            <p className="text-neutral-600 mb-6">
              Upload model 3D của bạn ngay bây giờ và nhận báo giá tức thì!
            </p>
            <Button variant="primary" size="lg">
              Bắt Đầu Ngay →
            </Button>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-8">
        <div className="container mx-auto px-6 text-center">
          <p className="text-neutral-400">
            © 2026 3D Print SaaS. Made with ❤️ using Next.js + React Three Fiber
          </p>
        </div>
      </footer>
    </div>
  );
}
