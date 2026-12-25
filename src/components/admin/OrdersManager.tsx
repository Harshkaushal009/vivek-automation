"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { formatINR } from "@/lib/payments";
import { ConfirmModal } from "@/components/portal/ConfirmModal";
import type { OrderRecord } from "@/lib/types";

export function OrdersManager({
  initialOrders,
}: {
  initialOrders: OrderRecord[];
}) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<OrderRecord | null>(null);

  async function refresh() {
    const res = await fetch("/api/admin/orders");
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders);
    }
  }

  async function updateStatus(id: string, action: "approve" | "reject") {
    setBusyId(id);
    try {
      await fetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Orders &amp; Free UPI Approvals
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Verify the buyer&apos;s UTR in your UPI app and click{" "}
          <strong className="text-[#00D084]">Approve</strong> to unlock their
          downloads and credit any referral reward automatically.
        </p>
      </div>

      <div className="card-glass rounded-2xl overflow-x-auto">
        {orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No orders submitted yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-white/10 text-zinc-400 bg-white/[0.02]">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Discounts</th>
                <th className="p-4">Amount</th>
                <th className="p-4">UTR Ref</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-4 font-mono font-semibold text-white">
                    {o.orderNumber}
                    {o.includeOrderBump && (
                      <div className="text-[10px] text-purple-300 font-sans">
                        + Order Bump
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-white">
                      {o.customerName}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {o.customerEmail}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {o.customerPhone}
                    </div>
                  </td>
                  <td className="p-4 text-[11px] text-zinc-400">
                    {o.couponCode && (
                      <div className="text-emerald-300">
                        Coupon: {o.couponCode} (-{formatINR(o.couponDiscount)})
                      </div>
                    )}
                    {o.referralCode && (
                      <div className="text-violet-300">
                        Ref: {o.referralCode} (-{formatINR(o.referralDiscount)})
                      </div>
                    )}
                    {!o.couponCode && !o.referralCode && "—"}
                  </td>
                  <td className="p-4 font-extrabold text-[#00D084]">
                    {formatINR(o.finalAmount)}
                  </td>
                  <td className="p-4 font-mono text-xs text-[#FDA256]">
                    {o.utrNumber}
                  </td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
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
                    <div className="flex items-center justify-end gap-2">
                      {o.status !== "approved" && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => updateStatus(o.id, "approve")}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#00D084] hover:bg-emerald-400 text-black text-xs font-bold px-3 py-1.5 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                      )}
                      {o.status !== "rejected" && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => setRejectTarget(o)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 hover:bg-red-500/15 text-red-300 text-xs font-semibold px-3 py-1.5 disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        open={Boolean(rejectTarget)}
        title="Reject this order?"
        description={
          rejectTarget
            ? `Mark order ${rejectTarget.orderNumber} (${rejectTarget.customerName}) as rejected? Their portal downloads will remain locked.`
            : ""
        }
        confirmLabel="Yes, Reject Order"
        variant="warning"
        loading={Boolean(rejectTarget && busyId === rejectTarget.id)}
        onConfirm={async () => {
          if (!rejectTarget) return;
          await updateStatus(rejectTarget.id, "reject");
          setRejectTarget(null);
        }}
        onCancel={() => setRejectTarget(null)}
      />
    </div>
  );
}
