"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Pencil, ArrowLeft, ArrowRight, X, LogOut, Upload } from "lucide-react";
import vi from "@/messages/vi.json";
import type { Listing, Amenity } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { SITE } from "@/lib/site";
import { DISTRICTS } from "@/lib/districts";

type Draft = {
  id?: string; title: string; description: string; dealType: string; propertyType: string; price: string; area: string;
  bedrooms: string; bathrooms: string; furnishing: string; address: string; district: string; city: string;
  amenities: Amenity[]; images: string[]; video: string; cName: string; cPhone: string; cEmail: string; featured: boolean;
};
const empty = (): Draft => ({ title: "", description: "", dealType: "rent", propertyType: "apartment", price: "", area: "", bedrooms: "0", bathrooms: "0",
  furnishing: "none", address: "", district: "", city: "Đà Nẵng", amenities: [], images: [], video: "", cName: SITE.name, cPhone: SITE.phone, cEmail: SITE.email, featured: false });
const toDraft = (l: Listing): Draft => ({ id: l.id, title: l.title, description: l.description, dealType: l.dealType, propertyType: l.propertyType,
  price: String(l.price), area: String(l.area), bedrooms: String(l.bedrooms), bathrooms: String(l.bathrooms), furnishing: l.furnishing,
  address: l.address, district: l.district, city: l.city, amenities: l.amenities, images: l.images, video: l.video,
  cName: l.contact.name, cPhone: l.contact.phone, cEmail: l.contact.email, featured: l.featured });

const input = "h-11 w-full rounded-sm border border-border-strong field px-3 text-ink";
const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition disabled:opacity-50";
const primary = `${btn} bg-primary text-on-primary hover:bg-primary-hover`;
const ghost = `${btn} border border-border-strong hover:bg-white/70`;

const Field = ({ label, id, children }: { label: string; id: string; children: React.ReactNode }) => (
  <div><label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>{children}</div>
);

