import { getSupabaseAdmin } from "./supabase/admin";
import type {
  AppSettings,
  ContactRecord,
  CouponRecord,
  DocumentRecord,
  OrderRecord,
  PublicUser,
  ReferralCodeRecord,
  ReferralUsageRecord,
} from "./types";

export const STORAGE_BUCKET = "package-docs";

export function getDefaultSettings(): AppSettings {
  return {
    pricing: {
      basePrice: 499,
      mrpPrice: 2499,
      orderBumpEnabled: true,
      orderBumpTitle: "Instagram Auto-Posting Setup",
      orderBumpPrice: 199,
      orderBumpMrp: 999,
      orderBumpDescription:
        "Add our ready-to-use scheduling workflow & caption automation templates for just ₹199.",
    },
    referralProgram: {
      enabled: true,
      discountType: "flat",
      discountValue: 50,
      referrerRewardType: "flat",
      referrerRewardValue: 50,
      allowCouponStack: true,
    },
    upi: {
      upiId: process.env.NEXT_PUBLIC_UPI_ID || "vivekautomates@upi",
      payeeName: process.env.NEXT_PUBLIC_UPI_NAME || "Vivek Automates",
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918626943645",
      supportEmail:
        process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "kaushalharsh2003@gmail.com",
    },
  };
}

// --- Mappers ---
function mapProfile(r: Record<string, any>): PublicUser & { authUserId: string | null } {
  return {
    id: r.id,
    authUserId: r.auth_user_id || null,
    email: r.email,
    fullName: r.full_name,
    phone: r.phone || "",
    role: r.role === "admin" ? "admin" : "user",
    referralCode: r.referral_code,
    referredByCode: r.referred_by_code || null,
    rewardBalance: Number(r.reward_balance || 0),
    createdAt: r.created_at,
  };
}

