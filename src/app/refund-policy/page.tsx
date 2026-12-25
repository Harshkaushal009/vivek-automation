import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/config/site";

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout title="Refund Policy">
      <p>
        Because <strong>{SITE_CONFIG.brandName}</strong> sells downloadable
        digital packages and workflow documentation, all sales are generally
        final once access to the files has been unlocked.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">
        When We Issue Support or Refunds
      </h2>
      <p>
        If you accidentally made a duplicate payment, submitted an incorrect UTR
        number, or experience a technical issue preventing access to your
        downloads, please contact us within 7 days at{" "}
        <span className="text-[#FDA256]">{SITE_CONFIG.supportEmail}</span> with
        your Order ID and payment proof. We will resolve the issue or refund
        verified duplicate payments promptly.
      </p>
    </LegalPageLayout>
  );
}
