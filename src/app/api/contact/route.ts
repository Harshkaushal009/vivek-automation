import { NextResponse } from "next/server";
import { z } from "zod";
import { generateId } from "@/lib/utils";
import { supaDb } from "@/lib/supabaseDb";

const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().max(20).optional().default(""),
  subject: z.string().min(2).max(120),
  message: z.string().min(5).max(2000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill out all fields cleanly." },
        { status: 400 }
      );
    }

    await supaDb.createContact({
      id: generateId("msg"),
      name: parsed.data.name.trim(),
      email: parsed.data.email.trim().toLowerCase(),
      phone: parsed.data.phone.trim(),
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to save message." },
      { status: 500 }
    );
  }
}
