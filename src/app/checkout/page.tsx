import { getCurrentUser } from "@/lib/auth";
import { supaDb } from "@/lib/supabaseDb";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [settings, user] = await Promise.all([
    supaDb.getSettings(),
    getCurrentUser(),
  ]);

  return <CheckoutFlow initialSettings={settings} initialUser={user} />;
}
