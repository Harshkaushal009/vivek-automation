import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supaDb } from "@/lib/supabaseDb";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    let profile = await supaDb.getProfileByAuthUserId(data.user.id);
    if (!profile) {
      profile = await supaDb.getProfileByEmail(email);
      if (profile) {
        profile = await supaDb.upsertProfile({
          ...profile,
          authUserId: data.user.id,
        });
      }
    }

    if (!profile) {
      return NextResponse.json(
        { error: "User profile not found in Supabase." },
        { status: 404 }
      );
    }

    const { authUserId: _ignore, ...safe } = profile;
    return NextResponse.json({ user: safe });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
