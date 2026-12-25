import { NextResponse } from "next/server";
import { getCurrentUser, userHasApprovedOrder } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null, hasApprovedOrder: false });
  }
  const hasApprovedOrder = await userHasApprovedOrder(user);
  return NextResponse.json({ user, hasApprovedOrder });
}
