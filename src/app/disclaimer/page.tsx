import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/config/site";

export default function DisclaimerPage() {
  return (
    <LegalPageLayout title="Disclaimer">
      <p>
        All digital packages, workflows, templates, and guides provided by{" "}
        <strong>{SITE_CONFIG.brandName}</strong> are for educational and
        productivity purposes.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">No Guaranteed Views or Income</h2>
      <p>
        While the AI Reel System models high-retention video formats, social
        media reach and revenue depend on your topic selection, consistency,
        audience, and platform algorithms. We do not guarantee specific view
        counts or financial earnings.
      </p>
      <h2 className="text-lg font-bold text-white pt-2">Third-Party Tools</h2>
      <p>
        This package is designed to work alongside third-party tools such as
        Claude AI / Claude Code and optional voiceover tools. Subscription terms
        and pricing of third-party providers are controlled independently by
        those companies.
      </p>
    </LegalPageLayout>
  );
}
