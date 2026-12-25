import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { supaDb } from "@/lib/supabaseDb";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const settings = await supaDb.getSettings();
  return NextResponse.json(settings);
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const current = await supaDb.getSettings();

    const updated = {
      pricing: {
        basePrice: Number(body.pricing?.basePrice ?? current.pricing.basePrice),
        mrpPrice: Number(body.pricing?.mrpPrice ?? current.pricing.mrpPrice),
        orderBumpEnabled: Boolean(
          body.pricing?.orderBumpEnabled ?? current.pricing.orderBumpEnabled
        ),
        orderBumpTitle: String(
          body.pricing?.orderBumpTitle ?? current.pricing.orderBumpTitle
        ),
        orderBumpPrice: Number(
          body.pricing?.orderBumpPrice ?? current.pricing.orderBumpPrice
        ),
        orderBumpMrp: Number(
          body.pricing?.orderBumpMrp ?? current.pricing.orderBumpMrp
        ),
        orderBumpDescription: String(
          body.pricing?.orderBumpDescription ??
            current.pricing.orderBumpDescription
        ),
      },
      referralProgram: {
        enabled: Boolean(
          body.referralProgram?.enabled ?? current.referralProgram.enabled
        ),
        discountType:
          body.referralProgram?.discountType === "percent" ? "percent" : "flat",
        discountValue: Number(
          body.referralProgram?.discountValue ??
            current.referralProgram.discountValue
        ),
        referrerRewardType:
          body.referralProgram?.referrerRewardType === "percent"
            ? "percent"
            : "flat",
        referrerRewardValue: Number(
          body.referralProgram?.referrerRewardValue ??
            current.referralProgram.referrerRewardValue
        ),
        allowCouponStack: Boolean(
          body.referralProgram?.allowCouponStack ??
            current.referralProgram.allowCouponStack
        ),
      },
      upi: {
        upiId: String(body.upi?.upiId ?? current.upi.upiId).trim(),
        payeeName: String(body.upi?.payeeName ?? current.upi.payeeName).trim(),
        whatsappNumber: String(
          body.upi?.whatsappNumber ?? current.upi.whatsappNumber
        ).trim(),
        supportEmail: String(
          body.upi?.supportEmail ?? current.upi.supportEmail
        ).trim(),
      },
    } as const;

    await supaDb.saveSettings(updated);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to save settings." },
      { status: 400 }
    );
  }
}
