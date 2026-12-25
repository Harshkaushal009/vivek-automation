"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Tag,
  Ticket,
  UserPlus,
} from "lucide-react";
import { buildUpiUri, formatINR, generateOrderNumber } from "@/lib/payments";
import type { AppSettings, PricingBreakdown, PublicUser } from "@/lib/types";

export function CheckoutFlow({
  initialSettings,
  initialUser,
}: {
  initialSettings: AppSettings;
  initialUser: PublicUser | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [orderNumber] = useState<string>(() => generateOrderNumber());

  // Step 1 fields
  const [firstName, setFirstName] = useState(
    initialUser?.fullName.split(" ")[0] || ""
  );
  const [lastName, setLastName] = useState(
    initialUser?.fullName.split(" ").slice(1).join(" ") || ""
  );
  const [phone, setPhone] = useState(initialUser?.phone || "");
  const [email, setEmail] = useState(initialUser?.email || "");

  // Offer toggles & codes
  const [includeOrderBump, setIncludeOrderBump] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [referralInput, setReferralInput] = useState(
    initialUser?.referredByCode || ""
  );
  const [appliedReferral, setAppliedReferral] = useState(
    initialUser?.referredByCode || ""
  );

  // Server-calculated pricing
  const [pricing, setPricing] = useState<PricingBreakdown>({
    baseAmount: initialSettings.pricing.basePrice,
    bumpAmount: 0,
    subtotal: initialSettings.pricing.basePrice,
    couponCode: null,
    couponDiscount: 0,
    couponError: null,
    referralCode: null,
    referralDiscount: 0,
    referralError: null,
    referralRewardPreview: 0,
    allowCouponStack: initialSettings.referralProgram.allowCouponStack,
    appliedRuleNote: null,
    totalDiscount: 0,
    finalAmount: initialSettings.pricing.basePrice,
  });
  const [pricingLoading, setPricingLoading] = useState(false);

  // Step 2 UPI
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Capture ?ref=CODE from URL or localStorage
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlRef = params.get("ref");
      const storedRef = localStorage.getItem("va_referral_code");
      const found = (urlRef || storedRef || initialUser?.referredByCode || "")
        .trim()
        .toUpperCase();
      if (found) {
        setReferralInput(found);
        setAppliedReferral(found);
      }
      const urlCoupon = params.get("coupon");
      if (urlCoupon) {
        setCouponInput(urlCoupon.trim().toUpperCase());
        setAppliedCoupon(urlCoupon.trim().toUpperCase());
      }
    } catch {
      // ignore storage errors
    }
  }, [initialUser]);

  const fetchPricing = useCallback(
    async (bump: boolean, coupon: string, ref: string) => {
      setPricingLoading(true);
      try {
        const res = await fetch("/api/pricing/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            includeOrderBump: bump,
            couponCode: coupon,
            referralCode: ref,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as PricingBreakdown;
          setPricing(data);
        }
      } finally {
        setPricingLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchPricing(includeOrderBump, appliedCoupon, appliedReferral);
  }, [includeOrderBump, appliedCoupon, appliedReferral, fetchPricing]);

  const upiUri = useMemo(
    () =>
      buildUpiUri({
        upiId: initialSettings.upi.upiId,
        payeeName: initialSettings.upi.payeeName,
        amount: pricing.finalAmount,
        orderNumber,
      }),
    [initialSettings.upi.upiId, initialSettings.upi.payeeName, pricing.finalAmount, orderNumber]
  );

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(initialSettings.upi.upiId);
    } catch {
      // ignore
    }
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 1800);
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!firstName.trim() || !phone.trim() || !email.trim()) {
      setError("Please fill in your name, phone number, and email address.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (utrNumber.trim().length < 6) {
      setError(
        "Please enter your 12-digit UPI UTR / Transaction Reference Number."
      );
      return;
    }

    setSubmitting(true);
    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName,
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          includeOrderBump,
          couponCode: appliedCoupon,
          referralCode: appliedReferral,
          utrNumber: utrNumber.trim(),
          orderNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit order.");
        return;
      }

      const q = new URLSearchParams({
        order: data.order.orderNumber,
        amount: String(data.order.finalAmount),
        utr: data.order.utrNumber,
        email: data.order.customerEmail,
      });
      router.push(`/thank-you?${q.toString()}`);
    } catch {
      setError("Network error while submitting your order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-zinc-900 pb-16">
      {/* Top urgency bar */}
      <div className="w-full bg-[#FF6225] text-white text-center py-2.5 px-4 text-xs sm:text-sm font-bold tracking-wide">
        COMPLETE YOUR ORDER TODAY TO CLAIM FREE BONUSES WORTH ₹2,498
      </div>

      {/* Minimal checkout header */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-600 hover:text-black transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to AI Reel System
        </Link>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
          <Lock className="w-3.5 h-3.5" /> Free Direct UPI · Secure
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: 2-Step Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          {/* Step Tabs */}
          <div className="grid grid-cols-2 border-b border-zinc-200">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`p-4 text-left transition-colors border-b-2 ${
                step === 1
                  ? "border-[#FF6225] bg-orange-50/40"
                  : "border-transparent bg-zinc-50 hover:bg-zinc-100"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                    step === 1
                      ? "bg-[#FF6225] text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {step === 2 ? <Check className="w-3.5 h-3.5" /> : "1"}
                </span>
                <div>
                  <div className="text-sm font-bold text-zinc-900">Contact</div>
                  <div className="text-[11px] text-zinc-500">
                    Your contact info
                  </div>
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                if (firstName.trim() && phone.trim() && email.trim()) {
                  setStep(2);
                }
              }}
              className={`p-4 text-left transition-colors border-b-2 ${
                step === 2
                  ? "border-[#FF6225] bg-orange-50/40"
                  : "border-transparent bg-zinc-50"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                    step === 2
                      ? "bg-[#FF6225] text-white"
                      : "bg-zinc-200 text-zinc-600"
                  }`}
                >
                  2
                </span>
                <div>
                  <div className="text-sm font-bold text-zinc-900">Payment</div>
                  <div className="text-[11px] text-zinc-500">
                    Free Direct UPI QR
                  </div>
                </div>
              </div>
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {error && (
              <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm px-4 py-3 font-medium">
                {error}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleNextStep} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      First name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Enter your First Name"
                      className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6225]/30 focus:border-[#FF6225]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                      Last name
                    </label>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Enter your Last Name"
                      className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6225]/30 focus:border-[#FF6225]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Phone / WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your Phone Number"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6225]/30 focus:border-[#FF6225]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Email address <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your Email Address"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6225]/30 focus:border-[#FF6225]"
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Use the same email for your User Portal login to auto-unlock
                    downloads.
                  </p>
                </div>

                {/* Purple Order Bump */}
                {initialSettings.pricing.orderBumpEnabled && (
                  <label
                    className={`block rounded-xl border-2 border-dashed p-4 cursor-pointer transition-all ${
                      includeOrderBump
                        ? "border-[#A508F2] bg-purple-50"
                        : "border-[#A508F2]/50 bg-purple-50/40 hover:bg-purple-50/70"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={includeOrderBump}
                        onChange={(e) => setIncludeOrderBump(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-[#A508F2]"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-extrabold text-[#7d06b8] flex items-center gap-1.5">
                            <Gift className="w-4 h-4" />
                            ONE-TIME OFFER: {initialSettings.pricing.orderBumpTitle}
                          </span>
                          <span className="text-xs font-bold">
                            <span className="line-through text-zinc-400 mr-1.5">
                              {formatINR(initialSettings.pricing.orderBumpMrp)}
                            </span>
                            <span className="text-[#A508F2]">
                              +{formatINR(initialSettings.pricing.orderBumpPrice)}
                            </span>
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                          {initialSettings.pricing.orderBumpDescription}
                        </p>
                      </div>
                    </div>
                  </label>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#FF6225] hover:bg-[#e85116] text-white font-bold text-sm sm:text-base py-3.5 shadow-lg shadow-orange-500/20 inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Continue to Payment ({formatINR(pricing.finalAmount)})
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmitOrder} className="space-y-5">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                      0% Fee Direct UPI Payment
                    </div>
                    <div className="text-2xl font-extrabold text-zinc-900">
                      Pay {formatINR(pricing.finalAmount)}
                    </div>
                    <div className="text-xs text-zinc-600 font-mono">
                      Order Ref: {orderNumber}
                    </div>
                  </div>
                  <a
                    href={upiUri}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 transition-colors"
                  >
                    <Smartphone className="w-4 h-4" />
                    Pay in UPI App
                  </a>
                </div>

                {/* Dynamic QR Code */}
                <div className="flex flex-col sm:flex-row items-center gap-6 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                  <div className="bg-white p-3 rounded-xl border border-zinc-200 shadow-sm shrink-0">
                    <QRCodeSVG value={upiUri} size={156} level="M" />
                  </div>
                  <div className="space-y-2.5 text-center sm:text-left">
                    <p className="text-sm font-bold text-zinc-900">
                      Scan with GPay, PhonePe, Paytm or BHIM
                    </p>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      The exact discounted amount{" "}
                      <strong>{formatINR(pricing.finalAmount)}</strong> is
                      pre-filled automatically.
                    </p>
                    <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-zinc-300 px-3 py-1.5 text-xs font-mono text-zinc-800">
                      <span>{initialSettings.upi.upiId}</span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="text-[#FF6225] font-bold inline-flex items-center gap-1 hover:underline"
                      >
                        {copiedUpi ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* UTR Reference input */}
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1.5">
                    Enter 12-digit UPI UTR / Transaction Reference ID{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="e.g., 435612349876"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#FF6225]/30 focus:border-[#FF6225]"
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">
                    After payment, copy the UTR / UPI Ref No from your app and
                    paste it here. Admin approves in minutes to unlock your
                    portal downloads.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-xl border border-zinc-300 px-4 py-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-[#FF6225] hover:bg-[#e85116] text-white font-bold text-sm sm:text-base py-3.5 shadow-lg shadow-orange-500/20 inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Submit Payment &amp; Complete Order
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right: Order Summary + Coupon + Referral */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-5">
            <h2 className="text-base font-extrabold text-zinc-900">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm border-b border-zinc-200 pb-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-zinc-900">
                    AI Reel System (Vivek Automates)
                  </div>
                  <div className="text-xs text-zinc-500">
                    Lifetime access + auto-updated docs
                  </div>
                </div>
                <span className="font-bold text-zinc-900">
                  {formatINR(pricing.baseAmount)}
                </span>
              </div>
              {includeOrderBump && (
                <div className="flex items-start justify-between gap-3 text-[#7d06b8]">
                  <div className="font-semibold">
                    + {initialSettings.pricing.orderBumpTitle}
                  </div>
                  <span className="font-bold">
                    {formatINR(pricing.bumpAmount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
                <span>Bonuses (Setup Guide + Content Planner)</span>
                <span>FREE</span>
              </div>
            </div>

            {/* Coupon Box */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#FF6225]" /> Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="e.g., LIMITED10"
                  className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-[#FF6225]"
                />
                <button
                  type="button"
                  onClick={() => setAppliedCoupon(couponInput.trim().toUpperCase())}
                  className="rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold px-4 py-2"
                >
                  Apply
                </button>
              </div>
              {pricing.couponCode && (
                <p className="text-[11px] font-semibold text-emerald-700">
                  ✓ Coupon {pricing.couponCode} applied (-
                  {formatINR(pricing.couponDiscount)})
                </p>
              )}
              {pricing.couponError && (
                <p className="text-[11px] font-semibold text-red-600">
                  {pricing.couponError}
                </p>
              )}
            </div>

            {/* Referral Code Box */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 text-violet-600" /> Referral Code
              </label>
              <div className="flex gap-2">
                <input
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                  placeholder="e.g., FRIEND50"
                  className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    setAppliedReferral(referralInput.trim().toUpperCase())
                  }
                  className="rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold px-4 py-2"
                >
                  Apply
                </button>
              </div>
              {pricing.referralCode && (
                <p className="text-[11px] font-semibold text-violet-700">
                  ✓ Referral {pricing.referralCode} applied (-
                  {formatINR(pricing.referralDiscount)})
                </p>
              )}
              {pricing.referralError && (
                <p className="text-[11px] font-semibold text-red-600">
                  {pricing.referralError}
                </p>
              )}
              {pricing.appliedRuleNote && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
                  {pricing.appliedRuleNote}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="border-t border-zinc-200 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatINR(pricing.subtotal)}</span>
              </div>
              {pricing.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Coupon ({pricing.couponCode})
                  </span>
                  <span>-{formatINR(pricing.couponDiscount)}</span>
                </div>
              )}
              {pricing.referralDiscount > 0 && (
                <div className="flex justify-between text-violet-700 font-medium">
                  <span>Referral ({pricing.referralCode})</span>
                  <span>-{formatINR(pricing.referralDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-zinc-200">
                <span className="font-extrabold text-zinc-900 text-base">
                  Total Payable
                </span>
                <span className="font-extrabold text-2xl text-[#FF6225]">
                  {pricingLoading ? "..." : formatINR(pricing.finalAmount)}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3 flex items-center gap-2 text-[11px] text-zinc-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              One-time payment · Instant access in your User Portal once verified
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
