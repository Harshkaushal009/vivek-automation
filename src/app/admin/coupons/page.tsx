import { supaDb } from "@/lib/supabaseDb";
import { CouponsManager } from "@/components/admin/CouponsManager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await supaDb.getCoupons();
  return <CouponsManager initialCoupons={coupons} />;
}
