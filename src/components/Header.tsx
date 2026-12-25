import Link from "next/link";
import { Flame, Sparkles, UserCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function AnnouncementBar() {
  return (
    <div className="w-full bg-gradient-to-r from-[#e85116] via-[#FF6225] to-[#e85116] text-white text-center py-2 px-4 text-xs sm:text-[13px] font-semibold tracking-wide flex items-center justify-center gap-2">
      <Flame className="w-3.5 h-3.5 shrink-0" />
      <span>{SITE_CONFIG.announcementText}</span>
    </div>
  );
}

export function BrandLogo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 group">
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6225] to-[#FDA256] flex items-center justify-center font-extrabold text-sm text-black shadow-lg shadow-orange-500/25 ring-2 ring-white/15 group-hover:scale-105 transition-transform">
        VA
      </div>
      <div className="leading-tight">
        <div className="font-bold text-white text-sm sm:text-base tracking-tight flex items-center gap-1">
          <span>Vivek</span>
          <span className="text-[#FF6225]">Automates</span>
        </div>
        <div className="text-[10px] text-zinc-400 font-medium tracking-wider uppercase">
          AI Systems & Packages
        </div>
      </div>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#070708]/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <BrandLogo />
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white px-3 py-2 rounded-full border border-white/10 hover:border-white/25 transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Login / Portal
          </Link>
          <Link
            href="/checkout"
            className="btn-shimmer inline-flex items-center gap-1.5 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white text-xs sm:text-sm font-semibold px-4 sm:px-5 py-2 shadow-lg shadow-orange-500/25 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Get Instant Access</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
