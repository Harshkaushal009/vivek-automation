import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { calculatePricing } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await getCurrentUser();
    const breakdown = await calculatePricing({
      includeOrderBump: Boolean(body.includeOrderBump),
      couponCode: typeof body.couponCode === "string" ? body.couponCode : null,
      referralCode:
        typeof body.referralCode === "string" ? body.referralCode : null,
      currentUserId: user?.id || null,
      currentUserEmail: user?.email || null,
    });
    return NextResponse.json(breakdown);
  } catch {
    return NextResponse.json(
      { error: "Unable to calculate pricing." },
      { status: 400 }
    );
  }
}
