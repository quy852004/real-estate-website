# DESIGN.md — Phuoc Le · Real estate Đà Nẵng

Hướng đi: sang trọng, hiện đại, tiết chế. Các khối **tối (navy)** và **sáng (mist/trắng)** xen kẽ; ít màu, không màu chói.

## Bố cục trang chủ (trên xuống)
1. **Hero (tối, ảnh nền)** — kiểu tg-rent: tiêu đề serif + chip tính năng + 6 ô quận Đà Nẵng (bên trái), khung "Tìm nhà" nền sáng bo tròn (bên phải).
2. **Bất động sản nổi bật (sáng)** — lưới thẻ 3 cột.
3. **Dải hình ảnh / slogan** — ảnh toàn chiều rộng, chuyển dần sang navy.
4. **Về chủ trang (tối)** rồi **Thông tin liên lạc (sáng, thẻ liên hệ)**.
5. **Giới thiệu chung (trắng)** — 4 điểm mạnh, rồi **Footer (tối)**.

Trang con (Thuê, Bán, Yêu thích) dùng: thanh tiêu đề tối (`PageHeader`) + nội dung sáng. Trang Giới thiệu = Về chủ trang + Liên lạc + Giới thiệu chung.

## Màu (token trong app/globals.css; đổi tông bằng class `dark-surface` / `light-surface`)
| Token | Sáng | Tối | Vai trò |
|---|---|---|---|
| bg | #F2F5F8 | #0B1A28 | nền trang / nền khối |
| surface | #FFFFFF | trắng 6% | thẻ |
| ink | #0E2233 | #EAF1F7 | chữ chính (14.8 / 13.6:1) |
| muted | #46586A | #B9C6D2 | chữ phụ (6.7 / 8.9:1) |
| primary | #17446A | #EAF2F8 | nút chính, link (chữ trên nút ≥ 10:1) |
| accent | #246A99 | #8CC6F0 | nhấn, chữ nghiêng tiêu đề (5.3 / 8.5:1) |
| border / border-strong | đen 11% / #7D8B9B | trắng 15% / 45% | đường kẻ / viền input (≥ 3:1) |
| navy / navy-deep | #0F2638 / #0B1A28 | | nền khối tối |
| gold | #D6B97C | | chỉ dùng cho chữ "MUA · THUÊ" ở dải slogan |

Không gradient sặc sỡ. Ảnh nền luôn có lớp phủ navy (`--hero-a/b/c`, `--band-top` trong globals.css).

## Chữ
- Tiêu đề: **Playfair Display** (serif, có chữ nghiêng cho cụm nhấn). Nội dung: **Inter**. Dự phòng CJK: Noto Serif/Sans SC/KR.
- Cỡ: hero 40/56, tiêu đề mục 32/44, tên thẻ 22, nội dung 16–18, nhãn nhỏ 11–12 viết hoa, giãn chữ 0.18–0.2em.

## Hình khối (dùng đồng nhất mọi nơi)
- Nút: **bo tròn hoàn toàn** (pill). Nút chính: nền `primary`, chữ `on-primary`. Nút phụ: viền `border-strong`, hover nền nhạt.
- Ô nhập/chọn: bo 14px, nền `field`, viền `border-strong`. Nút chọn nhanh (phòng ngủ, thuê/bán): pill, chọn = viền + nền `accent` nhạt.
- Thẻ: bo 16–22px, viền 1px, bóng nhẹ; hover nhích lên 2px.
- Thẻ tin: ảnh 16:10, nhãn trắng trên-trái, nút tim tròn tối trên-phải, trạng thái viết hoa dưới-trái (trên lớp phủ tối), rồi vị trí → tên serif → thông số → giá + nút mũi tên tròn.
- Icon: Lucide, nét 1.5–1.75px.

## Ảnh
- `public/background/bg.(jpg|png|webp)` = ảnh nền hero; `public/background/band.(...)` = ảnh dải slogan; `public/profile/portrait.(...)` = ảnh chủ trang. Không có file thì dùng hình mẫu `.svg`.
