"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    setBusy(false);
    if (r.ok) { router.push("/admin"); router.refresh(); } else setErr((await r.json().catch(() => ({}))).error ?? "Đăng nhập thất bại.");
  }
  return (
    <form onSubmit={submit} className="mx-auto mt-24 max-w-sm space-y-4 rounded-md border border-border glass p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Đăng nhập quản trị</h1>
      <div>
        <label htmlFor="pw" className="mb-1.5 block text-sm font-medium">Mật khẩu</label>
        <input id="pw" type="password" autoFocus autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)}
          className="h-11 w-full rounded-sm border border-border-strong field px-3" />
      </div>
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}
      <button disabled={busy || !pw} className="h-11 w-full rounded-full bg-primary text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-50">
        {busy ? "Đang kiểm tra…" : "Đăng nhập"}</button>
    </form>
  );
}
