export type DealType = "rent" | "sale";
export type PropertyType = "apartment" | "townhouse" | "villa" | "land" | "office";
export type Furnishing = "none" | "basic" | "full";
export type Amenity = "pool" | "gym" | "parking" | "security" | "elevator" | "balcony" | "garden" | "aircon";

export interface Contact { name: string; phone: string; email: string }

export interface Listing {
  id: string;
  dealType: DealType;
  propertyType: PropertyType;
  title: string;          // giữ nguyên ngôn ngữ lúc nhập
  description: string;    // giữ nguyên ngôn ngữ lúc nhập
  price: number;          // VND; tin thuê là giá mỗi tháng
  area: number;           // m²
  bedrooms: number;
  bathrooms: number;
  furnishing: Furnishing;
  address: string;
  district: string;
  city: string;
  amenities: Amenity[];
  images: string[];
  video: string;          // URL YouTube hoặc /uploads/... ; "" nếu không có
  contact: Contact;
  featured: boolean;
  sample?: boolean;       // tin mẫu, xoá cờ này khi thay bằng tin thật
  createdAt: string;
}
