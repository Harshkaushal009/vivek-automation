import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { generateId } from "@/lib/utils";
import { generateOrderNumber } from "@/lib/payments";
import { calculatePricing } from "@/lib/pricing";
import { supaDb } from "@/lib/supabaseDb";
import type { OrderRecord, ReferralUsageRecord } from "@/lib/types";

const orderSchema = z.object({
  customerName: z.string().min(2).max(100),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7).max(20),
  includeOrderBump: z.boolean().optional().default(false),
  couponCode: z.string().max(40).optional().default(""),
  referralCode: z.string().max(40).optional().default(""),
  utrNumber: z.string().min(6).max(40),
  orderNumber: z.string().max(30).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Please complete all fields including a valid UPI UTR / reference number.",
        },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const pricing = await calculatePricing({
      includeOrderBump: parsed.data.includeOrderBump,
      couponCode: parsed.data.couponCode,
      referralCode: parsed.data.referralCode,
      currentUserId: user?.id || null,
      currentUserEmail: parsed.data.customerEmail,
    });

    const now = new Date().toISOString();
    const orderNumber =
      parsed.data.orderNumber && /^VA-[A-Z0-9-]+$/i.test(parsed.data.orderNumber)
        ? parsed.data.orderNumber.toUpperCase()
        : generateOrderNumber();

    const newOrder: OrderRecord = {
      id: generateId("ord"),
      orderNumber,
      userId: user?.id || null,
      customerName: parsed.data.customerName.trim(),
      customerEmail: parsed.data.customerEmail.trim().toLowerCase(),
      customerPhone: parsed.data.customerPhone.trim(),
      includeOrderBump: parsed.data.includeOrderBump,
      baseAmount: pricing.baseAmount,
      bumpAmount: pricing.bumpAmount,
      subtotal: pricing.subtotal,
      couponCode: pricing.couponCode,
      couponDiscount: pricing.couponDiscount,
      referralCode: pricing.referralCode,
      referralDiscount: pricing.referralDiscount,
      totalDiscount: pricing.totalDiscount,
      finalAmount: pricing.finalAmount,
      paymentMethod: "upi",
      utrNumber: parsed.data.utrNumber.trim(),
      status: "pending",
      adminNote: "",
      createdAt: now,
      approvedAt: null,
    };

    const created = await supaDb.createOrder(newOrder);

    if (pricing.referralCode) {
      const refEntry = await supaDb.getReferralCodeByCode(pricing.referralCode);
      const usage: ReferralUsageRecord = {
        id: generateId("rlog"),
        referralCode: pricing.referralCode,
        referrerUserId: refEntry?.ownerUserId || null,
        referredUserId: user?.id || null,
        referredEmail: created.customerEmail,
        orderId: created.id,
        orderNumber: created.orderNumber,
        discountGiven: pricing.referralDiscount,
        rewardAmount: pricing.referralRewardPreview,
        status: "pending",
        createdAt: now,
      };
      await supaDb.createReferralUsage(usage);
    }

    return NextResponse.json({ order: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create order." },
      { status: 500 }
    );
  }
}
