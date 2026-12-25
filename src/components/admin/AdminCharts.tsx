"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { formatINR } from "@/lib/payments";
import type { CouponRecord, OrderRecord, ReferralCodeRecord } from "@/lib/types";

export function AdminCharts({
  orders,
  coupons,
  referralCodes,
}: {
  orders: OrderRecord[];
  coupons: CouponRecord[];
  referralCodes: ReferralCodeRecord[];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // 1. Last 7 days revenue & order trend
  const days: { key: string; label: string; revenue: number; count: number }[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    days.push({ key, label, revenue: 0, count: 0 });
  }

  for (const o of orders) {
    const key = (o.createdAt || "").slice(0, 10);
    const bucket = days.find((d) => d.key === key);
    if (bucket) {
      bucket.count += 1;
      if (o.status === "approved") {
        bucket.revenue += o.finalAmount;
      }
    }
  }

  const maxRev = Math.max(500, ...days.map((d) => d.revenue));

  // 2. Order Status Donut Breakdown
  const approvedCount = orders.filter((o) => o.status === "approved").length;
  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const rejectedCount = orders.filter((o) => o.status === "rejected").length;
  const totalOrders = Math.max(1, approvedCount + pendingCount + rejectedCount);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const approvedLen = (approvedCount / totalOrders) * circumference;
  const pendingLen = (pendingCount / totalOrders) * circumference;
  const rejectedLen = (rejectedCount / totalOrders) * circumference;

  // 3. Top Coupons & Referral Codes usage bars
  const usageItems = [
    ...coupons.map((c) => ({
      code: c.code,
      type: "Coupon" as const,
      used: c.usedCount,
      color: "#FF6225",
    })),
    ...referralCodes.map((r) => ({
      code: r.code,
      type: "Referral" as const,
      used: r.usedCount,
      color: "#A508F2",
    })),
  ]
    .sort((a, b) => b.used - a.used)
    .slice(0, 6);

  const maxUsage = Math.max(1, ...usageItems.map((i) => i.used));

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      {/* 7-Day Revenue Bar Chart */}
      <div className="lg:col-span-7 card-glass rounded-2xl p-6 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3 mb-6">
          <div>
            <h2 className="font-bold text-white text-base">
              Revenue (Last 7 Days)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Approved orders revenue by day
            </p>
          </div>
          {hoveredIdx !== null && (
            <div className="rounded-xl bg-black/70 border border-orange-500/30 px-3 py-1.5 text-right text-[11px]">
              <div className="text-zinc-400">{days[hoveredIdx].label}</div>
              <div className="font-bold text-[#00D084]">
                {formatINR(days[hoveredIdx].revenue)} · {days[hoveredIdx].count}{" "}
                order{days[hoveredIdx].count === 1 ? "" : "s"}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-7 gap-2.5 sm:gap-3.5 items-end h-48 pt-4 border-b border-white/10 pb-2">
          {days.map((d, i) => {
            const pct = d.revenue > 0 ? Math.max(12, Math.round((d.revenue / maxRev) * 100)) : 5;
            const isHovered = hoveredIdx === i;
            return (
              <div
                key={d.key}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex flex-col items-center justify-end h-full gap-2 group cursor-pointer"
              >
                <div className="text-[10px] font-mono text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {d.revenue > 0 ? formatINR(d.revenue) : "₹0"}
                </div>
                <div className="w-full h-full flex items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${pct}%` }}
                    transition={{ duration: 0.55, delay: i * 0.05, ease: "easeOut" }}
                    className={`w-full max-w-[44px] rounded-t-xl transition-all ${
                      d.revenue > 0
                        ? isHovered
                          ? "bg-gradient-to-t from-[#FF6225] to-amber-300 shadow-lg shadow-orange-500/35"
                          : "bg-gradient-to-t from-[#e85116] to-[#FDA256]"
                        : "bg-white/8"
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-7 gap-2.5 text-center pt-2">
          {days.map((d) => (
            <span key={d.key} className="text-[10px] font-mono text-zinc-500">
              {d.label}
            </span>
          ))}
        </div>
      </div>

      {/* Order Status Donut */}
      <div className="lg:col-span-5 card-glass rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h2 className="font-bold text-white text-base">Order Status Split</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Live breakdown from Supabase orders
          </p>
        </div>

        <div className="my-5 flex items-center justify-center relative">
          <svg width="152" height="152" viewBox="0 0 152 152" className="-rotate-90">
            <circle
              cx="76"
              cy="76"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="16"
            />
            {approvedCount > 0 && (
              <circle
                cx="76"
                cy="76"
                r={radius}
                fill="none"
                stroke="#00D084"
                strokeWidth="16"
                strokeDasharray={`${approvedLen} ${circumference}`}
                strokeDashoffset={0}
                strokeLinecap="round"
              />
            )}
            {pendingCount > 0 && (
              <circle
                cx="76"
                cy="76"
                r={radius}
                fill="none"
                stroke="#FDA256"
                strokeWidth="16"
                strokeDasharray={`${pendingLen} ${circumference}`}
                strokeDashoffset={-approvedLen}
                strokeLinecap="round"
              />
            )}
            {rejectedCount > 0 && (
              <circle
                cx="76"
                cy="76"
                r={radius}
                fill="none"
                stroke="#ef4444"
                strokeWidth="16"
                strokeDasharray={`${rejectedLen} ${circumference}`}
                strokeDashoffset={-(approvedLen + pendingLen)}
                strokeLinecap="round"
              />
            )}
          </svg>
          <div className="absolute text-center">
            <div className="text-2xl font-extrabold text-white">
              {orders.length}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">
              Orders
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 py-2">
            <div className="font-extrabold text-[#00D084]">{approvedCount}</div>
            <div className="text-[10px] text-zinc-400">Approved</div>
          </div>
          <div className="rounded-xl bg-orange-500/10 border border-orange-500/20 py-2">
            <div className="font-extrabold text-[#FDA256]">{pendingCount}</div>
            <div className="text-[10px] text-zinc-400">Pending</div>
          </div>
          <div className="rounded-xl bg-red-500/10 border border-red-500/20 py-2">
            <div className="font-extrabold text-red-400">{rejectedCount}</div>
            <div className="text-[10px] text-zinc-400">Rejected</div>
          </div>
        </div>
      </div>

      {/* Coupons & Referral Code Usage */}
      <div className="lg:col-span-12 card-glass rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-white text-base">
              Coupon &amp; Referral Code Performance
            </h2>
            <p className="text-xs text-zinc-400">
              Most-used promo codes across checkout orders
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF6225]" /> Coupon
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A508F2]" /> Referral
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-x-8 gap-y-3.5">
          {usageItems.map((item) => {
            const widthPct =
              item.used > 0 ? Math.max(8, Math.round((item.used / maxUsage) * 100)) : 2;
            return (
              <div key={`${item.type}-${item.code}`} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-white">
                    {item.code}{" "}
                    <span className="text-[10px] font-sans font-medium text-zinc-500">
                      ({item.type})
                    </span>
                  </span>
                  <span className="font-mono text-zinc-300">
                    {item.used} use{item.used === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/8 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${widthPct}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{ backgroundColor: item.color }}
                    className="h-full rounded-full"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
