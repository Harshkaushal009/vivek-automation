"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export function PortalLoader({
  label = "Loading live data from Supabase...",
}: {
  label?: string;
}) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top status pill */}
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-52 rounded-lg bg-white/10 animate-pulse" />
          <div className="h-4 w-72 rounded-md bg-white/5 animate-pulse" />
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-semibold text-[#FDA256]">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6225]" />
          <span>{label}</span>
        </div>
      </div>

      {/* Shimmer KPI row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: [0.4, 0.85, 0.4] }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              delay: i * 0.08,
              ease: "easeInOut",
            }}
            className="card-glass rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-28 rounded bg-white/10" />
              <div className="w-6 h-6 rounded-lg bg-orange-500/20" />
            </div>
            <div className="h-8 w-24 rounded-lg bg-white/12" />
            <div className="h-3 w-36 rounded bg-white/5" />
          </motion.div>
        ))}
      </div>

      {/* Shimmer chart / content blocks */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card-glass rounded-2xl p-6 h-64 flex flex-col justify-between">
          <div className="h-4 w-40 rounded bg-white/10 animate-pulse" />
          <div className="flex items-end gap-3 h-36 pt-4">
            {[45, 75, 55, 92, 68, 84, 60].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 rounded-t-lg bg-gradient-to-t from-orange-500/20 to-white/10 animate-pulse"
              />
            ))}
          </div>
        </div>
        <div className="card-glass rounded-2xl p-6 h-64 flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            <div className="w-28 h-28 rounded-full border-4 border-white/10 border-t-[#FF6225] border-r-[#00D084] animate-spin" />
            <div className="absolute text-[11px] font-mono text-zinc-400">
              Syncing
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
