import Link from "next/link";
import {
  FileText,
  Gift,
  IndianRupee,
  ShoppingBag,
  Ticket,
  Users,
} from "lucide-react";
import { supaDb } from "@/lib/supabaseDb";
import { formatINR } from "@/lib/payments";
import { AdminCharts } from "@/components/admin/AdminCharts";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [users, orders, docs, coupons, refCodes, contacts] = await Promise.all([
    supaDb.getProfiles(),
    supaDb.getOrders(),
    supaDb.getDocuments(),
    supaDb.getCoupons(),
    supaDb.getReferralCodes(),
    supaDb.getContacts(),
  ]);

  const approvedOrders = orders.filter((o) => o.status === "approved");
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const totalRevenue = approvedOrders.reduce((s, o) => s + o.finalAmount, 0);

  const cards = [
    {
      label: "Approved Revenue",
      value: formatINR(totalRevenue),
      sub: `${approvedOrders.length} approved orders`,
      icon: IndianRupee,
      href: "/admin/orders",
    },
    {
      label: "Pending UPI Approvals",
      value: String(pendingOrders.length),
      sub: "Needs UTR verification",
      icon: ShoppingBag,
      href: "/admin/orders",
    },
    {
      label: "Active Docs (Supabase Storage)",
      value: String(docs.filter((d) => d.isActive).length),
      sub: `${docs.length} total versions`,
      icon: FileText,
      href: "/admin/docs",
    },
    {
      label: "Registered Users",
      value: String(users.filter((u) => u.role === "user").length),
      sub: "Supabase Auth + profiles",
      icon: Users,
      href: "/admin/referrals",
    },
    {
      label: "Active Coupons",
      value: String(coupons.filter((c) => c.isActive).length),
      sub: `${coupons.length} total created`,
      icon: Ticket,
      href: "/admin/coupons",
    },
    {
      label: "Referral Codes",
      value: String(refCodes.filter((r) => r.isActive).length),
      sub: `${refCodes.length} total codes`,
      icon: Gift,
      href: "/admin/referrals",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Admin Overview
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Powered by{" "}
          <code className="font-mono text-[#00D084]">Supabase PostgreSQL</code>{" "}
          + private Storage bucket{" "}
          <code className="font-mono text-[#FDA256]">package-docs</code>.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ label, value, sub, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="card-glass rounded-2xl p-5 hover:border-orange-500/40 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-zinc-400">
                {label}
              </span>
              <Icon className="w-4 h-4 text-[#FF6225]" />
            </div>
            <div className="text-3xl font-extrabold text-white">{value}</div>
            <div className="text-[11px] text-zinc-500 mt-1">{sub}</div>
          </Link>
        ))}
      </div>

      <AdminCharts
        orders={orders}
        coupons={coupons}
        referralCodes={refCodes}
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-glass rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-white">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#FDA256] hover:underline"
            >
              Manage all →
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-xs text-zinc-500">No orders yet.</p>
          ) : (
            <div className="space-y-2.5">
              {orders.slice(0, 5).map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl bg-black/40 border border-white/8 px-4 py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">
                      {o.customerName}{" "}
                      <span className="font-mono text-zinc-400">
                        ({o.orderNumber})
                      </span>
                    </div>
                    <div className="text-zinc-500 font-mono">
                      UTR: {o.utrNumber}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#00D084]">
                      {formatINR(o.finalAmount)}
                    </div>
                    <div className="uppercase text-[10px] text-amber-300">
                      {o.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-glass rounded-2xl p-5 space-y-4">
          <h2 className="font-bold text-white">Recent Enquiries</h2>
          {contacts.length === 0 ? (
            <p className="text-xs text-zinc-500">No contact messages yet.</p>
          ) : (
            <div className="space-y-2.5">
              {contacts.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-black/40 border border-white/8 px-4 py-3 text-xs space-y-1"
                >
                  <div className="flex justify-between">
                    <span className="font-bold text-white">{c.name}</span>
                    <span className="text-zinc-500">{c.subject}</span>
                  </div>
                  <p className="text-zinc-400 line-clamp-2">{c.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
