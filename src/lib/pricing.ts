import { supaDb } from "./supabaseDb";
import type { DiscountType, PricingBreakdown } from "./types";

function computeDiscountAmount(
  amount: number,
  type: DiscountType,
  value: number,
  maxCap: number | null = null
) {
  if (amount <= 0 || value <= 0) return 0;
  let disc = type === "percent" ? Math.round((amount * value) / 100) : value;
  if (maxCap !== null && maxCap > 0 && disc > maxCap) {
    disc = maxCap;
  }
  return Math.max(0, Math.min(disc, amount));
}

export async function calculatePricing(params: {
  includeOrderBump?: boolean;
  couponCode?: string | null;
  referralCode?: string | null;
  currentUserId?: string | null;
  currentUserEmail?: string | null;
}): Promise<PricingBreakdown> {
  const settings = await supaDb.getSettings();
  const baseAmount = settings.pricing.basePrice;
  const bumpAmount =
    params.includeOrderBump && settings.pricing.orderBumpEnabled
      ? settings.pricing.orderBumpPrice
      : 0;
  const subtotal = baseAmount + bumpAmount;

  let couponCode: string | null = null;
  let couponDiscount = 0;
  let couponError: string | null = null;

  const rawCoupon = (params.couponCode || "").trim().toUpperCase();
  if (rawCoupon) {
    const coupon = await supaDb.getCouponByCode(rawCoupon);
    if (!coupon) {
      couponError = `Coupon "${rawCoupon}" not found.`;
    } else if (!coupon.isActive) {
      couponError = `Coupon "${rawCoupon}" is currently paused.`;
    } else if (
      coupon.expiresAt &&
      new Date(coupon.expiresAt).getTime() < Date.now()
    ) {
      couponError = `Coupon "${rawCoupon}" has expired.`;
    } else if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      couponError = `Coupon "${rawCoupon}" has reached its usage limit.`;
    } else if (subtotal < coupon.minOrderAmount) {
      couponError = `Minimum order ₹${coupon.minOrderAmount} required for "${rawCoupon}".`;
    } else {
      couponCode = coupon.code;
      couponDiscount = computeDiscountAmount(
        subtotal,
        coupon.discountType,
        coupon.discountValue,
        coupon.maxDiscountAmount
      );
    }
  }

  let referralCode: string | null = null;
  let referralDiscount = 0;
  let referralError: string | null = null;
  let referralRewardPreview = 0;

  const rawRef = (params.referralCode || "").trim().toUpperCase();
  if (rawRef) {
    if (!settings.referralProgram.enabled) {
      referralError = "Referral program is currently disabled.";
    } else {
      const refEntry = await supaDb.getReferralCodeByCode(rawRef);
      if (!refEntry) {
        referralError = `Referral code "${rawRef}" not found.`;
      } else if (!refEntry.isActive) {
        referralError = `Referral code "${rawRef}" is inactive.`;
      } else if (
        refEntry.maxUses !== null &&
        refEntry.usedCount >= refEntry.maxUses
      ) {
        referralError = `Referral code "${rawRef}" has reached its limit.`;
      } else if (
        params.currentUserId &&
        refEntry.ownerUserId &&
        refEntry.ownerUserId === params.currentUserId
      ) {
        referralError = "You cannot use your own referral code.";
      } else {
        const discType =
          refEntry.customDiscountType || settings.referralProgram.discountType;
        const discValue =
          refEntry.customDiscountValue ?? settings.referralProgram.discountValue;
        const rewardType =
          refEntry.customRewardType ||
          settings.referralProgram.referrerRewardType;
        const rewardValue =
          refEntry.customRewardValue ??
          settings.referralProgram.referrerRewardValue;

        referralCode = refEntry.code;
        referralDiscount = computeDiscountAmount(subtotal, discType, discValue);
        referralRewardPreview = computeDiscountAmount(
          subtotal,
          rewardType,
          rewardValue
        );
      }
    }
  }

  let appliedRuleNote: string | null = null;
  let effectiveCouponDiscount = couponDiscount;
  let effectiveReferralDiscount = referralDiscount;

  if (
    !settings.referralProgram.allowCouponStack &&
    couponDiscount > 0 &&
    referralDiscount > 0
  ) {
    if (referralDiscount > couponDiscount) {
      effectiveCouponDiscount = 0;
      couponCode = null;
      appliedRuleNote =
        "Stacking is disabled — applied your referral discount (bigger saving).";
    } else {
      effectiveReferralDiscount = 0;
      referralCode = null;
      appliedRuleNote =
        "Stacking is disabled — applied your coupon discount (bigger saving).";
    }
  }

  const totalDiscount = Math.min(
    subtotal,
    effectiveCouponDiscount + effectiveReferralDiscount
  );
  const finalAmount = Math.max(0, subtotal - totalDiscount);

  return {
    baseAmount,
    bumpAmount,
    subtotal,
    couponCode,
    couponDiscount: effectiveCouponDiscount,
    couponError,
    referralCode,
    referralDiscount: effectiveReferralDiscount,
    referralError,
    referralRewardPreview,
    allowCouponStack: settings.referralProgram.allowCouponStack,
    appliedRuleNote,
    totalDiscount,
    finalAmount,
  };
}
