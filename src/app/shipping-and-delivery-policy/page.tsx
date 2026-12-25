import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/config/site";

export default function ShippingPolicyPage() {
  return (
    <LegalPageLayout title="Shipping & Delivery Policy">
      <p>
        All products sold on <strong>{SITE_CONFIG.brandName}</strong> are{" "}
        <strong>100% digital</strong>. No physical parcel is shipped.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">How Delivery Works</h2>
      <p>
        After submitting your order and UPI UTR / reference number at checkout,
        our admin team verifies the payment and approves your order — typically
        within minutes to a few hours. Once approved, all downloadable files and
        future version updates appear immediately inside your{" "}
        <strong>User Dashboard (/dashboard)</strong>.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">Need Urgent Help?</h2>
      <p>
        Reach out via email at{" "}
        <span className="text-[#FDA256]">{SITE_CONFIG.supportEmail}</span> or
        WhatsApp using the button shown on your Thank You page.
      </p>
    </LegalPageLayout>
  );
}
