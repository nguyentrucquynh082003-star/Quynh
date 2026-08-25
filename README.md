# 🍜 Food Diary – Personal Food Journal & Restaurant Management

> **Food Diary** là một ứng dụng web nhật ký ẩm thực cá nhân hiện đại, giúp bạn lưu trữ toàn bộ các quán ăn đã ghé thăm, đánh giá món ăn chi tiết (1-10), ghi nhận chất lượng phục vụ, không gian, trải nghiệm giao thông, hóa đơn chi tiêu và quyết định có muốn quay lại hay không.

---

## ✨ Tính năng nổi bật

- **🍛 Dashboard thông minh**: Tổng kết số quán, số món đã thưởng thức, tổng chi tiêu, tỷ lệ quay lại, quán yêu thích và các quán ăn gần vị trí hiện tại của bạn.
- **🏬 Quản lý Quán ăn (Restaurant CRUD)**: Đầy đủ thông tin địa chỉ, tọa độ bản đồ, phân loại ẩm thực, mức giá, ảnh bìa, thang điểm chi tiết (Đồ ăn, Phục vụ, Không gian, Giao thông).
- **📝 Luồng ghi nhật ký đa bước (Multi-step Visit Log Wizard)**: Thiết kế trực quan từng bước: Chọn quán -> Trải nghiệm di chuyển & phục vụ -> Món đã ăn & Đánh giá -> Hóa đơn, Hình ảnh & Quyết định quay lại.
- **🍲 Thực đơn & So sánh món ăn (Cross-restaurant Dish Review)**: Đánh giá chi tiết từng món (Độ ngon, Định lượng, Giá trị) và so sánh chất lượng của cùng một món giữa các quán khác nhau.
- **🗺️ Bản đồ tương tác (Interactive Map & GPS Distance)**: Bản đồ Leaflet OpenStreetMap tích hợp công thức Haversine tính khoảng cách thực tế từ vị trí hiện tại của bạn tới từng quán.
- **📊 Thống kê trực quan (Analytics & Charts)**: Biểu đồ chi tiêu theo tháng, phân bổ theo danh mục ẩm thực, biểu đồ hình tròn tỷ lệ quay lại (❤️ Yes / 🤔 Maybe / ❌ No), bảng xếp hạng Top 10 quán & món ăn.
- **🔒 Bảo mật & Dữ liệu thực tế**: Tích hợp Supabase Authentication, PostgreSQL Database, Row Level Security (RLS) bảo vệ quyền riêng tư tuyệt đối, Supabase Storage cho hình ảnh.

---

## 🛠️ Công nghệ sử dụng

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Routing & State**: React Router, Context API (Auth, Location, Toast)
- **Map & Geolocation**: Leaflet, React Leaflet, OpenStreetMap, Geolocation API
- **Charts**: Recharts
- **Backend / Database**: Supabase, PostgreSQL, Row Level Security (RLS), Supabase Storage

---

## 🚀 Cài đặt & Chạy ứng dụng

### 1. Cài đặt các gói phụ thuộc
```bash
npm install
```

### 2. Cấu hình biến môi trường
Sao chép file `.env.example` thành `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Chạy môi trường phát triển
```bash
npm run dev
```
Truy cập `http://localhost:3000` trên trình duyệt.

### 4. Build sản phẩm
```bash
npm run build
```

---

## 📚 Tài liệu chi tiết
- [Kiến trúc hệ thống](docs/architecture.md)
- [Cấu trúc Database & RLS](docs/database.md)
- [Hướng dẫn thiết lập Supabase](docs/setup.md)
- [Hướng dẫn Deployment Vercel](docs/deployment.md)
