import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#070708] text-white flex flex-col lg:flex-row">
      <AdminNav adminName={user.fullName} />
      <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
