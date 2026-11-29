import { requireAdmin } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  try {
    await requireAdmin();
  } catch (e) {
    redirect("/admin/login");
  }

  return <AdminPanel />;
}
