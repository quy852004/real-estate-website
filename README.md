# Phuoc Le — website bất động sản cá nhân

```bash
npm install
cp .env.example .env     # đặt ADMIN_PASSWORD và ADMIN_SECRET (≥ 16 ký tự ngẫu nhiên)
npm run dev              # http://localhost:3000  → tự chuyển sang /vi
```

- Trang công khai: `/vi`, `/en`, `/ru`, `/zh`, `/ko`
- Quản trị: `/admin` (đăng nhập tại `/admin/login`)
- Tin lưu ở `data/listings.json`; ảnh/video tải lên lưu ở `public/uploads`
- Thông tin liên hệ (số điện thoại, Zalo, WhatsApp, Telegram, KakaoTalk, email, kênh Telegram): `lib/site.ts`
- 6 quận ở trang chủ: `lib/districts.ts` (tên phải trùng trường "Quận / khu vực" của tin)
- Chữ hiển thị (tiêu đề, giới thiệu, slogan) cho 5 ngôn ngữ: `messages/*.json`
- Ảnh: `public/background/bg.jpg` (hero), `public/background/band.jpg` (dải slogan), `public/profile/portrait.jpg` (ảnh chủ trang)
- Tin mẫu: `data/listings.json` (cờ `sample`)
- Cần máy chủ có ổ đĩa ghi được (VPS, Docker volume). Không phù hợp hosting serverless vì tin và ảnh ghi vào file.
