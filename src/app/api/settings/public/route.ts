import { NextResponse } from "next/server";
import { supaDb } from "@/lib/supabaseDb";

export async function GET() {
  const settings = await supaDb.getSettings();
  return NextResponse.json(settings);
}
