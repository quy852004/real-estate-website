import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readListings } from "@/lib/listings";
import AdminApp from "@/components/AdminApp";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminApp initial={await readListings()} />;
}
