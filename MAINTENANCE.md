# Bảo trì website trên VPS

Mọi lệnh chạy trong SSH. Đường dẫn project: `/var/www/real-estate`. Công cụ chính: `scripts/maintain.sh`.
Chạy bằng: `bash /var/www/real-estate/scripts/maintain.sh <lệnh>` (nếu file bị lỗi xuống dòng Windows: `sed -i 's/\r$//' scripts/maintain.sh`).

## 1. Lịch bảo trì gợi ý
| Khi nào | Việc | Lệnh |
|---|---|---|
| Mỗi tuần (2 phút) | Xem tình trạng | `maintain.sh report` |
| Mỗi tuần | Cập nhật bảo mật hệ điều hành | `sudo apt update && sudo apt upgrade -y` (rồi khởi động lại nếu có `/var/run/reboot-required`) |
| Mỗi tháng | Dọn ảnh mồ côi (xem danh sách rồi mới xoá) | `maintain.sh orphans` → `maintain.sh orphans-delete` |
| Mỗi tháng | Dọn Docker và hệ thống | `maintain.sh docker-clean`, `maintain.sh system` |
| Mỗi ngày (tự động) | Sao lưu | `maintain.sh backup` (cron, xem mục 4) |
| Mỗi quý | Cập nhật thư viện của website, thử khôi phục sao lưu | xem mục 5 và 4 |
| Trước thay đổi lớn | Chụp snapshot trên DigitalOcean | trang droplet → Backups & Snapshots |

## 2. Kiểm tra sức khoẻ
```bash
cd /var/www/real-estate
bash scripts/maintain.sh report
docker compose ps                          # web và caddy phải Up
docker compose logs --tail 30 web
docker compose logs --tail 30 caddy
```
Kiểm tra hạn chứng chỉ HTTPS (Caddy tự gia hạn, đây chỉ để chắc chắn):
```bash
echo | openssl s_client -connect danangdom.com:443 -servername danangdom.com 2>/dev/null | openssl x509 -noout -dates
```

## 3. Dọn dẹp
### 3.1 Ảnh mồ côi
Ảnh mồ côi là file trong `storage/uploads` không tin nào dùng (do bỏ ảnh khỏi tin khi sửa, hoặc tải rồi không lưu).
```bash
bash scripts/maintain.sh orphans            # chỉ liệt kê, không xoá
bash scripts/maintain.sh orphans-delete     # xoá, CHỈ những ảnh cũ hơn 1 ngày
```
Script chỉ xoá ảnh cũ hơn 1 ngày để không xoá nhầm ảnh bạn vừa tải lên nhưng chưa bấm "Lưu tin". Xoá là vĩnh viễn: hãy sao lưu trước và đọc danh sách.
Nếu `storage/data/listings.json` không tồn tại thì script dừng lại, không xoá gì.

### 3.2 Docker
```bash
bash scripts/maintain.sh docker-clean       # image cũ + bộ nhớ đệm build cũ hơn 7 ngày
docker system df                            # xem Docker đang chiếm bao nhiêu
```
Đừng chạy `docker system prune -a --volumes` và đừng xoá volume `caddy_data` (chứa chứng chỉ HTTPS). Dữ liệu của bạn nằm trong `storage/`, ngoài Docker, nhưng vẫn nên tránh các lệnh xoá hàng loạt.

### 3.3 Nhật ký (log)
Container đã được giới hạn nhật ký 10 MB × 3 file trong `docker-compose.yml`. Áp dụng một lần: `docker compose up -d`.
Nhật ký hệ thống: `bash scripts/maintain.sh system` (xoá nhật ký cũ hơn 14 ngày, dọn gói apt).

### 3.4 Ổ đĩa sắp đầy
```bash
df -h /
sudo du -xh / --max-depth=2 2>/dev/null | sort -rh | head -15     # thư mục nào chiếm nhiều nhất
```
Thường do: ảnh tải lên quá lớn (nén ảnh trước khi tải, dưới ~500 KB), ảnh mồ côi, bộ nhớ đệm Docker, nhật ký, các file `site.tgz` cũ ở thư mục home (`rm ~/site.tgz`).

## 4. Sao lưu và khôi phục
Dữ liệu thật: `storage/data` (tin) và `storage/uploads` (ảnh). Cùng với `.env` (mật khẩu).
```bash
bash scripts/maintain.sh backup             # tạo ~/backups/site-NGÀY.tgz, giữ 14 ngày
```
Tự động mỗi ngày lúc 3 giờ sáng (`crontab -e`, thêm dòng):
```
0 3 * * * bash /var/www/real-estate/scripts/maintain.sh backup >> $HOME/backup.log 2>&1
```
Chạy dọn Docker mỗi Chủ nhật 4 giờ sáng:
```
0 4 * * 0 bash /var/www/real-estate/scripts/maintain.sh docker-clean >> $HOME/docker-clean.log 2>&1
```
**Tải bản sao lưu về máy bạn** (sao lưu nằm cùng VPS thì mất cả hai nếu VPS hỏng), từ PowerShell:
```powershell
scp phuoc@68.183.181.167:~/backups/site-2026-12-23.tgz D:\Backups\
```
(Thay tên user, IP và ngày cho đúng.) File sao lưu có chứa `.env` nên giữ kín.
**Khôi phục:**
```bash
cd /var/www/real-estate
docker compose stop web
tar xzf ~/backups/site-NGÀY.tgz            # ghi đè storage/ (và .env)
sudo chown -R 1000:1000 storage
docker compose up -d
```
Mỗi quý nên thử khôi phục thật ở một thư mục tạm để chắc bản sao lưu dùng được. Có thể bật thêm sao lưu cả VPS của DigitalOcean (tab Backups).

