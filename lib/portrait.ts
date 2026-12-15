import { existsSync } from "fs";
import path from "path";

/** Dùng ảnh thật nếu bạn đặt public/profile/portrait.(jpg|jpeg|png|webp); nếu không thì dùng ảnh mẫu. */
export function portraitSrc(): string {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    if (existsSync(path.join(process.cwd(), "public", "profile", `portrait.${ext}`))) return `/profile/portrait.${ext}`;
  }
  return "/profile/portrait.svg";
}
