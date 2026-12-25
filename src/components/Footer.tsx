import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { BrandLogo } from "./Header";

const LEGAL_LINKS = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/shipping-and-delivery-policy", label: "Shipping Policy" },
  { href: "/contact-us", label: "Contact Us" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050506] pb-24 pt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/8">
          <BrandLogo />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-zinc-400">
            <Link href="/dashboard" className="hover:text-white transition-colors">
              User Portal
            </Link>
            <Link href="/admin" className="hover:text-[#FF6225] transition-colors">
              Admin Login
            </Link>
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>
            {SITE_CONFIG.brandName} © {SITE_CONFIG.copyrightYear}. All rights reserved.
          </p>
          <p>Support: {SITE_CONFIG.supportEmail}</p>
        </div>
      </div>
    </footer>
  );
}
