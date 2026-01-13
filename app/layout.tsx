import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next"
export const metadata: Metadata = {
  title: "3D Printer SaaS - In 3D Theo Yêu Cầu",
  description: "Dịch vụ in 3D chuyên nghiệp - Upload model, tùy chỉnh và đặt hàng ngay",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Chivo:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased font-body">
        <QueryProvider>
          {children}
          <Toaster position="top-right" richColors />
          <Analytics />
        </QueryProvider>
      </body>
    </html>
  );
}
