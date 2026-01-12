'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-error-50 to-warning-50 flex items-center justify-center px-6">
          <div className="max-w-2xl w-full text-center">
            <div className="mb-8">
              <div className="text-6xl mb-4">⚠️</div>
              <h1 className="text-4xl font-display font-bold text-neutral-900 mb-4">
                Đã Có Lỗi Xảy Ra
              </h1>
              <p className="text-xl text-neutral-600 mb-2">
                Xin lỗi, ứng dụng gặp sự cố không mong muốn.
              </p>
              {this.state.error && (
                <details className="mt-4 text-left bg-white rounded-lg p-4 border border-neutral-200">
                  <summary className="cursor-pointer font-medium text-neutral-700 mb-2">
                    Chi tiết lỗi
                  </summary>
                  <pre className="text-xs text-error-600 overflow-auto">
                    {this.state.error.toString()}
                  </pre>
                </details>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="primary"
                size="lg"
                onClick={() => {
                  this.setState({ hasError: false, error: undefined });
                  window.location.href = '/';
                }}
              >
                🏠 Về Trang Chủ
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => window.location.reload()}
              >
                🔄 Tải Lại Trang
              </Button>
            </div>

            <p className="mt-8 text-sm text-neutral-500">
              Nếu lỗi vẫn tiếp diễn, vui lòng{' '}
              <a href="/contact" className="text-primary-600 hover:underline">
                liên hệ hỗ trợ
              </a>
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
