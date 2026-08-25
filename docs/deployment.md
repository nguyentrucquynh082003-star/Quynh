# Hướng dẫn Deploy lên Vercel

## 1. Deploy qua Vercel CLI
```bash
npm i -g vercel
vercel
```

## 2. Deploy qua GitHub
1. Push toàn bộ mã nguồn lên repository GitHub của bạn:
```bash
git init
git add .
git commit -m "feat: complete Food Diary personal web app"
git remote add origin https://github.com/your-username/food-diary.git
git push -u origin main
```
2. Đăng nhập [Vercel](https://vercel.com) và chọn **Add New Project > Import Git Repository**.
3. Trong phần **Environment Variables**, thêm 2 biến:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Nhấn **Deploy**.