function mapDoc(r: Record<string, any>): DocumentRecord {
  return {
    id: r.id,
    title: r.title,
    description: r.description || "",
    category: r.category || "Core System",
    version: r.version || "v1.0",
    changelog: r.changelog || "",
    storedFileName: r.stored_file_name,
    originalFileName: r.original_file_name,
    fileSize: Number(r.file_size || 0),
    mimeType: r.mime_type || "application/octet-stream",
    isLatest: Boolean(r.is_latest),
    isActive: Boolean(r.is_active),
    uploadedBy: r.uploaded_by || "",
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function mapCoupon(r: Record<string, any>): CouponRecord {
  return {
    id: r.id,
    code: r.code,
    description: r.description || "",
    discountType: r.discount_type === "percent" ? "percent" : "flat",
    discountValue: Number(r.discount_value || 0),
    minOrderAmount: Number(r.min_order_amount || 0),
    maxDiscountAmount:
      r.max_discount_amount != null ? Number(r.max_discount_amount) : null,
    maxUses: r.max_uses != null ? Number(r.max_uses) : null,
    usedCount: Number(r.used_count || 0),
    expiresAt: r.expires_at || null,
    isActive: Boolean(r.is_active),
    createdAt: r.created_at,
  };
}

function mapRefCode(r: Record<string, any>): ReferralCodeRecord {
  return {
    id: r.id,
    code: r.code,
    ownerUserId: r.owner_user_id || null,
    label: r.label || "",
    customDiscountType: r.custom_discount_type || null,
    customDiscountValue:
      r.custom_discount_value != null ? Number(r.custom_discount_value) : null,
    customRewardType: r.custom_reward_type || null,
    customRewardValue:
      r.custom_reward_value != null ? Number(r.custom_reward_value) : null,
    maxUses: r.max_uses != null ? Number(r.max_uses) : null,
    usedCount: Number(r.used_count || 0),
    isActive: Boolean(r.is_active),
    createdAt: r.created_at,
  };
}

function mapOrder(r: Record<string, any>): OrderRecord {
  return {
    id: r.id,
    orderNumber: r.order_number,
    userId: r.user_id || null,
    customerName: r.customer_name,
    customerEmail: r.customer_email,
    customerPhone: r.customer_phone,
    includeOrderBump: Boolean(r.include_order_bump),
    baseAmount: Number(r.base_amount || 0),
    bumpAmount: Number(r.bump_amount || 0),
    subtotal: Number(r.subtotal || 0),
    couponCode: r.coupon_code || null,
    couponDiscount: Number(r.coupon_discount || 0),
    referralCode: r.referral_code || null,
    referralDiscount: Number(r.referral_discount || 0),
    totalDiscount: Number(r.total_discount || 0),
    finalAmount: Number(r.final_amount || 0),
    paymentMethod: r.payment_method === "razorpay" ? "razorpay" : "upi",
    utrNumber: r.utr_number,
    status:
      r.status === "approved" || r.status === "rejected" ? r.status : "pending",
    adminNote: r.admin_note || "",
    createdAt: r.created_at,
    approvedAt: r.approved_at || null,
  };
}

function mapReferralUsage(r: Record<string, any>): ReferralUsageRecord {
  return {
    id: r.id,
    referralCode: r.referral_code,
    referrerUserId: r.referrer_user_id || null,
    referredUserId: r.referred_user_id || null,
    referredEmail: r.referred_email,
    orderId: r.order_id,
    orderNumber: r.order_number,
    discountGiven: Number(r.discount_given || 0),
    rewardAmount: Number(r.reward_amount || 0),
    status:
      r.status === "approved" || r.status === "paid" ? r.status : "pending",
    createdAt: r.created_at,
  };
}

function mapContact(r: Record<string, any>): ContactRecord {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone || "",
    subject: r.subject,
    message: r.message,
    createdAt: r.created_at,
  };
}

export const supaDb = {
  async getSettings(): Promise<AppSettings> {
    const sb = getSupabaseAdmin();
    const { data } = await sb
      .from("app_settings")
      .select("value")
      .eq("key", "global")
      .maybeSingle();
    if (!data?.value) return getDefaultSettings();
    return data.value as AppSettings;
  },

  async saveSettings(settings: AppSettings): Promise<AppSettings> {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("app_settings").upsert(
      {
        key: "global",
        value: settings,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    if (error) throw error;
    return settings;
  },

  async getProfiles() {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapProfile);
  },

  async getProfileByAuthUserId(authUserId: string) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("profiles")
      .select("*")
      .eq("auth_user_id", authUserId)
      .maybeSingle();
    if (error) throw error;
    return data ? mapProfile(data) : null;
  },

  async getProfileByEmail(email: string) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("profiles")
      .select("*")
      .ilike("email", email.trim())
      .maybeSingle();
    if (error) throw error;
    return data ? mapProfile(data) : null;
  },

  async getProfileById(id: string) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? mapProfile(data) : null;
  },

  async upsertProfile(row: {
    id: string;
    authUserId: string | null;
    email: string;
    fullName: string;
    phone: string;
    role: "admin" | "user";
    referralCode: string;
    referredByCode: string | null;
    rewardBalance: number;
    createdAt?: string;
  }) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("profiles")
      .upsert(
        {
          id: row.id,
          auth_user_id: row.authUserId,
          email: row.email.toLowerCase(),
          full_name: row.fullName,
          phone: row.phone,
          role: row.role,
          referral_code: row.referralCode,
          referred_by_code: row.referredByCode,
          reward_balance: row.rewardBalance,
          created_at: row.createdAt || new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select("*")
      .single();
    if (error) throw error;
    return mapProfile(data);
  },

  async incrementRewardBalance(profileId: string, delta: number) {
    const sb = getSupabaseAdmin();
    const profile = await this.getProfileById(profileId);
    if (!profile) return;
    const { error } = await sb
      .from("profiles")
      .update({ reward_balance: profile.rewardBalance + delta })
      .eq("id", profileId);
    if (error) throw error;
  },

  // --- Documents ---
  async getDocuments(activeOnly = false): Promise<DocumentRecord[]> {
    const sb = getSupabaseAdmin();
    let q = sb
      .from("documents")
      .select("*")
      .order("updated_at", { ascending: false });
    if (activeOnly) q = q.eq("is_active", true);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []).map(mapDoc);
  },

  async getDocumentById(id: string): Promise<DocumentRecord | null> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("documents")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? mapDoc(data) : null;
  },

  async createDocument(doc: DocumentRecord, fileBuffer: Buffer) {
    const sb = getSupabaseAdmin();
    const { error: upErr } = await sb.storage
      .from(STORAGE_BUCKET)
      .upload(doc.storedFileName, fileBuffer, {
        contentType: doc.mimeType || "application/octet-stream",
        upsert: true,
      });
    if (upErr) throw upErr;

    const { data, error } = await sb
      .from("documents")
      .insert({
        id: doc.id,
        title: doc.title,
        description: doc.description,
        category: doc.category,
        version: doc.version,
        changelog: doc.changelog,
        stored_file_name: doc.storedFileName,
        original_file_name: doc.originalFileName,
        file_size: doc.fileSize,
        mime_type: doc.mimeType,
        is_latest: doc.isLatest,
        is_active: doc.isActive,
        uploaded_by: doc.uploadedBy,
        created_at: doc.createdAt,
        updated_at: doc.updatedAt,
      })
      .select("*")
      .single();
    if (error) throw error;
    return mapDoc(data);
  },

  async archivePreviousVersions(title: string, replacePrevious: boolean) {
    const sb = getSupabaseAdmin();
    const updateFields: Record<string, any> = { is_latest: false };
    if (replacePrevious) updateFields.is_active = false;
    const { error } = await sb
      .from("documents")
      .update(updateFields)
      .ilike("title", title.trim());
    if (error) throw error;
  },

  async updateDocument(
    id: string,
    patch: Partial<{
      isActive: boolean;
      title: string;
      description: string;
      version: string;
      changelog: string;
      category: string;
    }>
  ) {
    const sb = getSupabaseAdmin();
    const fields: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (typeof patch.isActive === "boolean") fields.is_active = patch.isActive;
    if (typeof patch.title === "string") fields.title = patch.title;
    if (typeof patch.description === "string") fields.description = patch.description;
    if (typeof patch.version === "string") fields.version = patch.version;
    if (typeof patch.changelog === "string") fields.changelog = patch.changelog;
    if (typeof patch.category === "string") fields.category = patch.category;

    const { data, error } = await sb
      .from("documents")
      .update(fields)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapDoc(data);
  },

  async deleteDocument(id: string) {
    const sb = getSupabaseAdmin();
    const existing = await this.getDocumentById(id);
    if (!existing) return null;

    await sb.storage.from(STORAGE_BUCKET).remove([existing.storedFileName]);
    const { error } = await sb.from("documents").delete().eq("id", id);
    if (error) throw error;
    return existing;
  },

  async createSignedDownloadUrl(storedFileName: string, expiresInSeconds = 60) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(storedFileName, expiresInSeconds);
    if (error) throw error;
    return data.signedUrl;
  },

  async downloadFileBuffer(storedFileName: string) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb.storage
      .from(STORAGE_BUCKET)
      .download(storedFileName);
    if (error) throw error;
    const arrayBuffer = await data.arrayBuffer();
    return Buffer.from(arrayBuffer);
  },

  // --- Coupons ---
  async getCoupons(): Promise<CouponRecord[]> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapCoupon);
  },

  async getCouponByCode(code: string): Promise<CouponRecord | null> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("coupons")
      .select("*")
      .eq("code", code.trim().toUpperCase())
      .maybeSingle();
    if (error) throw error;
    return data ? mapCoupon(data) : null;
  },

  async createCoupon(c: CouponRecord) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("coupons")
      .insert({
        id: c.id,
        code: c.code,
        description: c.description,
        discount_type: c.discountType,
        discount_value: c.discountValue,
        min_order_amount: c.minOrderAmount,
        max_discount_amount: c.maxDiscountAmount,
        max_uses: c.maxUses,
        used_count: c.usedCount,
        expires_at: c.expiresAt,
        is_active: c.isActive,
        created_at: c.createdAt,
      })
      .select("*")
      .single();
    if (error) throw error;
    return mapCoupon(data);
  },

  async updateCoupon(id: string, patch: { isActive?: boolean; description?: string }) {
    const sb = getSupabaseAdmin();
    const fields: Record<string, any> = {};
    if (typeof patch.isActive === "boolean") fields.is_active = patch.isActive;
    if (typeof patch.description === "string") fields.description = patch.description;
    const { data, error } = await sb
      .from("coupons")
      .update(fields)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapCoupon(data);
  },

  async incrementCouponUsage(code: string) {
    const c = await this.getCouponByCode(code);
    if (!c) return;
    const sb = getSupabaseAdmin();
    await sb
      .from("coupons")
      .update({ used_count: c.usedCount + 1 })
      .eq("id", c.id);
  },

  async deleteCoupon(id: string) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("coupons").delete().eq("id", id);
    if (error) throw error;
  },

  // --- Referral Codes ---
  async getReferralCodes(): Promise<ReferralCodeRecord[]> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("referral_codes")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapRefCode);
  },

  async getReferralCodeByCode(code: string): Promise<ReferralCodeRecord | null> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("referral_codes")
      .select("*")
      .eq("code", code.trim().toUpperCase())
      .maybeSingle();
    if (error) throw error;
    return data ? mapRefCode(data) : null;
  },

  async createReferralCode(r: ReferralCodeRecord) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("referral_codes")
      .insert({
        id: r.id,
        code: r.code,
        owner_user_id: r.ownerUserId,
        label: r.label,
        custom_discount_type: r.customDiscountType,
        custom_discount_value: r.customDiscountValue,
        custom_reward_type: r.customRewardType,
        custom_reward_value: r.customRewardValue,
        max_uses: r.maxUses,
        used_count: r.usedCount,
        is_active: r.isActive,
        created_at: r.createdAt,
      })
      .select("*")
      .single();
    if (error) throw error;
    return mapRefCode(data);
  },

  async updateReferralCode(id: string, isActive: boolean) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("referral_codes")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapRefCode(data);
  },

  async incrementReferralCodeUsage(code: string) {
    const r = await this.getReferralCodeByCode(code);
    if (!r) return;
    const sb = getSupabaseAdmin();
    await sb
      .from("referral_codes")
      .update({ used_count: r.usedCount + 1 })
      .eq("id", r.id);
  },

  async deleteReferralCode(id: string) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("referral_codes").delete().eq("id", id);
    if (error) throw error;
  },

  // --- Orders ---
  async getOrders(): Promise<OrderRecord[]> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapOrder);
  },

  async getOrderById(id: string): Promise<OrderRecord | null> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? mapOrder(data) : null;
  },

  async getOrdersForUser(userId: string, email: string): Promise<OrderRecord[]> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .or(`user_id.eq.${userId},customer_email.ilike.${email}`)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapOrder);
  },

  async hasApprovedOrder(userId: string, email: string): Promise<boolean> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("orders")
      .select("id")
      .eq("status", "approved")
      .or(`user_id.eq.${userId},customer_email.ilike.${email}`)
      .limit(1);
    if (error) throw error;
    return (data || []).length > 0;
  },

  async createOrder(o: OrderRecord) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("orders")
      .insert({
        id: o.id,
        order_number: o.orderNumber,
        user_id: o.userId,
        customer_name: o.customerName,
        customer_email: o.customerEmail.toLowerCase(),
        customer_phone: o.customerPhone,
        include_order_bump: o.includeOrderBump,
        base_amount: o.baseAmount,
        bump_amount: o.bumpAmount,
        subtotal: o.subtotal,
        coupon_code: o.couponCode,
        coupon_discount: o.couponDiscount,
        referral_code: o.referralCode,
        referral_discount: o.referralDiscount,
        total_discount: o.totalDiscount,
        final_amount: o.finalAmount,
        payment_method: o.paymentMethod,
        utr_number: o.utrNumber,
        status: o.status,
        admin_note: o.adminNote,
        created_at: o.createdAt,
        approved_at: o.approvedAt,
      })
      .select("*")
      .single();
    if (error) throw error;
    return mapOrder(data);
  },

  async updateOrder(
    id: string,
    patch: {
      status?: "pending" | "approved" | "rejected";
      adminNote?: string;
      userId?: string | null;
      approvedAt?: string | null;
    }
  ) {
    const sb = getSupabaseAdmin();
    const fields: Record<string, any> = {};
    if (patch.status) fields.status = patch.status;
    if (typeof patch.adminNote === "string") fields.admin_note = patch.adminNote;
    if (patch.userId !== undefined) fields.user_id = patch.userId;
    if (patch.approvedAt !== undefined) fields.approved_at = patch.approvedAt;

    const { data, error } = await sb
      .from("orders")
      .update(fields)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    return mapOrder(data);
  },

  // --- Referral Usages ---
  async getReferralUsages(): Promise<ReferralUsageRecord[]> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("referral_usages")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapReferralUsage);
  },

  async getReferralUsagesForUser(
    referralCode: string,
    userId: string
  ): Promise<ReferralUsageRecord[]> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("referral_usages")
      .select("*")
      .or(`referral_code.eq.${referralCode},referrer_user_id.eq.${userId}`)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapReferralUsage);
  },

  async createReferralUsage(u: ReferralUsageRecord) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("referral_usages")
      .insert({
        id: u.id,
        referral_code: u.referralCode,
        referrer_user_id: u.referrerUserId,
        referred_user_id: u.referredUserId,
        referred_email: u.referredEmail.toLowerCase(),
        order_id: u.orderId,
        order_number: u.orderNumber,
        discount_given: u.discountGiven,
        reward_amount: u.rewardAmount,
        status: u.status,
        created_at: u.createdAt,
      })
      .select("*")
      .single();
    if (error) throw error;
    return mapReferralUsage(data);
  },

  async getReferralUsageByOrderId(orderId: string) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("referral_usages")
      .select("*")
      .eq("order_id", orderId)
      .maybeSingle();
    if (error) throw error;
    return data ? mapReferralUsage(data) : null;
  },

  async updateReferralUsageStatus(
    id: string,
    status: "pending" | "approved" | "paid"
  ) {
    const sb = getSupabaseAdmin();
    const { error } = await sb
      .from("referral_usages")
      .update({ status })
      .eq("id", id);
    if (error) throw error;
  },

  // --- Contacts ---
  async getContacts(): Promise<ContactRecord[]> {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapContact);
  },

  async createContact(c: ContactRecord) {
    const sb = getSupabaseAdmin();
    const { error } = await sb.from("contacts").insert({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      subject: c.subject,
      message: c.message,
      created_at: c.createdAt,
    });
    if (error) throw error;
  },
};
