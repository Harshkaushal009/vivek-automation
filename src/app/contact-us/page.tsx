import { LegalPageLayout } from "@/components/LegalPageLayout";
import { ContactFormClient } from "@/components/ContactFormClient";
import { supaDb } from "@/lib/supabaseDb";

export const dynamic = "force-dynamic";

export default async function ContactUsPage() {
  const settings = await supaDb.getSettings();
  return (
    <LegalPageLayout title="Contact Us">
      <p>
        Need help with your purchase, payment verification, or setting up the AI
        Reel System? Send us a message below.
      </p>
      <ContactFormClient supportEmail={settings.upi.supportEmail} />
    </LegalPageLayout>
  );
}
