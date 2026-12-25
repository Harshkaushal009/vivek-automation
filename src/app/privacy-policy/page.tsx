import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/config/site";

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout title="Privacy Policy">
      <p>
        At <strong>{SITE_CONFIG.brandName}</strong>, we respect your privacy and
        protect any personal information you share when purchasing digital
        packages, creating a user account, or contacting support.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">
        1. Information We Collect
      </h2>
      <p>
        We collect only the details necessary to deliver your order and manage
        your account: full name, email address, phone/WhatsApp number, order
        reference/UTR number, referral code usage, and support messages.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">
        2. How We Use Your Data
      </h2>
      <p>
        Your information is used strictly to verify payments, unlock downloads in
        your User Portal, notify you about document updates, calculate coupon and
        referral discounts, and respond to customer support requests.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">
        3. Payment Verification
      </h2>
      <p>
        For Direct UPI orders, you pay directly through your own UPI app (GPay,
        PhonePe, Paytm, BHIM). We never see or store your UPI PIN, card number,
        or banking password.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">4. Contact</h2>
      <p>
        Questions about privacy? Email us at{" "}
        <span className="text-[#FDA256]">{SITE_CONFIG.supportEmail}</span>.
      </p>
    </LegalPageLayout>
  );
}
