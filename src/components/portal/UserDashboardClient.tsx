"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  FileText,
  Gift,
  Lock,
  LogOut,
  MessageCircle,
  PackageCheck,
  Shield,
  Sparkles,
  ShoppingCart,
} from "lucide-react";
import { BrandLogo } from "@/components/Header";
import { ConfirmModal } from "@/components/portal/ConfirmModal";
import { buildWhatsAppLink, formatBytes, formatINR } from "@/lib/payments";
import type {
  AppSettings,
  DocumentRecord,
  OrderRecord,
  PublicUser,
  ReferralUsageRecord,
} from "@/lib/types";

export function UserDashboardClient({
  user,
  hasApprovedOrder,
  docs,
  orders,
  referrals,
  settings,
}: {
  user: PublicUser;
  hasApprovedOrder: boolean;
  docs: DocumentRecord[];
  orders: OrderRecord[];
  referrals: ReferralUsageRecord[];
  settings: AppSettings;
}) {
  const router = useRouter();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/?ref=${user.referralCode}`
      : `/?ref=${user.referralCode}`;

  const copyText = async (value: string, which: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore
    }
    if (which === "code") {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } else {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
      setLogoutOpen(false);
    }
  };

  const discountLabel =
    settings.referralProgram.discountType === "percent"
      ? `${settings.referralProgram.discountValue}% OFF`
      : `${formatINR(settings.referralProgram.discountValue)} OFF`;

  const rewardLabel =
    settings.referralProgram.referrerRewardType === "percent"
      ? `${settings.referralProgram.referrerRewardValue}%`
      : formatINR(settings.referralProgram.referrerRewardValue);

  return (
    <div className="min-h-screen bg-[#070708] text-white pb-16">
      <header className="border-b border-white/10 bg-[#0c0c10]/90 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <BrandLogo />
          <div className="flex items-center gap-2 sm:gap-3">
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 text-[#FDA256] text-xs font-bold px-3.5 py-2 hover:bg-orange-500/25"
              >
                <Shield className="w-3.5 h-3.5" /> Admin Panel
              </Link>
            )}
            <button
              type="button"
              onClick={() => setLogoutOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user.fullName}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">{user.email}</p>
          </div>
          <div className="flex items-center gap-2.5">
            {hasApprovedOrder ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[#00D084] text-xs font-bold px-3.5 py-1.5">
                <PackageCheck className="w-4 h-4" /> Full Access Active
              </span>
            ) : (
              <Link
                href="/checkout"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white text-xs font-bold px-5 py-2.5 transition-colors"
              >
                <ShoppingCart className="w-3.5 h-3.5" /> Buy Package (
                {formatINR(settings.pricing.basePrice)})
              </Link>
            )}
          </div>
        </div>

        {/* Downloads Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#FF6225]" />
                Latest Package Docs &amp; Updates
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Whenever the admin uploads a newer version, it appears here
                automatically.
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-400">
              {docs.length} active file{docs.length === 1 ? "" : "s"}
            </span>
          </div>

          {!hasApprovedOrder && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white text-sm">
                    Downloads locked until your order is approved
                  </div>
                  <p className="text-xs text-amber-200/90 mt-0.5">
                    Complete checkout with Free Direct UPI (or wait for admin
                    approval of your pending UTR). Use your referral code below
                    to share &amp; save anytime!
                  </p>
                </div>
              </div>
              <Link
                href="/checkout"
                className="shrink-0 rounded-full bg-white text-black text-xs font-bold px-5 py-2.5 hover:bg-zinc-200"
              >
                Complete Order
              </Link>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="card-glass rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      {doc.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] rounded-full bg-white/10 px-2.5 py-0.5 text-zinc-200">
                        {doc.version}
                      </span>
                      {doc.isLatest && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#00D084] text-black text-[10px] font-extrabold px-2 py-0.5">
                          <Sparkles className="w-2.5 h-2.5" /> LATEST
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="font-bold text-white text-base">{doc.title}</h3>
                  {doc.description && (
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      {doc.description}
                    </p>
                  )}
                  {doc.changelog && (
                    <div className="mt-3 rounded-lg bg-black/40 border border-white/8 px-3 py-2 text-[11px] text-zinc-300">
                      <span className="text-[#FDA256] font-semibold">
                        Update note:
                      </span>{" "}
                      {doc.changelog}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/8 gap-3">
                  <div className="text-[11px] text-zinc-500 font-mono truncate">
                    {doc.originalFileName} · {formatBytes(doc.fileSize)}
                  </div>
                  {hasApprovedOrder ? (
                    <a
                      href={`/api/downloads/${doc.id}`}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white text-xs font-bold px-4 py-2 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  ) : (
                    <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 text-zinc-500 text-xs font-semibold px-3.5 py-2">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Referral Program Card */}
        <section className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-500/12 via-[#101014] to-[#0b0b0e] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-300 uppercase tracking-wider mb-1">
                <Gift className="w-4 h-4" /> Referral Program
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight">
                Share &amp; give friends {discountLabel}
              </h2>
              <p className="text-sm text-zinc-300 mt-1">
                You earn <strong className="text-[#00D084]">{rewardLabel}</strong>{" "}
                reward credit on every approved referral order!
              </p>
            </div>
            <div className="rounded-2xl bg-black/50 border border-white/10 px-5 py-3 text-center">
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                Your Reward Balance
              </div>
              <div className="text-2xl font-extrabold text-[#00D084]">
                {formatINR(user.rewardBalance)}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-black/50 border border-white/10 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-zinc-400">
                  Your Referral Code
                </div>
                <div className="font-mono text-lg font-extrabold text-white tracking-wider">
                  {user.referralCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyText(user.referralCode, "code")}
                className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold px-3.5 py-2 inline-flex items-center gap-1.5"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(shareUrl, "link")}
                className="flex-1 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white text-xs font-bold py-3.5 px-4 inline-flex items-center justify-center gap-1.5"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-[#00D084]" /> Link Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Share Link
                  </>
                )}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Check out Vivek Automates AI Reel System! Use my referral code ${user.referralCode} for ${discountLabel}: ${shareUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#00D084] hover:bg-emerald-400 text-black text-xs font-bold py-3.5 px-4 inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" /> Share
              </a>
            </div>
          </div>

          {referrals.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-zinc-400 border-b border-white/10">
                  <tr>
                    <th className="py-2 pr-4">Order</th>
                    <th className="py-2 pr-4">Friend</th>
                    <th className="py-2 pr-4">Reward</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {referrals.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-4 font-mono">{r.orderNumber}</td>
                      <td className="py-2.5 pr-4 text-zinc-300">
                        {r.referredEmail}
                      </td>
                      <td className="py-2.5 pr-4 font-bold text-[#00D084]">
                        {formatINR(r.rewardAmount)}
                      </td>
                      <td className="py-2.5 capitalize">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* My Orders */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">My Orders</h2>
          {orders.length === 0 ? (
            <div className="card-glass rounded-2xl p-6 text-sm text-zinc-400">
              No orders linked to {user.email} yet.
            </div>
          ) : (
            <div className="card-glass rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="text-zinc-400 border-b border-white/10 bg-white/[0.02]">
                  <tr>
                    <th className="p-4">Order #</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Discounts</th>
                    <th className="p-4">UTR</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="p-4 font-mono font-semibold">
                        {o.orderNumber}
                      </td>
                      <td className="p-4 font-bold">
                        {formatINR(o.finalAmount)}
                      </td>
                      <td className="p-4 text-xs text-zinc-400">
                        {o.couponCode ? `Coupon: ${o.couponCode} ` : ""}
                        {o.referralCode ? `Ref: ${o.referralCode}` : ""}
                        {!o.couponCode && !o.referralCode && "—"}
                      </td>
                      <td className="p-4 font-mono text-xs text-zinc-300">
                        {o.utrNumber}
                      </td>
                      <td className="p-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            o.status === "approved"
                              ? "bg-emerald-500/20 text-[#00D084]"
                              : o.status === "rejected"
                              ? "bg-red-500/20 text-red-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="p-4">
                        {o.status === "pending" && (
                          <a
                            href={buildWhatsAppLink(
                              settings.upi.whatsappNumber,
                              `Hi Vivek Automates, please approve my order ${o.orderNumber} (UTR: ${o.utrNumber}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-[#00D084] hover:underline"
                          >
                            Ping WhatsApp
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <ConfirmModal
        open={logoutOpen}
        title="Log out of your account?"
        description="You can sign back in anytime to download the latest updated docs and check your referral rewards."
        confirmLabel="Yes, Log Out"
        cancelLabel="Stay Signed In"
        variant="logout"
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
}
