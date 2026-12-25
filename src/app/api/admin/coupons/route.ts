import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { generateId } from "@/lib/utils";
import { supaDb } from "@/lib/supabaseDb";

const createCouponSchema = z.object({
  code: z.string().min(2).max(32),
  description: z.string().max(120).optional().default(""),
  discountType: z.enum(["percent", "flat"]),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().min(0).optional().default(0),
  maxDiscountAmount: z.number().positive().nullable().optional().default(null),
  maxUses: z.number().int().positive().nullable().optional().default(null),
  expiresAt: z.string().nullable().optional().default(null),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const coupons = await supaDb.getCoupons();
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createCouponSchema.safeParse({
      ...body,
      discountValue: Number(body.discountValue),
      minOrderAmount: Number(body.minOrderAmount || 0),
      maxDiscountAmount: body.maxDiscountAmount
        ? Number(body.maxDiscountAmount)
        : null,
      maxUses: body.maxUses ? Number(body.maxUses) : null,
      expiresAt: body.expiresAt || null,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid coupon details." },
        { status: 400 }
      );
    }

    const code = parsed.data.code.trim().toUpperCase().replace(/\s+/g, "");
    const existing = await supaDb.getCouponByCode(code);
    if (existing) {
      return NextResponse.json(
        { error: "Coupon code already exists." },
        { status: 409 }
      );
    }

    const coupon = await supaDb.createCoupon({
      id: generateId("cpn"),
      code,
      description: parsed.data.description.trim(),
      discountType: parsed.data.discountType,
      discountValue: parsed.data.discountValue,
      minOrderAmount: parsed.data.minOrderAmount,
      maxDiscountAmount: parsed.data.maxDiscountAmount,
      maxUses: parsed.data.maxUses,
      usedCount: 0,
      expiresAt: parsed.data.expiresAt,
      isActive: true,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create coupon." },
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
    const id = String(body.id || "");
    const coupon = await supaDb.updateCoupon(id, {
      isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      description:
        typeof body.description === "string"
          ? body.description.trim()
          : undefined,
    });
    return NextResponse.json({ coupon });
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
    return NextResponse.json({ error: "Missing coupon id." }, { status: 400 });
  }
  await supaDb.deleteCoupon(id);
  return NextResponse.json({ ok: true });
}
