"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Folder,
  Gift,
  ShieldCheck,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function SystemAndOffer({
  basePrice,
  mrpPrice,
}: {
  basePrice: number;
  mrpPrice: number;
}) {
  const discountPct =
    mrpPrice > basePrice ? Math.round(((mrpPrice - basePrice) / mrpPrice) * 100) : 80;

  return (
    <>
      {/* 10-Folder System File Tree */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
            What&apos;s inside?
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Every secret behind viral AI reels. Yours today.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400">
            Not a generic PDF. Not a random prompt dump. A structured working
            system with 9 core folders + free bonus guides, updated right inside
            your User Portal.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-white/12 bg-[#0d0d10] overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#141418]">
            <div className="flex items-center gap-2 font-mono text-xs text-zinc-300">
              <Folder className="w-4 h-4 text-[#FF6225]" />
              <span>ai-reel-system/</span>
            </div>
            <span className="text-[11px] font-mono text-zinc-500">
              10 folders · Win &amp; Mac
            </span>
          </div>
          <div className="divide-y divide-white/6">
            {SITE_CONFIG.systemFolders.map((folder, i) => (
              <motion.div
                key={folder.name}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  folder.isFreeBonus
                    ? "bg-orange-500/10 border-l-4 border-l-[#FF6225]"
                    : "hover:bg-white/[0.02]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Folder
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      folder.isFreeBonus ? "text-[#00D084]" : "text-[#FDA256]"
                    }`}
                  />
                  <div>
                    <div className="font-mono text-sm font-semibold text-white">
                      {folder.name}
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                      {folder.desc}
                    </p>
                  </div>
                </div>
                <span
                  className={`self-start sm:self-center shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    folder.isFreeBonus
                      ? "bg-[#00D084] text-black"
                      : "bg-white/8 text-zinc-300 border border-white/10"
                  }`}
                >
                  {folder.badge}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs">
          {["PDF guides", "Prompt lists", "Long courses"].map((old) => (
            <span
              key={old}
              className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-zinc-500 line-through"
            >
              {old}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1 font-semibold text-[#00D084]">
            <Check className="w-3.5 h-3.5" /> A working system Claude runs
          </span>
        </div>
      </section>

      {/* Free Bonuses */}
      <section className="py-16 px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[#00D084] text-xs font-bold px-3.5 py-1 mb-3">
            <Gift className="w-3.5 h-3.5" /> FREE GIFTS INCLUDED
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            2 bonuses worth ₹2,498, free with your order.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {SITE_CONFIG.bonuses.map((bonus, i) => (
            <motion.div
              key={bonus.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="card-glass card-hover-lift rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                    Bonus Included
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-zinc-500 line-through">
                      {bonus.value}
                    </span>
                    <span className="rounded-full bg-[#00D084] text-black text-[11px] font-extrabold px-2.5 py-0.5">
                      FREE
                    </span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white">{bonus.title}</h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  {bonus.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Cost Comparison */}
      <section className="py-16 px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
            The ₹{basePrice} Math
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            One reel from an editor costs more than this entire system.
          </h2>
        </div>

        <div className="rounded-2xl border border-white/12 overflow-hidden bg-[#0e0e11]">
          <div className="grid grid-cols-3 text-xs font-bold uppercase tracking-wider border-b border-white/10">
            <div className="p-4 text-zinc-500">Metric</div>
            <div className="p-4 text-zinc-400 flex items-center gap-1.5">
              <X className="w-3.5 h-3.5 text-red-400" /> Video Editor
            </div>
            <div className="p-4 text-[#00D084] bg-emerald-500/10 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" /> AI Reel System
            </div>
          </div>
          {SITE_CONFIG.comparisonRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-3 text-xs sm:text-sm border-b border-white/6 last:border-b-0"
            >
              <div className="p-4 font-semibold text-zinc-200">{row.label}</div>
              <div className="p-4 text-zinc-400">{row.editor}</div>
              <div className="p-4 font-bold text-white bg-emerald-500/[0.06]">
                {row.label === "Cost" ? `₹${basePrice} once` : row.system}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Launch Pricing / Offer Stack */}
      <section className="py-16 px-4 sm:px-6 max-w-3xl mx-auto">
        <div className="rounded-3xl border border-orange-500/40 bg-gradient-to-b from-[#17110d] via-[#101014] to-[#0b0b0e] p-6 sm:p-10 shadow-2xl shadow-orange-500/10">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
              Launch Pricing
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              The complete AI Reel System for a one-time payment of ₹{basePrice}
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Pay once. Access all latest docs &amp; updates forever inside your
              personal User Portal.
            </p>
          </div>

          <div className="divide-y divide-white/8 border-y border-white/10 mb-6">
            {[
              { name: "AI Reel System for Claude Code", value: `₹${mrpPrice.toLocaleString("en-IN")}` },
              { name: "Step-by-step setup guide", value: "Included" },
              { name: "Instagram Content Planner", value: "FREE" },
              { name: "Lifetime access & future doc updates", value: "Included" },
              { name: "Referral code to earn rewards", value: "Included" },
            ].map((item) => (
              <div
                key={item.name}
                className="py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <span className="flex items-center gap-2 text-zinc-200">
                  <Check className="w-4 h-4 text-[#00D084] shrink-0" />
                  {item.name}
                </span>
                <span
                  className={`font-semibold ${
                    item.value === "FREE" || item.value === "Included"
                      ? "text-[#00D084]"
                      : "text-zinc-400 line-through"
                  }`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">
                Total Today
              </div>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-lg text-zinc-500 line-through">
                  ₹{mrpPrice.toLocaleString("en-IN")}
                </span>
                <span className="text-4xl font-extrabold text-[#FF6225]">
                  ₹{basePrice.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
            <span className="self-start sm:self-center rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-bold px-3.5 py-1.5">
              {discountPct}% OFF · ONE-TIME PAYMENT
            </span>
          </div>

          <Link
            href="/checkout"
            className="group btn-shimmer btn-primary-hover orange-glow-pill w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-base py-4"
          >
            <span>Get Instant Access — ₹{basePrice}</span>
            <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 text-[#00D084] font-semibold">
              <ShieldCheck className="w-4 h-4" /> Free Direct UPI &amp; Secure Checkout
            </span>
            <span className="text-zinc-600">•</span>
            <span>GPay · PhonePe · Paytm · BHIM · UPI</span>
          </div>
        </div>
      </section>
    </>
  );
}
