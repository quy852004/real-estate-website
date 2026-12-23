export type DealType = "rent" | "sale";
export type PropertyType = "apartment" | "townhouse" | "villa" | "land" | "office";
export type Furnishing = "none" | "basic" | "full";
export type Amenity = "pool" | "gym" | "parking" | "security" | "elevator" | "balcony" | "garden" | "aircon" | "seaView" | "riverView" | "cityView" | "washingMachine" | "dryer" | "dishwasher";

export interface Contact { name: string; phone: string; email: string }

export type TranslatedLocale = "en" | "ru" | "zh" | "ko";
export interface ListingText {
  title: string;
  description: string;
  address: string;
}

export interface Listing {
  id: string;
  dealType: DealType;
  propertyType: PropertyType;
  title: string;          // ngôn ngữ gốc lúc nhập
  description: string;    // ngôn ngữ gốc lúc nhập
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
  translations?: Partial<Record<TranslatedLocale, ListingText>>;
}
