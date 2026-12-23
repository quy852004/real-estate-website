import { existsSync } from "fs";
import path from "path";

/** Logo ở đầu trang: đặt public/brand/logo.(svg|png|webp|jpg) để thay logo mặc định. */
export function logoSrc(): string {
  for (const ext of ["svg", "png", "webp", "jpg"]) {
    if (existsSync(path.join(process.cwd(), "public", "brand", `logo.${ext}`))) return `/brand/logo.${ext}`;
  }
  return "/brand/logo-mark.svg";
}
