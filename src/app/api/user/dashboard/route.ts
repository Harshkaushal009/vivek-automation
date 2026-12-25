import { NextResponse } from "next/server";
import { getCurrentUser, userHasApprovedOrder } from "@/lib/auth";
import { supaDb } from "@/lib/supabaseDb";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [hasApprovedOrder, docs, orders, referrals, settings] =
    await Promise.all([
      userHasApprovedOrder(user),
      supaDb.getDocuments(true),
      supaDb.getOrdersForUser(user.id, user.email),
      supaDb.getReferralUsagesForUser(user.referralCode, user.id),
      supaDb.getSettings(),
    ]);

  return NextResponse.json({
    user,
    hasApprovedOrder,
    docs,
    orders,
    referrals,
    settings,
  });
}
