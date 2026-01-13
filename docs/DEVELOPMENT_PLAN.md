# 3D Print SaaS - Development Plan

## Tổng Quan

Tài liệu này mô tả chi tiết các chức năng chưa được phát triển và hướng dẫn implement từng feature.

---

## Mục Lục

1. [Critical: Payment & Order Flow](#1-critical-payment--order-flow)
2. [Admin Panel Features](#2-admin-panel-features)
3. [Data Integration](#3-data-integration)
4. [Missing Pages](#4-missing-pages)
5. [3D Features](#5-3d-features)

---

## 1. Critical: Payment & Order Flow

### 1.1 Order Creation in Firestore

**Files cần sửa:**
- `app/cart/page.tsx` (line 26-30)
- `app/checkout/page.tsx` (line 70-73)

**Hiện tại:** Simulated delay, không lưu order vào database

**Cần implement:**

```typescript
// lib/firebase/orders.ts
import { db } from './config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface OrderData {
  userId: string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  totalAmount: number;
  status: 'pending' | 'paid' | 'printing' | 'shipped' | 'completed' | 'cancelled';
}

export async function createOrder(orderData: OrderData) {
  const orderRef = await addDoc(collection(db, 'orders'), {
    ...orderData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return orderRef.id;
}

export async function getOrdersByUser(userId: string) {
  // Fetch orders từ Firestore
}

export async function updateOrderStatus(orderId: string, status: string) {
  // Update order status
}
```

**Steps:**
1. Tạo file `lib/firebase/orders.ts`
2. Định nghĩa Order interface trong `types/models.ts`
3. Tạo Firestore collection `orders`
4. Update `app/checkout/page.tsx` để gọi `createOrder()`
5. Viết tests cho order creation

---

### 1.2 Payment API Integration (SePay)

**Files cần sửa:**
- `app/api/payment/create/route.ts`
- `app/api/webhook/sepay/route.ts` (line 85, 88, 99)

**Hiện tại:** Mock payment, webhook không gửi notifications

**Cần implement:**

```typescript
// lib/payment/sepay.ts
export async function createPaymentRequest(orderId: string, amount: number) {
  const response = await fetch('https://api.sepay.vn/v2/payment', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.SEPAY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      order_id: orderId,
      amount: amount,
      callback_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhook/sepay`,
    }),
  });
  return response.json();
}
```

**Steps:**
1. Đăng ký SePay sandbox account
2. Lấy API keys và thêm vào `.env`
3. Implement `lib/payment/sepay.ts`
4. Update payment create route
5. Test với sandbox mode

---

### 1.3 Email Notifications

**Files cần sửa:**
- `app/api/webhook/sepay/route.ts`

**Cần implement:**

```typescript
// lib/email/notifications.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOrderConfirmation(email: string, orderId: string) {
  await resend.emails.send({
    from: 'orders@3dprint.vn',
    to: email,
    subject: `Xác nhận đơn hàng #${orderId}`,
    html: `<h1>Cảm ơn bạn đã đặt hàng!</h1>...`,
  });
}

export async function sendPaymentFailure(email: string, orderId: string) {
  // Send failure notification
}

export async function notifyAdmin(message: string) {
  // Notify admin via email or Slack
}
```

**Steps:**
1. Chọn email service (Resend, SendGrid, hoặc Nodemailer)
2. Tạo email templates
3. Implement notification functions
4. Update webhook to send emails
5. Test email delivery

---

## 2. Admin Panel Features

### 2.1 Order Management

**File:** `app/admin/page.tsx` (line 417-431)

**Hiện tại:** Placeholder message "Tính năng quản lý đơn hàng đang được phát triển..."

**Cần implement:**

```tsx
// components/admin/OrderManagement.tsx
'use client';

