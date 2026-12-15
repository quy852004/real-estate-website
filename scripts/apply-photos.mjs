// Gắn ảnh bạn tải về vào các tin mẫu.
// Cách dùng:  node scripts/apply-photos.mjs
// Đặt ảnh vào public/samples/photos/ với tên  l01-1.jpg, l01-2.jpg, l01-3.jpg, l02-1.jpg ...
// (l01 = id của tin trong data/listings.json, số sau dấu gạch = thứ tự ảnh, ảnh 1 là ảnh bìa).
// Tin nào không có ảnh trong thư mục sẽ giữ nguyên ảnh cũ.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const dir = path.join(root, "public", "samples", "photos");
const file = path.join(root, "data", "listings.json");
if (!existsSync(dir)) { console.error("Chưa có thư mục public/samples/photos"); process.exit(1); }

const files = readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const listings = JSON.parse(readFileSync(file, "utf8"));
let changed = 0;

for (const l of listings) {
  const mine = files
    .filter((f) => new RegExp(`^${l.id}-\\d+\\.`, "i").test(f))
    .sort((a, b) => parseInt(a.split("-")[1]) - parseInt(b.split("-")[1]));
  if (!mine.length) { console.log(`- ${l.id}: không có ảnh, giữ nguyên`); continue; }
  l.images = mine.map((f) => `/samples/photos/${f}`);
  changed++;
  console.log(`✓ ${l.id}: ${mine.length} ảnh (${l.title})`);
}
const unmatched = files.filter((f) => !listings.some((l) => new RegExp(`^${l.id}-\\d+\\.`, "i").test(f)));
if (unmatched.length) console.log("Bỏ qua (tên không khớp mẫu l01-1.jpg):", unmatched.join(", "));
writeFileSync(file, JSON.stringify(listings, null, 2));
console.log(`Xong. Đã cập nhật ${changed}/${listings.length} tin.`);
