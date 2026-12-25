import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { supaDb } from "@/lib/supabaseDb";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const action = body.action as "approve" | "reject";
    const adminNote =
      typeof body.adminNote === "string" ? body.adminNote.trim() : undefined;

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    const order = await supaDb.getOrderById(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const wasAlreadyApproved = order.status === "approved";
    const patch: {
      status: "approved" | "rejected";
      adminNote?: string;
      userId?: string | null;
      approvedAt?: string | null;
    } = {
      status: action === "approve" ? "approved" : "rejected",
      adminNote,
    };

    if (action === "approve" && !wasAlreadyApproved) {
      patch.approvedAt = new Date().toISOString();

      if (!order.userId) {
        const matched = await supaDb.getProfileByEmail(order.customerEmail);
        if (matched) {
          patch.userId = matched.id;
        }
      }

      if (order.couponCode) {
        await supaDb.incrementCouponUsage(order.couponCode);
      }

      if (order.referralCode) {
        await supaDb.incrementReferralCodeUsage(order.referralCode);
        const usage = await supaDb.getReferralUsageByOrderId(order.id);
        if (usage && usage.status === "pending") {
          await supaDb.updateReferralUsageStatus(usage.id, "approved");
          if (usage.referrerUserId && usage.rewardAmount > 0) {
            await supaDb.incrementRewardBalance(
              usage.referrerUserId,
              usage.rewardAmount
            );
          }
        }
      }
    }

    const updated = await supaDb.updateOrder(id, patch);
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}