import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'printing' | 'completed'>('all');

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orderData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(orderData);
    });
    return unsubscribe;
  }, []);

  return (
    <div>
      {/* Filter tabs */}
      {/* Order table */}
      {/* Order detail modal */}
      {/* Update status buttons */}
    </div>
  );
}
```

**Features cần có:**
- Danh sách orders với pagination
- Filter theo status
- Search theo customer name/email
- Chi tiết đơn hàng (modal)
- Update status (pending → printing → shipped → completed)
- Cancel order
- Export orders to CSV

**Steps:**
1. Tạo `components/admin/OrderManagement.tsx`
2. Tạo `components/admin/OrderDetailModal.tsx`
3. Tạo `components/admin/OrderStatusBadge.tsx`
4. Implement real-time updates với Firestore onSnapshot
5. Thêm pagination và filtering
6. Viết tests

---

### 2.2 Customer Management

**File:** `app/admin/page.tsx` (line 433-447)

**Hiện tại:** Placeholder message

**Cần implement:**

```tsx
// components/admin/CustomerManagement.tsx
export function CustomerManagement() {
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Fetch từ Firestore users collection
  // Show: email, displayName, totalOrders, totalSpent, createdAt
  // Actions: view orders, ban/unban
}
```

**Features cần có:**
- Danh sách khách hàng
- Thống kê: số đơn hàng, tổng chi tiêu
- Xem lịch sử đơn hàng của customer
- Search/filter

---

### 2.3 Materials Management

**File:** `app/admin/page.tsx` (line 449-463)

**Hiện tại:** Placeholder message

**Cần implement:**

```tsx
// components/admin/MaterialsManagement.tsx
interface Material {
  id: string;
  name: string;
  type: 'PLA' | 'ABS' | 'PETG' | 'TPU' | 'Resin';
  pricePerGram: number;
  colors: string[];
  inStock: boolean;
  properties: {
    strength: number;
    flexibility: number;
    heatResistance: number;
  };
}

export function MaterialsManagement() {
  // CRUD operations for materials
  // Add/edit material form
  // Toggle in-stock status
  // Manage available colors
}
```

**Firestore structure:**
```
materials/
  {materialId}/
    name: string
    type: string
    pricePerGram: number
    colors: string[]
    inStock: boolean
    properties: object
