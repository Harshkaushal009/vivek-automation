import { supaDb } from "@/lib/supabaseDb";
import { ReferralsManager } from "@/components/admin/ReferralsManager";

export const dynamic = "force-dynamic";

export default async function AdminReferralsPage() {
  const [codes, usages, settings] = await Promise.all([
    supaDb.getReferralCodes(),
    supaDb.getReferralUsages(),
    supaDb.getSettings(),
  ]);
  return (
    <ReferralsManager
      initialCodes={codes}
      initialUsages={usages}
      initialSettings={settings}
    />
  );
}
