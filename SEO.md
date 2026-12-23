# SEO: giúp Google tìm thấy danangdom.com

## Đã làm sẵn trong code
- Mỗi trang có tiêu đề và mô tả riêng, thẻ chuẩn (canonical) và `hreflang` cho 5 ngôn ngữ (vi, en, ru, zh, ko + x-default).
- `https://danangdom.com/sitemap.xml` tự cập nhật theo tin đang có (kèm các bản ngôn ngữ); `robots.txt` chặn `/admin` và `/api`.
- Thẻ chia sẻ mạng xã hội (Open Graph, Twitter) với ảnh `public/og-image.png`; mỗi tin dùng ảnh bìa riêng nếu là ảnh có thật.
- Dữ liệu có cấu trúc (JSON-LD): trang chủ khai báo "môi giới bất động sản" khu vực Đà Nẵng, mỗi tin khai báo giá, diện tích, địa chỉ.
- Trang Yêu thích và trang quản trị được đánh dấu không lập chỉ mục.
- Logo ở đầu trang và biểu tượng tab trình duyệt (favicon).

## Việc bạn cần làm (quan trọng hơn code)
### 1. Google Search Console (miễn phí, làm đầu tiên)
1. Vào search.google.com/search-console, chọn **Add property → Domain**, nhập `danangdom.com`.
2. Google đưa một bản ghi **TXT**. Vào Cloudflare → DNS → thêm bản ghi TXT, tên `@`, giá trị Google đưa. Quay lại bấm **Verify** (có thể cần đợi vài phút).
3. Mục **Sitemaps** → nhập `sitemap.xml` → Submit.
4. Mục **URL Inspection** → dán `https://danangdom.com/vi` → **Request indexing**.
5. Sau vài ngày xem mục **Pages** để biết trang nào đã vào Google, trang nào bị loại và lý do.
Kiểm tra bằng cách gõ `site:danangdom.com` vào Google. Lập chỉ mục thường mất vài ngày đến vài tuần và không có gì đảm bảo trước.

### 2. Google Business Profile
Tạo hồ sơ tại business.google.com cho dịch vụ môi giới của bạn (loại hình hoạt động theo khu vực, không cần cửa hàng), ghi vùng phục vụ là Đà Nẵng, số điện thoại và địa chỉ website. Google sẽ yêu cầu xác minh. Đây là cách hiệu quả để xuất hiện khi khách tìm "môi giới nhà Đà Nẵng" trên Google và Maps.

### 3. Nội dung tin đăng
- Tên tin cụ thể, có loại nhà, quận, đặc điểm: "Căn hộ 2PN view biển Mỹ Khê, cho thuê tại Sơn Trà, Đà Nẵng".
- Mô tả riêng cho từng tin, vài câu có thông tin thật (hướng, nội thất, khoảng cách tiện ích). Không sao chép nguyên văn từ nơi khác.
- Ảnh thật, rõ nét, nén dưới khoảng 500 KB; đặt thứ tự ảnh bìa đẹp nhất lên đầu.
- Xoá tin đã cho thuê hoặc đã bán (hoặc cập nhật), tránh để trang hết hạn.

### 4. Liên kết trỏ về website
Đặt link `https://danangdom.com` vào mô tả 3 kênh Telegram, trang Facebook, Zalo, hồ sơ Google Business và mọi nơi bạn đăng tin. Liên kết từ các trang uy tín khác giúp Google tin tưởng website mới.

### 5. Duy trì
Thêm tin mới đều đặn; theo dõi Search Console hằng tuần lúc đầu; thêm Bing Webmaster Tools (có thể nhập từ Search Console).

## Đặt lại địa chỉ nếu đổi tên miền
Đặt `SITE_URL=https://ten-mien-moi.com` trong `.env` trên VPS rồi `docker compose up -d`.

## Thay logo và ảnh chia sẻ
- Logo đầu trang: đặt `public/brand/logo.svg` (hoặc `.png`, `.webp`) để thay biểu tượng ngôi nhà mặc định. Nên là logo vuông hoặc ngang cao khoảng 40 px; tên "Phuoc Le" vẫn hiện bên cạnh.
- Biểu tượng tab: thay `app/icon.svg`, `app/apple-icon.png` (180×180) và `app/favicon.ico`.
- Ảnh chia sẻ mạng xã hội: thay `public/og-image.png` (1200×630).