```

---

### 2.4 System Settings

**File:** `app/admin/page.tsx` (line 465-479)

**Cần implement:**

```tsx
// components/admin/SystemSettings.tsx
export function SystemSettings() {
  return (
    <div>
      {/* Pricing settings */}
      <PricingSettings />

      {/* Shipping settings */}
      <ShippingSettings />

      {/* Email templates */}
      <EmailTemplates />

      {/* Site configuration */}
      <SiteConfig />
    </div>
  );
}
```

**Settings cần có:**
- Base price per gram
- Shipping rates by region
- Email templates (order confirmation, etc.)
- Site name, logo, contact info
- Payment gateway settings

---

## 3. Data Integration

### 3.1 Replace Mock Materials

**File:** `app/upload/page.tsx` (line 22-75)

**Hiện tại:** `MOCK_MATERIALS` hardcoded

**Cần implement:**

```typescript
// hooks/useMaterials.ts
import { useQuery } from '@tanstack/react-query';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export function useMaterials() {
  return useQuery({
    queryKey: ['materials'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'materials'));
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
```

**Steps:**
1. Seed materials data vào Firestore
2. Tạo `hooks/useMaterials.ts`
3. Update `app/upload/page.tsx` để dùng hook
4. Add loading/error states

---

### 3.2 Replace Mock Orders (Dashboard)

**File:** `app/dashboard/page.tsx` (line 26-60)

**Hiện tại:** `MOCK_ORDERS` hardcoded

**Cần implement:**

```typescript
// hooks/useUserOrders.ts
import { useQuery } from '@tanstack/react-query';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';

export function useUserOrders(userId: string) {
  return useQuery({
    queryKey: ['orders', userId],
    queryFn: async () => {
      const q = query(
        collection(db, 'orders'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    },
    enabled: !!userId,
  });
}
```

---

### 3.3 Saved Models Feature

**File:** `app/dashboard/page.tsx` (line 390-411)

**Hiện tại:** Empty state "Chưa có mô hình nào được lưu"

**Cần implement:**

```typescript
// Firestore structure
models/
  {modelId}/
    userId: string
    fileName: string
    fileUrl: string (Cloud Storage)
    dimensions: { x, y, z }
    volume: number
    createdAt: timestamp

// hooks/useUserModels.ts
export function useUserModels(userId: string) {
  // Fetch user's saved models from Firestore
}

// Upload flow update
// After parsing 3D file, save to Cloud Storage and Firestore
```

---

## 4. Missing Pages

### 4.1 Static/Legal Pages

**Cần tạo:**

| Page | Path | Priority |
|------|------|----------|
| About Us | `/about` | Medium |
| Contact | `/contact` | High |
| Terms of Service | `/terms` | High |
| Privacy Policy | `/privacy` | High |
| Cookie Policy | `/cookies` | Low |
| Refund Policy | `/refund` | Medium |
| Blog | `/blog` | Low |
| Careers | `/careers` | Low |

**Template cho legal pages:**

```tsx
// app/terms/page.tsx
export default function TermsPage() {
  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-8">Điều Khoản Dịch Vụ</h1>

      <section className="prose prose-lg">
        <h2>1. Giới Thiệu</h2>
        <p>...</p>

        <h2>2. Điều Kiện Sử Dụng</h2>
        <p>...</p>

        {/* More sections */}
      </section>
    </div>
  );
}
```

---

### 4.2 Contact Page

**Cần implement form liên hệ:**

```tsx
// app/contact/page.tsx
export default function ContactPage() {
  return (
    <div>
      <h1>Liên Hệ</h1>

      {/* Contact form */}
      <form>
        <Input label="Họ tên" />
        <Input label="Email" type="email" />
        <Input label="Số điện thoại" />
        <Textarea label="Nội dung" />
        <Button type="submit">Gửi</Button>
      </form>

      {/* Contact info */}
      <div>
        <p>Email: support@3dprint.vn</p>
        <p>Phone: 0123 456 789</p>
        <p>Address: ...</p>
      </div>

      {/* Google Maps embed */}
    </div>
  );
}
```

---

### 4.3 Pricing Section

**File:** `app/page.tsx` - Thêm pricing section

```tsx
// components/home/PricingSection.tsx
export function PricingSection() {
  return (
    <section id="pricing" className="py-20">
      <h2>Bảng Giá</h2>

      <div className="grid grid-cols-3 gap-8">
        {/* Material pricing cards */}
        <PricingCard material="PLA" price={500} unit="gram" />
        <PricingCard material="ABS" price={600} unit="gram" />
        <PricingCard material="PETG" price={700} unit="gram" />
      </div>

      {/* Pricing calculator */}
      <PricingCalculator />
    </section>
  );
}
```

---

### 4.4 FAQ Section

```tsx
// components/home/FAQSection.tsx
const faqs = [
  {
    question: "Thời gian in 3D mất bao lâu?",
    answer: "Tùy thuộc vào kích thước và độ phức tạp..."
  },
  {
    question: "Những định dạng file nào được hỗ trợ?",
    answer: "Chúng tôi hỗ trợ STL, OBJ, 3MF..."
  },
  // More FAQs
];

export function FAQSection() {
  return (
    <section id="faq">
      <h2>Câu Hỏi Thường Gặp</h2>
      <Accordion items={faqs} />
    </section>
  );
}
```

---

## 5. 3D Features

### 5.1 OBJ File Parser

**File:** `lib/3d/parser.ts` (line 52-54)

**Hiện tại:** Throws error "OBJ parsing chưa được implement"

**Cần implement:**

```typescript
export function parseOBJFile(buffer: ArrayBuffer): Model3DData {
  const text = new TextDecoder().decode(buffer);
  const lines = text.split('\n');

  const vertices: number[] = [];
  const faces: number[] = [];

  for (const line of lines) {
    const parts = line.trim().split(/\s+/);

    if (parts[0] === 'v') {
      // Vertex: v x y z
      vertices.push(
        parseFloat(parts[1]),
        parseFloat(parts[2]),
        parseFloat(parts[3])
      );
    } else if (parts[0] === 'f') {
      // Face: f v1 v2 v3 (1-indexed)
      const indices = parts.slice(1).map(p => {
        const idx = parseInt(p.split('/')[0]) - 1;
        return idx;
      });

      // Triangulate if more than 3 vertices
      for (let i = 1; i < indices.length - 1; i++) {
        faces.push(indices[0], indices[i], indices[i + 1]);
      }
    }
  }

  // Calculate bounding box and volume
  const boundingBox = calculateBoundingBox(vertices);
  const volume = calculateVolume(vertices, faces);

  return {
    vertices: new Float32Array(vertices),
    indices: new Uint32Array(faces),
    boundingBox,
    volume,
    triangleCount: faces.length / 3,
  };
}
```

---

### 5.2 Proper Watertight Check

**File:** `lib/3d/parser.ts` (line 150-153)

**Hiện tại:** Placeholder - always returns true

**Cần implement:**

```typescript
export function checkWatertight(vertices: Float32Array, indices: Uint32Array): boolean {
  // A mesh is watertight if every edge is shared by exactly 2 triangles
  const edgeCount = new Map<string, number>();

  for (let i = 0; i < indices.length; i += 3) {
    const v0 = indices[i];
    const v1 = indices[i + 1];
    const v2 = indices[i + 2];

    // Add edges (sorted to handle both directions)
    const edges = [
      [Math.min(v0, v1), Math.max(v0, v1)],
      [Math.min(v1, v2), Math.max(v1, v2)],
      [Math.min(v2, v0), Math.max(v2, v0)],
    ];

    for (const [a, b] of edges) {
      const key = `${a}-${b}`;
      edgeCount.set(key, (edgeCount.get(key) || 0) + 1);
    }
  }

  // Check all edges are shared by exactly 2 triangles
  for (const count of edgeCount.values()) {
    if (count !== 2) return false;
  }

  return true;
}
```

---

## Priority Matrix

| Priority | Feature | Effort | Impact |
|----------|---------|--------|--------|
| P0 | Order Creation in Firestore | Medium | Critical |
| P0 | Payment Integration | High | Critical |
| P1 | Email Notifications | Medium | High |
| P1 | Order Management (Admin) | High | High |
| P1 | Replace Mock Materials | Low | Medium |
| P1 | Replace Mock Orders | Low | Medium |
| P2 | Customer Management | Medium | Medium |
| P2 | Materials Management | Medium | Medium |
| P2 | Legal Pages (Terms, Privacy) | Low | Medium |
| P2 | Contact Page | Low | Medium |
| P3 | System Settings | Medium | Low |
| P3 | Saved Models Feature | Medium | Low |
| P3 | OBJ Parser | Low | Low |
| P3 | Watertight Check | Low | Low |
| P3 | Blog, Careers | Low | Low |

---

## Development Order (Recommended)

### Sprint 1: Core Order Flow
1. Order model & Firestore integration
2. Update checkout to create real orders
3. User dashboard shows real orders
4. Email notifications (basic)

### Sprint 2: Admin Panel
1. Order Management UI
2. Materials Management (for upload page)
3. Customer Management

### Sprint 3: Polish & Legal
1. Legal pages (Terms, Privacy, Refund)
2. Contact page with form
3. Pricing section on homepage
4. FAQ section

### Sprint 4: Advanced Features
1. Payment gateway integration (SePay)
2. Saved models feature
3. OBJ parser
4. System settings

---

## Environment Variables Needed

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=

# Payment (SePay)
SEPAY_API_KEY=
SEPAY_MERCHANT_ID=
SEPAY_WEBHOOK_SECRET=

# Email (Resend)
RESEND_API_KEY=

# App
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

## Testing Checklist

- [ ] Order creation saves to Firestore
- [ ] Payment webhook updates order status
- [ ] Email sends on order confirmation
- [ ] Admin can view and manage orders
- [ ] Materials load from Firestore
- [ ] User can see their order history
- [ ] All legal pages accessible
- [ ] Contact form submits successfully

---

*Last updated: 2026-01-13*
