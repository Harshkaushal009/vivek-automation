import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function readJson(fileName, fallback) {
  const full = path.join(process.cwd(), "data", fileName);
  if (!fs.existsSync(full)) return fallback;
  const raw = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "").trim();
  if (!raw) return fallback;
  return JSON.parse(raw);
}

async function main() {
  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const adminPassword = process.env.ADMIN_PASSWORD || "VivekAdmin@2026";
  const defaultMigratedUserPassword =
    process.env.MIGRATED_USER_PASSWORD || "VivekUser@2026";

  console.log("1. Migrating users -> Supabase Auth + public.profiles...");
  const users = readJson("users.json", []);
  const { data: existingAuthList, error: listErr } =
    await supabase.auth.admin.listUsers({ perPage: 200 });
  if (listErr) throw listErr;
  const existingByEmail = new Map(
    (existingAuthList.users || []).map((u) => [u.email?.toLowerCase(), u])
  );

  for (const u of users) {
    const email = u.email.toLowerCase();
    let authUser = existingByEmail.get(email);
    if (!authUser) {
      const pw = u.role === "admin" ? adminPassword : defaultMigratedUserPassword;
      const { data: created, error: createErr } =
        await supabase.auth.admin.createUser({
          email,
          password: pw,
          email_confirm: true,
          user_metadata: { full_name: u.fullName, role: u.role },
        });
      if (createErr) {
        console.error(`   Failed creating auth user ${email}:`, createErr.message);
        continue;
      }
      authUser = created.user;
    }

    const { error: profErr } = await supabase.from("profiles").upsert(
      {
        id: u.id,
        auth_user_id: authUser.id,
        email,
        full_name: u.fullName,
        phone: u.phone || "",
        role: u.role || "user",
        referral_code: u.referralCode,
        referred_by_code: u.referredByCode || null,
        reward_balance: Number(u.rewardBalance || 0),
        created_at: u.createdAt || new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (profErr) {
      console.error(`   Failed upserting profile ${email}:`, profErr.message);
    } else {
      console.log(`   ✓ ${email} (${u.role}) -> id=${u.id}`);
    }
  }

  console.log("2. Migrating settings.json -> public.app_settings...");
  const settings = readJson("settings.json", null);
  if (settings) {
    const { error } = await supabase.from("app_settings").upsert(
      {
        key: "global",
        value: settings,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    if (error) console.error("   Settings error:", error.message);
    else console.log("   ✓ settings migrated");
  }

  console.log("3. Migrating coupons.json -> public.coupons...");
  const coupons = readJson("coupons.json", []);
  for (const c of coupons) {
    const { error } = await supabase.from("coupons").upsert(
      {
        id: c.id,
        code: c.code,
        description: c.description || "",
        discount_type: c.discountType,
        discount_value: Number(c.discountValue),
        min_order_amount: Number(c.minOrderAmount || 0),
        max_discount_amount: c.maxDiscountAmount ?? null,
        max_uses: c.maxUses ?? null,
        used_count: Number(c.usedCount || 0),
        expires_at: c.expiresAt || null,
        is_active: Boolean(c.isActive),
        created_at: c.createdAt || new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (error) console.error(`   Coupon ${c.code} error:`, error.message);
    else console.log(`   ✓ coupon ${c.code}`);
  }

  console.log("4. Migrating referral_codes.json -> public.referral_codes...");
  const refCodes = readJson("referral_codes.json", []);
  for (const r of refCodes) {
    const { error } = await supabase.from("referral_codes").upsert(
      {
        id: r.id,
        code: r.code,
        owner_user_id: r.ownerUserId || null,
        label: r.label || "",
        custom_discount_type: r.customDiscountType || null,
        custom_discount_value: r.customDiscountValue ?? null,
        custom_reward_type: r.customRewardType || null,
        custom_reward_value: r.customRewardValue ?? null,
        max_uses: r.maxUses ?? null,
        used_count: Number(r.usedCount || 0),
        is_active: Boolean(r.isActive),
        created_at: r.createdAt || new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (error) console.error(`   Ref code ${r.code} error:`, error.message);
    else console.log(`   ✓ referral code ${r.code}`);
  }

  console.log("5. Migrating documents.json + uploads/ -> private bucket package-docs...");
  const docs = readJson("documents.json", []);
  for (const d of docs) {
    const localFile = path.join(process.cwd(), "uploads", d.storedFileName);
    if (fs.existsSync(localFile)) {
      const buf = fs.readFileSync(localFile);
      const { error: upErr } = await supabase.storage
        .from("package-docs")
        .upload(d.storedFileName, buf, {
          contentType: d.mimeType || "application/octet-stream",
          upsert: true,
        });
      if (upErr) console.error(`   Upload ${d.storedFileName} error:`, upErr.message);
      else console.log(`   ✓ uploaded ${d.storedFileName}`);
    } else {
      console.warn(`   ! missing local file: ${localFile}`);
    }

    const { error } = await supabase.from("documents").upsert(
      {
        id: d.id,
        title: d.title,
        description: d.description || "",
        category: d.category || "Core System",
        version: d.version || "v1.0",
        changelog: d.changelog || "",
        stored_file_name: d.storedFileName,
        original_file_name: d.originalFileName,
        file_size: Number(d.fileSize || 0),
        mime_type: d.mimeType || "application/octet-stream",
        is_latest: Boolean(d.isLatest),
        is_active: Boolean(d.isActive),
        uploaded_by: d.uploadedBy || "",
        created_at: d.createdAt || new Date().toISOString(),
        updated_at: d.updatedAt || new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (error) console.error(`   Doc ${d.id} error:`, error.message);
    else console.log(`   ✓ doc metadata ${d.title} (${d.version})`);
  }

  console.log("6. Migrating orders.json -> public.orders...");
  const orders = readJson("orders.json", []);
  for (const o of orders) {
    const { error } = await supabase.from("orders").upsert(
      {
        id: o.id,
        order_number: o.orderNumber,
        user_id: o.userId || null,
        customer_name: o.customerName,
        customer_email: o.customerEmail.toLowerCase(),
        customer_phone: o.customerPhone,
        include_order_bump: Boolean(o.includeOrderBump),
        base_amount: Number(o.baseAmount),
        bump_amount: Number(o.bumpAmount || 0),
        subtotal: Number(o.subtotal),
        coupon_code: o.couponCode || null,
        coupon_discount: Number(o.couponDiscount || 0),
        referral_code: o.referralCode || null,
        referral_discount: Number(o.referralDiscount || 0),
        total_discount: Number(o.totalDiscount || 0),
        final_amount: Number(o.finalAmount),
        payment_method: o.paymentMethod || "upi",
        utr_number: o.utrNumber,
        status: o.status || "pending",
        admin_note: o.adminNote || "",
        created_at: o.createdAt || new Date().toISOString(),
        approved_at: o.approvedAt || null,
      },
      { onConflict: "id" }
    );
    if (error) console.error(`   Order ${o.orderNumber} error:`, error.message);
    else console.log(`   ✓ order ${o.orderNumber}`);
  }

  console.log("7. Migrating referrals.json -> public.referral_usages...");
  const referrals = readJson("referrals.json", []);
  for (const r of referrals) {
    const { error } = await supabase.from("referral_usages").upsert(
      {
        id: r.id,
        referral_code: r.referralCode,
        referrer_user_id: r.referrerUserId || null,
        referred_user_id: r.referredUserId || null,
        referred_email: r.referredEmail.toLowerCase(),
        order_id: r.orderId,
        order_number: r.orderNumber,
        discount_given: Number(r.discountGiven || 0),
        reward_amount: Number(r.rewardAmount || 0),
        status: r.status || "pending",
        created_at: r.createdAt || new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (error) console.error(`   Referral usage ${r.id} error:`, error.message);
    else console.log(`   ✓ referral usage ${r.id}`);
  }

  console.log("8. Migrating contacts.json -> public.contacts...");
  const contacts = readJson("contacts.json", []);
  for (const c of contacts) {
    const { error } = await supabase.from("contacts").upsert(
      {
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone || "",
        subject: c.subject,
        message: c.message,
        created_at: c.createdAt || new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (error) console.error(`   Contact ${c.id} error:`, error.message);
    else console.log(`   ✓ contact ${c.id}`);
  }

  console.log("\n✅ Migration complete!");
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
