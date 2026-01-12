'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-error-50 to-warning-50 flex items-center justify-center px-6">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <div className="text-6xl mb-4">💥</div>
          <h1 className="text-4xl font-display font-bold text-neutral-900 mb-4">
            Có Lỗi Xảy Ra
          </h1>
          <p className="text-xl text-neutral-600 mb-4">
            Ứng dụng gặp sự cố không mong muốn. Vui lòng thử lại.
          </p>
          {error.message && (
            <div className="bg-white rounded-lg p-4 border border-error-200 mb-6">
              <p className="text-sm text-error-600 font-mono">
                {error.message}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="primary" size="lg" onClick={reset}>
            🔄 Thử Lại
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => (window.location.href = '/')}
          >
            🏠 Về Trang Chủ
          </Button>
        </div>
      </div>
    </div>
  );
}
