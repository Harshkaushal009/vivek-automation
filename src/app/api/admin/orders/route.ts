import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { supaDb } from "@/lib/supabaseDb";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const orders = await supaDb.getOrders();
  return NextResponse.json({ orders });
}
