import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { generateId } from "@/lib/utils";
import { supaDb } from "@/lib/supabaseDb";
import type { DiscountType } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const [referralCodes, referrals, settings, users] = await Promise.all([
    supaDb.getReferralCodes(),
    supaDb.getReferralUsages(),
    supaDb.getSettings(),
    supaDb.getProfiles(),
  ]);
  return NextResponse.json({ referralCodes, referrals, settings, users });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const code = String(body.code || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");
    if (!code || code.length < 3) {
      return NextResponse.json(
        { error: "Referral code must be at least 3 characters." },
        { status: 400 }
      );
    }

    const existing = await supaDb.getReferralCodeByCode(code);
    if (existing) {
      return NextResponse.json(
        { error: "This referral code already exists." },
        { status: 409 }
      );
    }

    const ownerEmail = String(body.ownerEmail || "").trim().toLowerCase();
    const matchedOwner = ownerEmail
      ? await supaDb.getProfileByEmail(ownerEmail)
      : null;

    const customDiscountType: DiscountType | null =
      body.customDiscountType === "percent" || body.customDiscountType === "flat"
        ? body.customDiscountType
        : null;
    const customDiscountValue =
      body.customDiscountValue !== "" && body.customDiscountValue != null
        ? Number(body.customDiscountValue)
        : null;

    const customRewardType: DiscountType | null =
      body.customRewardType === "percent" || body.customRewardType === "flat"
        ? body.customRewardType
        : null;
    const customRewardValue =
      body.customRewardValue !== "" && body.customRewardValue != null
        ? Number(body.customRewardValue)
        : null;

    const referralCode = await supaDb.createReferralCode({
      id: generateId("ref"),
      code,
      ownerUserId: matchedOwner?.id || null,
      label: String(body.label || `Custom Code ${code}`).trim(),
      customDiscountType,
      customDiscountValue,
      customRewardType,
      customRewardValue,
      maxUses: body.maxUses ? Number(body.maxUses) : null,
      usedCount: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ referralCode }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create referral code." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    if (body.usageId && body.markPaid) {
      await supaDb.updateReferralUsageStatus(String(body.usageId), "paid");
      return NextResponse.json({ ok: true });
    }

    const id = String(body.id || "");
    const entry = await supaDb.updateReferralCode(id, Boolean(body.isActive));
    return NextResponse.json({ referralCode: entry });
  } catch {
    return NextResponse.json({ error: "Update failed." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id." }, { status: 400 });
  }
  await supaDb.deleteReferralCode(id);
  return NextResponse.json({ ok: true });
}
