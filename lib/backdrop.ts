import { existsSync } from "fs";
import path from "path";

function pick(name: string, fallback: string): string {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    if (existsSync(path.join(process.cwd(), "public", "background", `${name}.${ext}`))) return `/background/${name}.${ext}`;
  }
  return fallback;
}
/** Ảnh nền phần đầu trang chủ: public/background/bg.(jpg|jpeg|png|webp), nếu không có thì dùng hình mẫu. */
export const heroSrc = () => pick("bg", "/background/bg.svg");
/** Ảnh dải slogan giữa trang chủ: public/background/band.(jpg|jpeg|png|webp). */
export const bandSrc = () => pick("band", "/background/band.svg");