## 5. Cập nhật website và thư viện
Trên máy Windows, trong thư mục project:
```powershell
npm outdated
npm audit
npm install next@15       # cập nhật Next.js trong dòng 15 (bản vá bảo mật)
npm run build             # kiểm tra build vẫn qua
```
Sau đó đưa lên VPS (nén, `scp`, giải nén, `docker compose up -d --build`) theo `DEPLOY.md`. Sau mỗi lần cập nhật, mở thử trang chủ, `/admin` và tải một ảnh.

## 6. Giám sát
- **UptimeRobot** (miễn phí): theo dõi `https://danangdom.com` mỗi 5 phút, báo email khi trang sập.
- **DigitalOcean Monitoring**: vào droplet → Insights/Alerts, đặt cảnh báo khi CPU, bộ nhớ hoặc ổ đĩa trên khoảng 80% (kiểm tra giao diện hiện tại).
- Đặt cảnh báo hoá đơn trong *Billing*.

## 7. Bảo mật SSH (làm từng bước, đừng bỏ bước nào)
Mục tiêu: không đăng nhập bằng mật khẩu và không đăng nhập thẳng bằng root, chỉ dùng khoá SSH cá nhân (có mật khẩu bảo vệ khoá).
Quan trọng: **luôn giữ một phiên SSH cũ đang mở** cho tới khi bạn thử xong phiên mới. Nếu lỡ khoá mình, dùng *Droplet Console* trên trang DigitalOcean (mục Access) để vào lại.

**B1. Tạo tài khoản quản trị (nếu chưa có)** — trên VPS với root:
```bash
adduser phuoc                    # đặt một mật khẩu mạnh (dùng khi sudo)
usermod -aG sudo,docker phuoc
id phuoc                         # lý tưởng: uid=1000
chown -R phuoc:phuoc /var/www/real-estate
chown -R 1000:1000 /var/www/real-estate/storage
```
**B2. Tạo khoá SSH trên Windows** (PowerShell):
```powershell
ssh-keygen -t ed25519 -C "may-windows"
```
Khi hỏi *passphrase*, đặt một cụm mật khẩu mạnh (đây là "pass" bảo vệ khoá: ai lấy được file khoá cũng không dùng được nếu không có nó). Lưu cụm mật khẩu vào trình quản lý mật khẩu. Khoá riêng nằm ở `C:\Users\<tên>\.ssh\id_ed25519`, **tuyệt đối không gửi cho ai**; khoá công khai là file `.pub`.
**B3. Đưa khoá công khai lên VPS:**
```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh root@68.183.181.167 "mkdir -p /home/phuoc/.ssh && cat >> /home/phuoc/.ssh/authorized_keys && chown -R phuoc:phuoc /home/phuoc/.ssh && chmod 700 /home/phuoc/.ssh && chmod 600 /home/phuoc/.ssh/authorized_keys"
```
**B4. Thử đăng nhập bằng khoá** (mở cửa sổ PowerShell MỚI, giữ phiên cũ):
```powershell
ssh phuoc@68.183.181.167
sudo whoami                      # phải in ra: root
```
Chỉ khi bước này thành công mới sang B5.
**B5. Tắt đăng nhập bằng mật khẩu và bằng root** — trên VPS:
```bash
sudo tee /etc/ssh/sshd_config.d/00-hardening.conf <<'CONF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
PubkeyAuthentication yes
MaxAuthTries 3
CONF
sudo sshd -t                     # không in gì là cấu hình hợp lệ
sudo systemctl reload ssh
sudo sshd -T | grep -E "passwordauthentication|permitrootlogin"
```
Tên file bắt đầu bằng `00-` để nó được ưu tiên hơn `50-cloud-init.conf` (sshd lấy giá trị gặp đầu tiên). Hai dòng cuối phải là `passwordauthentication no` và `permitrootlogin no`.
**B6. Thử lại** từ một cửa sổ mới: `ssh phuoc@68.183.181.167` vẫn vào được; thử `ssh root@68.183.181.167` phải bị từ chối. Từ nay dùng tài khoản `phuoc` và `sudo`.
**B7. Chặn dò mật khẩu và giới hạn kết nối:**
```bash
sudo apt install -y fail2ban
sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd
sudo ufw limit OpenSSH
sudo ufw status
```
**B8. Việc phụ:** bật xác thực hai bước (2FA) cho DigitalOcean, Cloudflare và PA Vietnam; sao lưu file khoá riêng ở nơi an toàn; bật cập nhật bảo mật tự động (`systemctl status unattended-upgrades`, nếu chưa chạy: `sudo apt install -y unattended-upgrades`).
Lưu ý: Docker mở cổng 80/443 trực tiếp, bỏ qua UFW; vì vậy trong `docker-compose.yml` chỉ để Caddy mở cổng, không thêm `ports` cho dịch vụ `web`.

## 8. Xử lý sự cố nhanh
| Hiện tượng | Cách xử lý |
|---|---|
| Web không lên | `docker compose ps`, `docker compose logs --tail 50 web caddy`, rồi `docker compose up -d` |
| Sau khi khởi động lại VPS web không chạy | `sudo systemctl status docker`, rồi `docker compose up -d` |
| Hết RAM / bị tắt giữa chừng khi build | `free -h`, thêm swap (xem `DEPLOY.md`), build vào lúc ít người dùng |
| Tải ảnh lỗi quyền ghi | `sudo chown -R 1000:1000 storage && docker compose restart web` |
| Quên mật khẩu admin | sửa `ADMIN_PASSWORD` trong `.env`, rồi `docker compose up -d --force-recreate web` |
| Mất kết nối SSH vì cấu hình sai | Droplet Console trên DigitalOcean, sửa `/etc/ssh/sshd_config.d/00-hardening.conf` |
