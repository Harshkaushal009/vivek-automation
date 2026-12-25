"use client";

import Link from "next/link";
import { ArrowRight, Infinity as InfinityIcon, Zap } from "lucide-react";

export function StickyOfferBar({
  basePrice = 499,
  mrpPrice = 2499,
}: {
  basePrice?: number;
  mrpPrice?: number;
}) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-50 border-t border-white/10 bg-[#0c0c0f]/95 backdrop-blur-xl px-4 py-2.5 shadow-[0_-12px_40px_rgba(0,0,0,0.65)]">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-xs sm:text-sm text-zinc-500 line-through">
              ₹{mrpPrice.toLocaleString("en-IN")}
            </span>
            <span className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              ₹{basePrice.toLocaleString("en-IN")}
            </span>
            <span className="hidden md:inline text-[11px] font-medium text-[#FDA256]">
              Limited Time Offer
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-4 text-xs text-zinc-400">
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[#00D084]" /> Instant Access
            </span>
            <span className="flex items-center gap-1">
              <InfinityIcon className="w-3.5 h-3.5 text-[#00D084]" /> Lifetime Updates
            </span>
          </div>
        </div>
        <Link
          href="/checkout"
          className="btn-shimmer shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-xs sm:text-sm px-4 sm:px-6 py-2.5 shadow-lg shadow-orange-500/30 transition-all"
        >
          <span>YES, I WANT THIS OFFER</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
