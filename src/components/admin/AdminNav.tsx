"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileUp,
  Gift,
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  Ticket,
  UserCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/Header";
import { ConfirmModal } from "@/components/portal/ConfirmModal";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/docs", label: "Docs & Updates", icon: FileUp },
  { href: "/admin/orders", label: "Orders & UPI", icon: ShoppingBag },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/referrals", label: "Referrals & Settings", icon: Gift },
];

export function AdminNav({ adminName }: { adminName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
      setLogoutOpen(false);
    }
  };

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0b0b0e] p-4 lg:p-5 flex flex-col gap-5">
      <div className="flex items-center justify-between lg:block">
        <BrandLogo />
        <div className="lg:mt-3 inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FDA256]">
          Admin Portal
        </div>
      </div>

      <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`shrink-0 inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#FF6225] text-white shadow-lg shadow-orange-500/20"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden lg:flex flex-col gap-2 mt-auto pt-4 border-t border-white/10">
        <div className="text-xs text-zinc-400 truncate px-2">{adminName}</div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5"
        >
          <UserCheck className="w-3.5 h-3.5" /> View User Portal
        </Link>
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-red-300 hover:bg-red-500/10"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>

      <ConfirmModal
        open={logoutOpen}
        title="Log out of Admin Portal?"
        description="You will need to sign in again with your admin credentials to manage docs, orders, coupons, and referrals."
        confirmLabel="Yes, Log Out"
        cancelLabel="Stay Signed In"
        variant="logout"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </aside>
  );
}
