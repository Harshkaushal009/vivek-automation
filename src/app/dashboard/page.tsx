import { redirect } from "next/navigation";
import { getCurrentUser, userHasApprovedOrder } from "@/lib/auth";
import { supaDb } from "@/lib/supabaseDb";
import { UserDashboardClient } from "@/components/portal/UserDashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [hasApprovedOrder, docs, orders, referrals, settings] =
    await Promise.all([
      userHasApprovedOrder(user),
      supaDb.getDocuments(true),
      supaDb.getOrdersForUser(user.id, user.email),
      supaDb.getReferralUsagesForUser(user.referralCode, user.id),
      supaDb.getSettings(),
    ]);

  return (
    <UserDashboardClient
      user={user}
      hasApprovedOrder={hasApprovedOrder}
      docs={docs}
      orders={orders}
      referrals={referrals}
      settings={settings}
    />
  );
}
