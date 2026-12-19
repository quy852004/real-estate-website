// Đóng gói website cho hosting dùng chung có Node.js (cPanel/DirectAdmin + CloudLinux Node.js Selector).
// Chạy trên máy bạn:  npm run build:host   → tạo thư mục "deploy/" để tải lên hosting.
import { spawnSync } from "node:child_process";
import { cpSync, rmSync, mkdirSync, existsSync, writeFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const deploy = path.join(root, "deploy");
// --update: bản cập nhật, KHÔNG kèm data/ (để không ghi đè tin thật đang chạy trên hosting)
const update = process.argv.includes("--update");

console.log("1/3 Build (chế độ standalone)…");
const r = spawnSync("npx", ["next", "build"], { stdio: "inherit", shell: true, env: { ...process.env, STANDALONE: "1" } });
if (r.status !== 0) { console.error("Build thất bại."); process.exit(r.status ?? 1); }

console.log("2/3 Gom file vào deploy/ …");
rmSync(deploy, { recursive: true, force: true });
cpSync(path.join(root, ".next", "standalone"), deploy, { recursive: true });
mkdirSync(path.join(deploy, ".next"), { recursive: true });
cpSync(path.join(root, ".next", "static"), path.join(deploy, ".next", "static"), { recursive: true });
// public/ (không chép ảnh tải lên thử nghiệm trên máy bạn)
cpSync(path.join(root, "public"), path.join(deploy, "public"), {
  recursive: true,
  filter: (src) => !/[\\/]public[\\/]uploads[\\/].+/.test(src),
});
if (!update) mkdirSync(path.join(deploy, "public", "uploads"), { recursive: true });
else rmSync(path.join(deploy, "public", "uploads"), { recursive: true, force: true });
// Dữ liệu ban đầu: tin mẫu (chỉ dùng cho lần cài đầu tiên). Bản cập nhật (--update) không kèm data/.
if (update) rmSync(path.join(deploy, "data"), { recursive: true, force: true });
else {
  mkdirSync(path.join(deploy, "data"), { recursive: true });
  if (existsSync(path.join(root, "data", "listings.json"))) cpSync(path.join(root, "data", "listings.json"), path.join(deploy, "data", "listings.json"));
}

// start.js: nạp file .env (nếu có) rồi chạy server của Next
writeFileSync(path.join(deploy, "start.js"), `const fs = require("fs");
const path = require("path");
try {
  const text = fs.readFileSync(path.join(__dirname, ".env"), "utf8");
  for (const line of text.split(/\\r?\\n/)) {
    const m = line.match(/^\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*=\\s*(.*?)\\s*$/);
    if (m && !line.trim().startsWith("#") && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\\1$/, "$2");
  }
} catch {}
process.env.NODE_ENV = "production";
process.env.HOSTNAME = "0.0.0.0";
process.chdir(__dirname);
require("./server.js");
`);

let files = 0, bytes = 0;
(function walk(d) { for (const n of readdirSync(d)) { const p = path.join(d, n); const s = statSync(p); if (s.isDirectory()) walk(p); else { files++; bytes += s.size; } } })(deploy);
console.log(`3/3 Xong. deploy/: ${files} file, ${(bytes / 1048576).toFixed(1)} MB.`);
console.log(update ? "Bản CẬP NHẬT (không có data/ và public/uploads/): tải đè lên hosting, giữ nguyên .env." : "Bản CÀI ĐẶT LẦN ĐẦU: tải toàn bộ lên hosting (xem DEPLOY-HOSTING.md). Startup file: start.js");