export default function AdminApp({ initial }: { initial: Listing[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [d, setD] = useState<Draft | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const imgRef = useRef<HTMLInputElement>(null);
  const vidRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => (p ? { ...p, [k]: v } : p));

  async function call(url: string, init: RequestInit) {
    const r = await fetch(url, init);
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { router.push("/admin/login"); throw new Error("Phiên đăng nhập đã hết hạn."); }
    if (!r.ok) throw new Error(j.error ?? "Có lỗi xảy ra.");
    return j;
  }
  async function upload(files: FileList | null, kind: "image" | "video") {
    if (!files?.length) return;
    setBusy(true); setMsg(null);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const { urls } = await call("/api/admin/upload", { method: "POST", body: fd });
      if (kind === "image") setD((p) => (p ? { ...p, images: [...p.images, ...urls] } : p));
      else set("video", urls[0]);
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!d) return;
    setBusy(true); setMsg(null);
    const body = { id: d.id, title: d.title, description: d.description, dealType: d.dealType, propertyType: d.propertyType, price: Number(d.price),
      area: Number(d.area), bedrooms: Number(d.bedrooms), bathrooms: Number(d.bathrooms), furnishing: d.furnishing, address: d.address,
      district: d.district, city: d.city, amenities: d.amenities, images: d.images, video: d.video, featured: d.featured,
      contact: { name: d.cName, phone: d.cPhone, email: d.cEmail } };
    try {
      const j = await call("/api/admin/listings", { method: d.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setItems(j.items); setD(null);
      const base = d.id ? "Đã lưu thay đổi" : "Đã thêm tin mới";
      const suffix = j.translationStatus === "translated" ? " và tự động dịch sang 4 ngôn ngữ."
        : j.translationStatus === "skipped_no_key" ? " (chưa cấu hình GEMINI_API_KEY nên chưa tự động dịch)."
        : j.translationStatus === "error" ? " (tự động dịch gặp lỗi, tạm giữ bản gốc)."
        : ".";
      setMsg({ ok: j.translationStatus !== "error", text: `${base}${suffix}` });
      window.scrollTo({ top: 0 });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  }
  async function remove(id: string) {
    setBusy(true); setMsg(null);
    try {
      const j = await call(`/api/admin/listings?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      setItems(j.items); setMsg({ ok: true, text: "Đã xoá tin." });
    } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setConfirmId(null); setBusy(false);
  }
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login"); router.refresh();
  }
  const move = (i: number, dir: -1 | 1) => setD((p) => {
    if (!p) return p; const a = [...p.images]; const j = i + dir; if (j < 0 || j >= a.length) return p;
    [a[i], a[j]] = [a[j], a[i]]; return { ...p, images: a };
  });

  const banner = msg && <p role="status" className={`mb-6 rounded-sm border px-4 py-3 text-sm ${msg.ok ? "border-success text-success" : "border-danger text-danger"}`}>{msg.text}</p>;

  if (d) return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{d.id ? "Sửa tin" : "Thêm tin mới"}</h1>
        <button type="button" className={ghost} onClick={() => { setD(null); setMsg(null); }}>Huỷ</button>
      </div>
      {banner}
      <div className="grid gap-4 rounded-md border border-border glass p-5 md:grid-cols-2">
        <div className="md:col-span-2"><Field label="Tên tin" id="title"><input id="title" required className={input} value={d.title} onChange={(e) => set("title", e.target.value)} /></Field></div>
        <div className="md:col-span-2"><Field label="Mô tả" id="desc"><textarea id="desc" rows={5} className={`${input} h-auto py-2`} value={d.description} onChange={(e) => set("description", e.target.value)} /></Field></div>
        <Field label="Loại giao dịch" id="deal"><select id="deal" className={input} value={d.dealType} onChange={(e) => set("dealType", e.target.value)}><option value="rent">Cho thuê</option><option value="sale">Bán</option></select></Field>
        <Field label="Loại nhà" id="ptype"><select id="ptype" className={input} value={d.propertyType} onChange={(e) => set("propertyType", e.target.value)}>
          {Object.entries(vi.propertyType).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label={d.dealType === "rent" ? "Giá thuê mỗi tháng (VND)" : "Giá bán (VND)"} id="price">
          <input id="price" required type="number" min={1} inputMode="numeric" className={input} value={d.price} onChange={(e) => set("price", e.target.value)} />
          {Number(d.price) > 0 && <p className="mt-1 text-xs text-muted">= {formatPrice(Number(d.price), "vi", vi)}</p>}</Field>
        <Field label="Diện tích (m²)" id="area"><input id="area" required type="number" min={1} step="any" className={input} value={d.area} onChange={(e) => set("area", e.target.value)} /></Field>
        <Field label="Phòng ngủ" id="bed"><input id="bed" type="number" min={0} className={input} value={d.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} /></Field>
        <Field label="Phòng tắm" id="bath"><input id="bath" type="number" min={0} className={input} value={d.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} /></Field>
        <Field label="Nội thất" id="furn"><select id="furn" className={input} value={d.furnishing} onChange={(e) => set("furnishing", e.target.value)}>
          {Object.entries(vi.furnishing).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Địa chỉ" id="addr"><input id="addr" className={input} value={d.address} onChange={(e) => set("address", e.target.value)} /></Field>
        <Field label="Quận" id="dist">
          <select id="dist" required className={input} value={d.district} onChange={(e) => set("district", e.target.value)}>
            <option value="">— Chọn quận —</option>
            {DISTRICTS.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}
            {d.district && !DISTRICTS.some((x) => x.name === d.district) && <option value={d.district}>{d.district} (cũ)</option>}
          </select></Field>
        <Field label="Thành phố" id="city"><input id="city" readOnly className={`${input} opacity-70`} value={d.city} /></Field>
        <fieldset className="md:col-span-2"><legend className="mb-1.5 text-sm font-medium">Tiện ích</legend>
          <div className="flex flex-wrap gap-2">{(Object.keys(vi.amenity) as Amenity[]).map((a) => (
            <label key={a} className={`flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm ${d.amenities.includes(a) ? "border-primary bg-lavender text-lavender-ink" : "border-border-strong"}`}>
              <input type="checkbox" className="accent-primary" checked={d.amenities.includes(a)}
                onChange={() => set("amenities", d.amenities.includes(a) ? d.amenities.filter((x) => x !== a) : [...d.amenities, a])} />{vi.amenity[a]}</label>))}</div></fieldset>
      </div>

      <section className="space-y-3 rounded-md border border-border glass p-5">
        <h2 className="text-lg font-semibold">Ảnh <span className="text-sm font-normal text-muted">(ảnh đầu tiên là ảnh bìa; JPG, PNG, WebP, tối đa 8 MB)</span></h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {d.images.map((src, i) => (
            <div key={src} className="space-y-1.5">
              <img src={src} alt="" className="aspect-[4/3] w-full rounded-sm border border-border object-cover" />
              <div className="flex gap-1">
                <button type="button" aria-label="Chuyển trái" disabled={i === 0} onClick={() => move(i, -1)} className="grid h-9 flex-1 place-items-center rounded-sm border border-border-strong disabled:opacity-40"><ArrowLeft size={14} /></button>
                <button type="button" aria-label="Chuyển phải" disabled={i === d.images.length - 1} onClick={() => move(i, 1)} className="grid h-9 flex-1 place-items-center rounded-sm border border-border-strong disabled:opacity-40"><ArrowRight size={14} /></button>
                <button type="button" aria-label="Xoá ảnh" onClick={() => set("images", d.images.filter((_, n) => n !== i))} className="grid h-9 flex-1 place-items-center rounded-sm border border-border-strong text-danger"><X size={14} /></button>
              </div>
            </div>))}
        </div>
        <input ref={imgRef} type="file" multiple accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { upload(e.target.files, "image"); e.target.value = ""; }} />
        <button type="button" disabled={busy} className={ghost} onClick={() => imgRef.current?.click()}><Upload size={16} />Tải ảnh lên</button>
      </section>

      <section className="space-y-3 rounded-md border border-border glass p-5">
        <h2 className="text-lg font-semibold">Video <span className="text-sm font-normal text-muted">(tuỳ chọn)</span></h2>
        <Field label="Link YouTube hoặc file đã tải lên" id="video"><input id="video" className={input} placeholder="https://www.youtube.com/watch?v=…" value={d.video} onChange={(e) => set("video", e.target.value)} /></Field>
        <input ref={vidRef} type="file" accept="video/mp4,video/webm" hidden onChange={(e) => { upload(e.target.files, "video"); e.target.value = ""; }} />
        <button type="button" disabled={busy} className={ghost} onClick={() => vidRef.current?.click()}><Upload size={16} />Tải video lên (MP4/WebM, tối đa 80 MB)</button>
      </section>

      <section className="grid gap-4 rounded-md border border-border glass p-5 md:grid-cols-3">
        <h2 className="text-lg font-semibold md:col-span-3">Người liên hệ của tin</h2>
        <Field label="Tên" id="cn"><input id="cn" required className={input} value={d.cName} onChange={(e) => set("cName", e.target.value)} /></Field>
        <Field label="Điện thoại" id="cp"><input id="cp" required type="tel" className={input} value={d.cPhone} onChange={(e) => set("cPhone", e.target.value)} /></Field>
        <Field label="Email" id="ce"><input id="ce" type="email" className={input} value={d.cEmail} onChange={(e) => set("cEmail", e.target.value)} /></Field>
      </section>

      <label className="flex items-center gap-3 text-sm font-medium"><input type="checkbox" className="h-5 w-5 accent-primary" checked={d.featured} onChange={(e) => set("featured", e.target.checked)} />Tin nổi bật (hiện ở trang chủ)</label>
      <div className="flex gap-3">
        <button className={primary} disabled={busy}>{busy ? "Đang lưu…" : "Lưu tin"}</button>
        <button type="button" className={ghost} onClick={() => { setD(null); setMsg(null); }}>Huỷ</button>
      </div>
    </form>
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Quản lý tin <span className="text-base font-normal text-muted">({items.length})</span></h1>
        <div className="flex gap-3">
          <button className={primary} onClick={() => { setD(empty()); setMsg(null); }}><Plus size={16} />Thêm tin</button>
          <button className={ghost} onClick={logout}><LogOut size={16} />Đăng xuất</button>
        </div>
      </div>
      {banner}
      {items.length === 0 ? <p className="rounded-md border border-border glass p-10 text-center text-muted">Chưa có tin nào.</p> : (
        <ul className="divide-y divide-border rounded-md border border-border glass">
          {items.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-4 p-4">
              <img src={l.images[0]} alt="" className="h-16 w-24 rounded-sm border border-border object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{l.title}</p>
                <p className="text-sm text-muted">{vi.dealType[l.dealType]} · {vi.propertyType[l.propertyType]} · {l.district}, {l.city} · {formatPrice(l.price, "vi", vi)}
                  {l.featured && " · Nổi bật"}{l.sample && " · Tin mẫu"}</p>
              </div>
              {confirmId === l.id ? (
                <div className="flex items-center gap-2" role="alertdialog" aria-label="Xác nhận xoá">
                  <span className="text-sm text-danger">Xoá tin này?</span>
                  <button disabled={busy} onClick={() => remove(l.id)} className={`${btn} bg-danger text-on-primary`}>Xoá</button>
                  <button className={ghost} onClick={() => setConfirmId(null)}>Giữ lại</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button className={ghost} onClick={() => { setD(toDraft(l)); setMsg(null); }}><Pencil size={16} />Sửa</button>
                  <button className={ghost} aria-label={`Xoá ${l.title}`} onClick={() => setConfirmId(l.id)}><Trash2 size={16} /></button>
                </div>)}
            </li>))}
        </ul>)}
    </>
  );
}
