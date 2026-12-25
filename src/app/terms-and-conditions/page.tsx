import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/config/site";

export default function TermsPage() {
  return (
    <LegalPageLayout title="Terms & Conditions">
      <p>
        By accessing or purchasing from <strong>{SITE_CONFIG.brandName}</strong>,
        you agree to the following terms.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">1. Licence &amp; Usage</h2>
      <p>
        Your purchase grants a non-transferable commercial licence to use the
        system to create reels and content for your own brand or paying clients.
        Reselling, redistributing, or leaking the raw downloadable package files
        is strictly prohibited.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">2. Coupons &amp; Referrals</h2>
      <p>
        Coupon codes and referral discounts are validated server-side and may be
        updated, paused, or expired at any time by the administrator. Self-referrals
        and fraudulent redemptions will be disqualified.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">3. Account Responsibility</h2>
      <p>
        You are responsible for keeping your portal login credentials secure and
        for providing an accurate email address so we can link your approved
        orders and future document updates.
      </p>
    </LegalPageLayout>
  );
}
