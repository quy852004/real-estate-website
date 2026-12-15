import "@fontsource-variable/inter";
import "@/app/globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Quản trị — Phuoc Le", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body><div className="mx-auto max-w-[var(--container-page)] px-4 py-10">{children}</div></body>
    </html>
  );
}
