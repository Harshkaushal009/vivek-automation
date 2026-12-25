import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { supaDb } from "@/lib/supabaseDb";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [users, orders, docs, coupons, refCodes, referrals, contacts] =
    await Promise.all([
      supaDb.getProfiles(),
      supaDb.getOrders(),
      supaDb.getDocuments(),
      supaDb.getCoupons(),
      supaDb.getReferralCodes(),
      supaDb.getReferralUsages(),
      supaDb.getContacts(),
    ]);

  const approvedOrders = orders.filter((o) => o.status === "approved");
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const totalRevenue = approvedOrders.reduce((acc, o) => acc + o.finalAmount, 0);

  return NextResponse.json({
    stats: {
      totalRevenue,
      approvedOrdersCount: approvedOrders.length,
      pendingOrdersCount: pendingOrders.length,
      totalUsersCount: users.filter((u) => u.role === "user").length,
      activeDocsCount: docs.filter((d) => d.isActive).length,
      activeCouponsCount: coupons.filter((c) => c.isActive).length,
      activeReferralCodesCount: refCodes.filter((r) => r.isActive).length,
      totalReferralConversions: referrals.filter((r) => r.status !== "pending")
        .length,
      unreadContactsCount: contacts.length,
    },
    recentOrders: orders.slice(0, 5),
    recentContacts: contacts.slice(0, 5),
  });
}
