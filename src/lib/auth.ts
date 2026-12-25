import { createSupabaseServerClient } from "./supabase/server";
import { supaDb } from "./supabaseDb";
import type { PublicUser } from "./types";

export async function getCurrentUser(): Promise<PublicUser | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    let profile = await supaDb.getProfileByAuthUserId(user.id);
    if (!profile && user.email) {
      profile = await supaDb.getProfileByEmail(user.email);
      if (profile && !profile.authUserId) {
        profile = await supaDb.upsertProfile({
          ...profile,
          authUserId: user.id,
        });
      }
    }
    if (!profile) return null;

    const { authUserId: _ignore, ...safe } = profile;
    return safe;
  } catch {
    return null;
  }
}

export async function userHasApprovedOrder(user: PublicUser): Promise<boolean> {
  if (user.role === "admin") return true;
  return supaDb.hasApprovedOrder(user.id, user.email);
}
