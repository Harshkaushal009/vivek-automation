import { NextResponse } from "next/server";
import { z } from "zod";
import { generateId, generateReferralCode } from "@/lib/utils";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supaDb } from "@/lib/supabaseDb";

const signupSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().min(7).max(20).optional().default(""),
  password: z.string().min(6).max(100),
  referralCode: z.string().max(40).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill all required fields (password min 6 characters)." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existingProfile = await supaDb.getProfileByEmail(email);
    if (existingProfile) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const sbAdmin = getSupabaseAdmin();
    const { data: createdAuth, error: createErr } =
      await sbAdmin.auth.admin.createUser({
        email,
        password: parsed.data.password,
        email_confirm: true,
        user_metadata: {
          full_name: parsed.data.fullName.trim(),
          role: "user",
        },
      });

    if (createErr || !createdAuth.user) {
      return NextResponse.json(
        { error: createErr?.message || "Could not create account." },
        { status: 400 }
      );
    }

    const refCodes = await supaDb.getReferralCodes();
    const rawRef = parsed.data.referralCode.trim().toUpperCase();
    let validReferredBy: string | null = null;
    if (rawRef) {
      const exists = refCodes.find((r) => r.code === rawRef && r.isActive);
      if (exists) validReferredBy = exists.code;
    }

    let personalCode = generateReferralCode(parsed.data.fullName);
    let attempts = 0;
    while (refCodes.some((r) => r.code === personalCode) && attempts < 10) {
      personalCode = generateReferralCode(parsed.data.fullName);
      attempts++;
    }

    const now = new Date().toISOString();
    const profileId = generateId("usr");
    const profile = await supaDb.upsertProfile({
      id: profileId,
      authUserId: createdAuth.user.id,
      email,
      fullName: parsed.data.fullName.trim(),
      phone: parsed.data.phone.trim(),
      role: "user",
      referralCode: personalCode,
      referredByCode: validReferredBy,
      rewardBalance: 0,
      createdAt: now,
    });

    await supaDb.createReferralCode({
      id: generateId("ref"),
      code: personalCode,
      ownerUserId: profile.id,
      label: `${profile.fullName}'s Referral`,
      customDiscountType: null,
      customDiscountValue: null,
      customRewardType: null,
      customRewardValue: null,
      maxUses: null,
      usedCount: 0,
      isActive: true,
      createdAt: now,
    });

    // Sign in so session cookie is set immediately
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signInWithPassword({
      email,
      password: parsed.data.password,
    });

    const { authUserId: _ignore, ...safe } = profile;
    return NextResponse.json({ user: safe }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
