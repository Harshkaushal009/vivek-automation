"use client";

import { useState } from "react";
import { Plus, Power, Trash2 } from "lucide-react";
import { formatINR } from "@/lib/payments";
import { ConfirmModal } from "@/components/portal/ConfirmModal";
import type { CouponRecord, DiscountType } from "@/lib/types";

export function CouponsManager({
  initialCoupons,
}: {
  initialCoupons: CouponRecord[];
}) {
  const [coupons, setCoupons] = useState<CouponRecord[]>(initialCoupons);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("percent");
  const [discountValue, setDiscountValue] = useState("15");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [msg, setMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CouponRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function refresh() {
    const res = await fetch("/api/admin/coupons");
    if (res.ok) {
      const data = await res.json();
      setCoupons(data.coupons);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        description,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount || 0),
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
        maxUses: maxUses ? Number(maxUses) : null,
        expiresAt: expiresAt || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed to create coupon.");
      return;
    }
    setCode("");
    setDescription("");
    setMsg(`Coupon ${data.coupon.code} created!`);
    await refresh();
  }

  async function toggleCoupon(c: CouponRecord) {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
    });
    await refresh();
  }

  async function confirmDeleteCoupon() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/admin/coupons?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      await refresh();
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Coupon Codes
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Create server-validated discount codes stored in{" "}
          <code className="font-mono text-[#00D084]">Supabase PostgreSQL</code>.
          They work live on <code className="font-mono text-[#FDA256]">/checkout</code>.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="card-glass rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-lg font-bold">Create New Coupon</h2>
        {msg && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 text-xs text-emerald-300">
            {msg}
          </div>
        )}
        <div className="grid sm:grid-cols-4 gap-3">
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CODE (e.g., SAVE20)"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm font-mono uppercase text-white focus:outline-none focus:border-[#FF6225]"
          />
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as DiscountType)}
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
          >
            <option value="percent">Percentage (%)</option>
            <option value="flat">Flat Amount (₹)</option>
          </select>
          <input
            required
            type="number"
            min="1"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="Value"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
          />
          <input
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            type="number"
            min="0"
            placeholder="Min order ₹"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
          />
        </div>
        <div className="grid sm:grid-cols-4 gap-3">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
          />
          <input
            type="number"
            min="1"
            value={maxDiscountAmount}
            onChange={(e) => setMaxDiscountAmount(e.target.value)}
            placeholder="Max discount cap ₹ (opt)"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
          />
          <input
            type="number"
            min="1"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="Max uses (optional)"
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
          />
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6225]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-sm px-6 py-2.5"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </form>

      <div className="card-glass rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-white/10 text-zinc-400 bg-white/[0.02]">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Usage</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="p-4">
                  <div className="font-mono font-bold text-white">{c.code}</div>
                  <div className="text-[11px] text-zinc-400">
                    {c.description || "—"}
                  </div>
                </td>
                <td className="p-4 font-bold text-[#00D084]">
                  {c.discountType === "percent"
                    ? `${c.discountValue}%`
                    : formatINR(c.discountValue)}
                  {c.maxDiscountAmount ? (
                    <span className="text-[11px] text-zinc-400 font-normal">
                      {" "}
                      (cap {formatINR(c.maxDiscountAmount)})
                    </span>
                  ) : null}
                </td>
                <td className="p-4 font-mono text-xs text-zinc-300">
                  {c.usedCount} / {c.maxUses ?? "∞"}
                </td>
                <td className="p-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      c.isActive
                        ? "bg-emerald-500/20 text-[#00D084]"
                        : "bg-zinc-700/50 text-zinc-400"
                    }`}
                  >
                    {c.isActive ? "Active" : "Paused"}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCoupon(c)}
                      title="Toggle active"
                      className="p-2 rounded-lg border border-white/10 hover:bg-white/10"
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      title="Delete coupon"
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete coupon code?"
        description={
          deleteTarget
            ? `Permanently delete coupon "${deleteTarget.code}" from Supabase? Buyers will no longer be able to apply it at checkout.`
            : ""
        }
        confirmLabel="Yes, Delete"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDeleteCoupon}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
