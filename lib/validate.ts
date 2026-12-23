import type { Listing, Amenity } from "./types";
import { DISTRICTS } from "./districts";

const DEAL = ["rent", "sale"], TYPES = ["apartment", "townhouse", "villa", "land", "office"],
  FURN = ["none", "basic", "full"], AMEN = ["pool", "gym", "parking", "security", "elevator", "balcony", "garden", "aircon", "seaView", "riverView", "cityView", "washingMachine", "dryer", "dishwasher"];

type R = { listing: Listing; error?: undefined } | { listing?: undefined; error: string };
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};
const localFile = (s: string) => /^\/(uploads|samples|samples\/photos)\/[\w.\-]+$/.test(s);

export function parseListing(raw: any, id: string, prev?: Listing): R {
  if (!raw || typeof raw !== "object") return { error: "Dữ liệu không hợp lệ." };
  const title = str(raw.title, 160), description = str(raw.description, 5000);
  if (!title) return { error: "Thiếu tên tin." };
  if (!DEAL.includes(raw.dealType)) return { error: "Loại giao dịch không hợp lệ." };
  if (!TYPES.includes(raw.propertyType)) return { error: "Loại nhà không hợp lệ." };
  if (!FURN.includes(raw.furnishing)) return { error: "Mức nội thất không hợp lệ." };
  const price = num(raw.price, 1, 1e13), area = num(raw.area, 1, 1e6);
  if (price === null) return { error: "Giá không hợp lệ." };
  if (area === null) return { error: "Diện tích không hợp lệ." };
  const bedrooms = num(raw.bedrooms, 0, 50), bathrooms = num(raw.bathrooms, 0, 50);
  if (bedrooms === null || bathrooms === null) return { error: "Số phòng không hợp lệ." };
  const address = str(raw.address, 200), district = str(raw.district, 100);
  if (!district) return { error: "Hãy chọn quận." };
  const known = DISTRICTS.some((x) => x.name === district);
  const keepsOld = !!prev && prev.district === district;
  if (!known && !keepsOld) return { error: "Quận không hợp lệ. Hãy chọn một quận trong danh sách." };
  const city = keepsOld && !known ? prev!.city : "Đà Nẵng";
  const images: string[] = Array.isArray(raw.images) ? raw.images.filter((x: unknown): x is string => typeof x === "string") : [];
  if (!images.length) return { error: "Cần ít nhất một ảnh tải lên." };
  if (images.length > 30 || !images.every(localFile)) return { error: "Ảnh phải là file đã tải lên." };
  const video = str(raw.video, 300);
  if (video && !/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(video) && !localFile(video)) return { error: "Video phải là link YouTube hoặc file đã tải lên." };
  const c = raw.contact ?? {};
  const contact = { name: str(c.name, 100), phone: str(c.phone, 30), email: str(c.email, 120) };
  if (!contact.name || !/^[\d\s+().\-]{6,30}$/.test(contact.phone)) return { error: "Tên hoặc số điện thoại liên hệ không hợp lệ." };
  if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) return { error: "Email không hợp lệ." };
  return {
    listing: {
      id, dealType: raw.dealType, propertyType: raw.propertyType, title, description, price, area, bedrooms, bathrooms,
      furnishing: raw.furnishing, address, district, city,
      amenities: (Array.isArray(raw.amenities) ? raw.amenities : []).filter((a: string) => AMEN.includes(a)) as Amenity[],
      images, video, contact, featured: !!raw.featured, createdAt: prev?.createdAt ?? new Date().toISOString().slice(0, 10),
      ...(prev?.translations ? { translations: prev.translations } : {}),
    },
  };
}
