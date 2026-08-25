# Hướng dẫn cài đặt & Thiết lập Supabase

## 1. Yêu cầu môi trường
- Node.js >= 18.x
- Trình duyệt web hiện đại (Chrome, Safari, Firefox, Edge)

## 2. Các bước cài đặt Local
```bash
# 1. Cài đặt các gói phụ thuộc
npm install

# 2. Khởi chạy máy chủ phát triển
npm run dev
```
Ứng dụng sẽ chạy tại `http://localhost:3000`.

## 3. Thiết lập kết nối Supabase
1. Truy cập [https://supabase.com](https://supabase.com) và tạo một Project mới.
2. Vào **SQL Editor** trong Supabase Dashboard, sao chép toàn bộ nội dung trong file `supabase/schema.sql` và nhấn **Run** để khởi tạo các bảng, quan hệ Foreign Key, Indexes, RLS Policies và Storage Buckets.
3. Vào mục **Project Settings > API**, lấy:
   - **Project URL**
   - **Project API Anon Key**
4. Mở file `.env` tại thư mục gốc và điền thông tin:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```
5. Khởi động lại ứng dụng `npm run dev`. Toàn bộ dữ liệu sẽ tự động đồng bộ thời gian thực với Supabase Cloud.
