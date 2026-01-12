# 🚀 Quick Start Guide - 3D Printer SaaS

## ✅ Ứng Dụng Đang Chạy!

**URL**: http://localhost:3001

---

## 📋 Test Ngay Trong 5 Phút

### Bước 1: Mở Ứng Dụng

```bash
# Mở browser và truy cập:
http://localhost:3001
```

Bạn sẽ thấy:
- ✅ Homepage đẹp với gradient orange/yellow
- ✅ Header với logo 🖨️ 3D Print SaaS
- ✅ Hero section "In 3D Theo Yêu Cầu"
- ✅ Features section (Báo Giá Tức Thì, Đa Dạng Vật Liệu, Giao Hàng Nhanh)
- ✅ Quy trình đặt hàng (4 bước)
- ✅ Footer

### Bước 2: Upload Model 3D

1. Click button **"📤 Upload Model Ngay"** hoặc truy cập:
   ```
   http://localhost:3001/upload
   ```

2. **Download STL file mẫu** để test:
   - Option 1: [3DBenchy (phổ biến)](https://www.thingiverse.com/thing:763622/files)
   - Option 2: [Simple Cube](https://www.thingiverse.com/thing:1278865/files)
   - Option 3: Bất kỳ file .STL nào bạn có

3. **Upload file**:
   - Kéo thả file STL vào ô upload
   - Hoặc click "Chọn File" và chọn từ máy tính
   - Chờ parse file (vài giây)

### Bước 3: Xem 3D Preview

Sau khi upload thành công:
- ✅ Model hiển thị 3D với React Three Fiber
- ✅ Có thể xoay, zoom, pan model
- ✅ Thông tin chi tiết: Kích thước, Thể tích, Số polygon

### Bước 4: Tùy Chỉnh

1. **Chọn Vật Liệu**:
   - PLA Standard (200 VNĐ/gram)
   - ABS Premium (250 VNĐ/gram)
   - PETG Strong (280 VNĐ/gram)

2. **Chọn Màu Sắc**:
   - Trắng, Đen, Đỏ, Xanh, Vàng, etc.

3. **Cài Đặt In**:
   - **Layer Height**: 0.1mm (chi tiết) / 0.2mm (cân bằng) / 0.3mm (nhanh)
   - **Infill Density**: 10-100% (độ đặc)
   - **Supports**: Bật/tắt chống đỡ
   - **Raft/Brim**: Thêm lớp đáy
   - **Scale**: 10-200% (phóng to/thu nhỏ)

### Bước 5: Xem Giá

Bên phải màn hình sẽ tự động hiển thị:
- 💰 Chi phí vật liệu
- ⏱️ Chi phí công
- 📋 Phí cơ bản
- 🚚 Phí vận chuyển
- **💵 TỔNG CỘNG** (VNĐ)

### Bước 6: Thêm Vào Giỏ Hàng

Click button **"🛒 Thêm Vào Giỏ Hàng"**
- ✅ Toast notification "Đã thêm vào giỏ hàng!"
- ✅ Số lượng trong giỏ hàng tăng lên (header)

---

## 🎨 Features Đang Hoạt Động

### ✅ Đã Test Thành Công:
- [x] Homepage responsive
- [x] Custom design tokens (colors, typography, spacing)
- [x] Upload page workflow
- [x] Button components
- [x] Card components
- [x] Toast notifications (Sonner)

### 🔄 Cần File STL Để Test:
- [ ] STL file parsing
- [ ] 3D model viewer (React Three Fiber)
- [ ] Volume calculation
- [ ] Material selection
- [ ] Price calculation
- [ ] Add to cart

---

## 🐛 Troubleshooting

### Lỗi: "Port 3000 is in use"
✅ **Đã xử lý** - App tự động chạy trên port 3001

### Lỗi: "Module not found"
```bash
cd D:/claudekit-main/3d-printer-saas
pnpm install
```

### Lỗi: Firebase không kết nối
- Đang dùng **demo credentials** trong `.env.local`
- Để production: Tạo Firebase project và update credentials

### Cần restart server:
```bash
# Ctrl+C để stop server hiện tại
cd D:/claudekit-main/3d-printer-saas
pnpm dev
```

---

## 📁 File STL Mẫu Đề Xuất

### Dễ Test (Nhanh):
1. **Simple Cube** (~5KB)
   - https://www.thingiverse.com/thing:1278865

2. **Calibration Cube** (~50KB)
   - https://www.thingiverse.com/thing:1278865

### Phức Tạp Hơn:
3. **3DBenchy** (~5MB) - Model test phổ biến nhất
   - https://www.thingiverse.com/thing:763622

4. **Baby Yoda** (~2MB)
   - https://www.thingiverse.com/thing:4149759

---

## 🎯 Next Steps

### Để Hoàn Thiện Ứng Dụng:

1. **Setup Firebase Production**:
   ```bash
   # Tạo project tại firebase.google.com
   # Copy credentials vào .env.local
   # Enable Authentication, Firestore, Storage
   ```

2. **Test Upload Flow**:
   - Upload file STL thực tế
   - Verify 3D viewer hoạt động
   - Test price calculation

3. **Thêm Authentication**:
   - Login/Register pages
   - Protected routes
   - User dashboard

4. **Admin Panel**:
   - Order management
   - Material CRUD
   - Analytics dashboard

5. **Payment Integration**:
   - SePay merchant account
   - Test webhook
   - Production payment flow

6. **Deploy**:
   ```bash
   git push origin main
   # Deploy on Vercel
   # Add environment variables
   ```

---

## 💡 Tips

### Development:
```bash
# Watch logs
cd D:/claudekit-main/3d-printer-saas
pnpm dev

# Build production
pnpm build

# Check types
pnpm tsc --noEmit
```

### Testing Features:
1. **Cart Store**: Mở DevTools → Application → Local Storage → Xem cart state
2. **Design Tokens**: Inspect element → Xem CSS variables `--color-primary-500`
3. **3D Viewer**: Upload STL → Right click → Inspect → Check Three.js rendering

---

## 📞 Support

### Documentation:
- README.md - Full documentation
- Design tokens: `app/globals.css`
- TypeScript types: `types/models.ts`

### Code Structure:
```
components/     # UI components
lib/           # Business logic
store/         # State management
app/           # Pages & API routes
```

---

**🎉 Chúc bạn test thành công! Mọi thứ đã sẵn sàng để phát triển tiếp!**
