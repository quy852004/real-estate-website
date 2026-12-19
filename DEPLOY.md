# Triển khai lên VPS (Docker + HTTPS tự động)

Website ghi tin vào `data/listings.json` và ảnh vào `public/uploads`, nên cần máy chủ có ổ đĩa lâu dài (VPS).
Không dùng Netlify/Vercel. Cách dưới đây dùng Docker Compose: một lệnh là có website chạy HTTPS.

Trên máy chủ, dữ liệu thật nằm ở thư mục `storage/` (ngoài container). Cập nhật code không làm mất tin và ảnh.

## 0. Chuẩn bị
- Một VPS Ubuntu 22.04 hoặc 24.04, tối thiểu 1 CPU, 1–2 GB RAM, có địa chỉ IP công khai.
- Một tên miền. Trỏ bản ghi **A** của `tenmien.com` (và `www`) về IP của VPS. Đợi vài phút tới vài giờ để DNS cập nhật.
- Nếu dùng Cloudflare: tạm để chế độ "DNS only" (đám mây xám) cho tới khi website chạy được.

## Thử trên Windows 11 trước khi lên VPS (Docker Desktop)
Cách này giúp bạn kiểm tra bản Docker chạy đúng trước khi thuê VPS.

1. Cài **Docker Desktop** (docker.com, chọn WSL 2 nếu được hỏi), khởi động lại máy nếu được yêu cầu. Kiểm tra trong PowerShell: `docker --version` và `docker compose version`. Nếu Docker không chạy, hãy bật ảo hoá (Virtualization) trong BIOS.
2. Trong thư mục project:
   ```powershell
   copy .env.example .env
   notepad .env        # điền ADMIN_PASSWORD, ADMIN_SECRET (>= 16 ký tự), giữ DOMAIN=localhost
   mkdir storage\data, storage\uploads
   docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build web
   ```
   Lần đầu build mất vài phút. Xem log: `docker compose logs -f web`.
3. Mở `http://localhost:3000`, đăng nhập `/admin`, thử thêm một tin, tải ảnh, sửa, xoá.
4. Kiểm tra dữ liệu không mất khi dựng lại container:
   ```powershell
   docker compose restart web
   docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build web
   ```
   Tin và ảnh bạn vừa thêm vẫn còn nghĩa là phần lưu trữ hoạt động đúng.
5. Dừng: `docker compose down` (dữ liệu vẫn nằm trong thư mục `storage`).

Khác biệt so với VPS: trên máy bạn không có HTTPS và tên miền (Caddy không chạy), và không cần lệnh `chown`.
Nếu đăng nhập admin xong bị đưa về trang login, hãy dùng Chrome, Edge hoặc Firefox, và lưu `.env` ở dạng LF (VS Code: bấm "CRLF" ở góc dưới phải, chọn "LF") rồi chạy lại.
Đừng tải thư mục `storage` thử nghiệm lên VPS nếu bạn không muốn dữ liệu thử đi theo. Muốn mang tin thật lên, hãy `scp -r storage` lên VPS rồi chạy `sudo chown -R 1000:1000 storage`.

## 1. Cài Docker trên VPS
Từ PowerShell trên Windows 11:
```powershell
ssh root@IP_CUA_VPS
```
Trên VPS:
```bash
adduser phuoc                      # tạo tài khoản thường, đặt mật khẩu
usermod -aG sudo phuoc
ufw allow OpenSSH && ufw allow 80,443/tcp && ufw --force enable
curl -fsSL https://get.docker.com | sh
usermod -aG docker phuoc
exit
```
Đăng nhập lại bằng tài khoản thường: `ssh phuoc@IP_CUA_VPS`.

## 2. Đưa code lên VPS
Trên Windows 11 (PowerShell), nén project, bỏ qua thư mục không cần:
```powershell
cd C:\Projects
tar --exclude=node_modules --exclude=.next --exclude=.env --exclude=storage -czf site.tgz real-estate-site
scp site.tgz phuoc@IP_CUA_VPS:~
```
Trên VPS:
```bash
tar xzf site.tgz
cd real-estate-site
```
(Nếu bạn dùng GitHub riêng tư thì `git clone` cũng được.)

## 3. Cấu hình và chạy
```bash
cp .env.example .env
nano .env        # điền ADMIN_PASSWORD, ADMIN_SECRET (>= 16 ký tự), DOMAIN=tenmien.com
mkdir -p storage/data storage/uploads
sudo chown -R 1000:1000 storage
docker compose up -d --build
```
Lần build đầu mất vài phút. Xem tiến trình: `docker compose logs -f web` (thoát bằng Ctrl+C).

Lần chạy đầu, nếu `storage/data` còn trống thì website tự chép 12 tin mẫu vào đó. Xoá chúng trong `/admin` rồi thêm tin thật.

## 4. Kiểm tra
- `docker compose ps` thấy `web` và `caddy` đang chạy.
- Mở `https://tenmien.com`, rồi `https://tenmien.com/admin`, đăng nhập và thử tải một ảnh.

## 5. Cập nhật website sau này
Trên Windows, nén lại như bước 2 rồi gửi lên. Trên VPS:
```bash
cd ~ && tar xzf site.tgz            # ghi đè code, không đụng .env và storage
cd real-estate-site && docker compose up -d --build
```
Đổi mật khẩu admin: sửa `.env` rồi chạy `docker compose up -d`.

## 6. Sao lưu (rất nên làm)
Toàn bộ dữ liệu thật nằm trong `storage/`.
```bash
mkdir -p ~/backups
crontab -e
```
Thêm dòng (sao lưu lúc 3 giờ sáng, giữ 14 ngày):
```
0 3 * * * tar czf $HOME/backups/site-$(date +\%F).tgz -C $HOME/real-estate-site storage && find $HOME/backups -mtime +14 -delete
```
Tải bản sao lưu về Windows: `scp phuoc@IP_CUA_VPS:~/backups/site-NGAY.tgz .`

## Xử lý lỗi thường gặp
| Hiện tượng | Nguyên nhân và cách xử lý |
|---|---|
| Không có HTTPS, trình duyệt báo không an toàn | DNS chưa trỏ về VPS, hoặc cổng 80/443 bị chặn. Xem `docker compose logs caddy`. |
| Tải ảnh báo lỗi quyền ghi | Chạy lại `sudo chown -R 1000:1000 storage` rồi `docker compose restart web`. |
| 502 Bad Gateway | Website chưa chạy xong hoặc bị lỗi. Xem `docker compose logs web`. |
| Đăng nhập admin xong bị đưa về trang login | Bạn đang mở bằng `http://`. Dùng `https://`. |
| Tải video lỗi khi dùng Cloudflare | Gói miễn phí giới hạn 100 MB mỗi lần gửi; video tối đa của site là 80 MB. |
| Muốn xem tin mẫu bị chép lại | Xoá `storage/data/listings.json` rồi `docker compose restart web`. |
