"use client";

import { useState } from "react";
import { CheckCircle2, Plus, Power, Save, Trash2 } from "lucide-react";
import { formatINR } from "@/lib/payments";
import { ConfirmModal } from "@/components/portal/ConfirmModal";
import type {
  AppSettings,
  DiscountType,
  ReferralCodeRecord,
  ReferralUsageRecord,
} from "@/lib/types";

export function ReferralsManager({
  initialCodes,
  initialUsages,
  initialSettings,
}: {
  initialCodes: ReferralCodeRecord[];
  initialUsages: ReferralUsageRecord[];
  initialSettings: AppSettings;
}) {
  const [codes, setCodes] = useState(initialCodes);
  const [usages, setUsages] = useState(initialUsages);
  const [settings, setSettings] = useState(initialSettings);
  const [saveMsg, setSaveMsg] = useState("");
  const [codeMsg, setCodeMsg] = useState("");

  // New custom referral code form
  const [newCode, setNewCode] = useState("");
  const [label, setLabel] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [customDiscountType, setCustomDiscountType] = useState<"" | DiscountType>("");
  const [customDiscountValue, setCustomDiscountValue] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ReferralCodeRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function refresh() {
    const res = await fetch("/api/admin/referrals");
    if (res.ok) {
      const data = await res.json();
      setCodes(data.referralCodes);
      setUsages(data.referrals);
      setSettings(data.settings);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaveMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaveMsg("Settings saved to Supabase!");
    } else {
      setSaveMsg("Failed to save settings.");
    }
  }

  async function handleCreateCode(e: React.FormEvent) {
    e.preventDefault();
    setCodeMsg("");
    const res = await fetch("/api/admin/referrals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCode,
        label,
        ownerEmail,
        customDiscountType: customDiscountType || null,
        customDiscountValue: customDiscountValue || null,
        maxUses: maxUses || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCodeMsg(data.error || "Could not create referral code.");
      return;
    }
    setNewCode("");
    setLabel("");
    setOwnerEmail("");
    setCustomDiscountValue("");
    setMaxUses("");
    setCodeMsg(`Created custom referral code ${data.referralCode.code}!`);
    await refresh();
  }

  async function toggleCode(entry: ReferralCodeRecord) {
    await fetch("/api/admin/referrals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: entry.id, isActive: !entry.isActive }),
    });
    await refresh();
  }

  async function confirmDeleteCode() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/admin/referrals?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      await refresh();
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  async function markPaid(usageId: string) {
    await fetch("/api/admin/referrals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usageId, markPaid: true }),
    });
    await refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Referrals, Pricing &amp; UPI Settings
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Control how much discount referred buyers receive, whether referral
          codes stack with coupons, create custom codes, and update your Free
          Direct UPI details.
        </p>
      </div>

      {/* Global Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="card-glass rounded-2xl p-6 space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Global Program Settings</h2>
          {saveMsg && (
            <span className="text-xs font-semibold text-[#00D084]">
              {saveMsg}
            </span>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* Referral rules */}
          <div className="space-y-3 rounded-xl bg-black/40 border border-white/8 p-4">
            <div className="text-xs font-bold text-violet-300 uppercase tracking-wider">
              Referral Program
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={settings.referralProgram.enabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    referralProgram: {
                      ...settings.referralProgram,
                      enabled: e.target.checked,
                    },
                  })
                }
                className="accent-violet-500"
              />
              Enable Referral Program
            </label>
            <label className="flex items-center gap-2 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={settings.referralProgram.allowCouponStack}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    referralProgram: {
                      ...settings.referralProgram,
                      allowCouponStack: e.target.checked,
                    },
                  })
                }
                className="accent-violet-500"
              />
              Allow stacking with Coupon Codes
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={settings.referralProgram.discountType}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    referralProgram: {
                      ...settings.referralProgram,
                      discountType: e.target.value as DiscountType,
                    },
                  })
                }
                className="rounded-lg bg-black/60 border border-white/15 px-2.5 py-2 text-xs"
              >
                <option value="flat">Buyer Flat ₹</option>
                <option value="percent">Buyer %</option>
              </select>
              <input
                type="number"
                value={settings.referralProgram.discountValue}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    referralProgram: {
                      ...settings.referralProgram,
                      discountValue: Number(e.target.value),
                    },
                  })
                }
                className="rounded-lg bg-black/60 border border-white/15 px-2.5 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={settings.referralProgram.referrerRewardType}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    referralProgram: {
                      ...settings.referralProgram,
                      referrerRewardType: e.target.value as DiscountType,
                    },
                  })
                }
                className="rounded-lg bg-black/60 border border-white/15 px-2.5 py-2 text-xs"
              >
                <option value="flat">Reward Flat ₹</option>
                <option value="percent">Reward %</option>
              </select>
              <input
                type="number"
                value={settings.referralProgram.referrerRewardValue}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    referralProgram: {
                      ...settings.referralProgram,
                      referrerRewardValue: Number(e.target.value),
                    },
                  })
                }
                className="rounded-lg bg-black/60 border border-white/15 px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="space-y-3 rounded-xl bg-black/40 border border-white/8 p-4">
            <div className="text-xs font-bold text-[#FDA256] uppercase tracking-wider">
              Package Pricing
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Base Price (₹)
              </label>
              <input
                type="number"
                value={settings.pricing.basePrice}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    pricing: {
                      ...settings.pricing,
                      basePrice: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                MRP / Strikethrough (₹)
              </label>
              <input
                type="number"
                value={settings.pricing.mrpPrice}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    pricing: {
                      ...settings.pricing,
                      mrpPrice: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={settings.pricing.orderBumpEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    pricing: {
                      ...settings.pricing,
                      orderBumpEnabled: e.target.checked,
                    },
                  })
                }
                className="accent-[#A508F2]"
              />
              Enable Order Bump (₹{settings.pricing.orderBumpPrice})
            </label>
          </div>

          {/* Free Direct UPI */}
          <div className="space-y-3 rounded-xl bg-black/40 border border-white/8 p-4">
            <div className="text-xs font-bold text-[#00D084] uppercase tracking-wider">
              Free Direct UPI
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Your UPI ID
              </label>
              <input
                value={settings.upi.upiId}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    upi: { ...settings.upi, upiId: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Payee Name
              </label>
              <input
                value={settings.upi.payeeName}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    upi: { ...settings.upi, payeeName: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                WhatsApp Number
              </label>
              <input
                value={settings.upi.whatsappNumber}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    upi: { ...settings.upi, whatsappNumber: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-sm px-6 py-2.5"
        >
          <Save className="w-4 h-4" /> Save Global Settings
        </button>
      </form>

      {/* Create Custom Referral Code */}
      <form
        onSubmit={handleCreateCode}
        className="card-glass rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-lg font-bold">Create Custom Referral Code</h2>
        {codeMsg && (
          <div className="rounded-xl bg-violet-500/15 border border-violet-500/30 px-4 py-2 text-xs text-violet-200">
            {codeMsg}
          </div>
        )}
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
            placeholder="Code (e.g., CREATOR100)"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm font-mono uppercase text-white focus:outline-none focus:border-violet-400"
          />
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label / Campaign"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
          />
          <input
            value={ownerEmail}
            onChange={(e) => setOwnerEmail(e.target.value)}
            placeholder="Owner user email (optional)"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <select
            value={customDiscountType}
            onChange={(e) =>
              setCustomDiscountType(e.target.value as "" | DiscountType)
            }
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white"
          >
            <option value="">Use Global Default Discount</option>
            <option value="flat">Override: Flat ₹ Off</option>
            <option value="percent">Override: % Off</option>
          </select>
          <input
            type="number"
            min="1"
            value={customDiscountValue}
            onChange={(e) => setCustomDiscountValue(e.target.value)}
            placeholder="Override amount (optional)"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="number"
            min="1"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="Max uses (optional)"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm px-6 py-2.5"
        >
          <Plus className="w-4 h-4" /> Create Referral Code
        </button>
      </form>

      {/* Referral Codes Table */}
      <div className="card-glass rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-white/10 text-zinc-400 bg-white/[0.02]">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Discount Rule</th>
              <th className="p-4">Uses</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {codes.map((r) => (
              <tr key={r.id}>
                <td className="p-4">
                  <div className="font-mono font-bold text-white">{r.code}</div>
                  <div className="text-[11px] text-zinc-400">{r.label}</div>
                </td>
                <td className="p-4 text-xs text-violet-300 font-semibold">
                  {r.customDiscountType && r.customDiscountValue
                    ? r.customDiscountType === "percent"
                      ? `${r.customDiscountValue}% off`
                      : `${formatINR(r.customDiscountValue)} off`
                    : "Global default"}
                </td>
                <td className="p-4 font-mono text-xs text-zinc-300">
                  {r.usedCount} / {r.maxUses ?? "∞"}
                </td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      r.isActive
                        ? "bg-emerald-500/20 text-[#00D084]"
                        : "bg-zinc-700/50 text-zinc-400"
                    }`}
                  >
                    {r.isActive ? "Active" : "Paused"}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCode(r)}
                      className="p-2 rounded-lg border border-white/10 hover:bg-white/10"
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(r)}
                      className="p-2 rounded-lg border border-red-500/30 hover:bg-red-500/15 text-red-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Referral Conversions Table */}
      <div className="card-glass rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold">Referral Conversions</h2>
        {usages.length === 0 ? (
          <p className="text-xs text-zinc-500">
            No referral orders recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-zinc-400">
                <tr>
                  <th className="py-2 pr-4">Code</th>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Buyer</th>
                  <th className="py-2 pr-4">Discount</th>
                  <th className="py-2 pr-4">Reward</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {usages.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-mono font-bold text-violet-300">
                      {u.referralCode}
                    </td>
                    <td className="py-3 pr-4 font-mono">{u.orderNumber}</td>
                    <td className="py-3 pr-4">{u.referredEmail}</td>
                    <td className="py-3 pr-4">{formatINR(u.discountGiven)}</td>
                    <td className="py-3 pr-4 text-[#00D084] font-bold">
                      {formatINR(u.rewardAmount)}
                    </td>
                    <td className="py-3 pr-4 uppercase text-[10px]">
                      {u.status}
                    </td>
                    <td className="py-3 text-right">
                      {u.status === "approved" && (
                        <button
                          type="button"
                          onClick={() => markPaid(u.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#00D084] text-black text-[11px] font-bold px-2.5 py-1"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete referral code?"
        description={
          deleteTarget
            ? `Permanently delete referral code "${deleteTarget.code}" from Supabase? Existing order history will stay intact.`
            : ""
        }
        confirmLabel="Yes, Delete"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDeleteCode}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
