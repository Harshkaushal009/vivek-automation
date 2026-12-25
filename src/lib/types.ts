export type UserRole = "admin" | "user";

export interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  passwordHash: string;
  passwordSalt: string;
  referralCode: string;
  referredByCode: string | null;
  rewardBalance: number;
  createdAt: string;
}

export type PublicUser = Omit<UserRecord, "passwordHash" | "passwordSalt">;

export interface DocumentRecord {
  id: string;
  title: string;
  description: string;
  category: string;
  version: string;
  changelog: string;
  storedFileName: string;
  originalFileName: string;
  fileSize: number;
  mimeType: string;
  isLatest: boolean;
  isActive: boolean;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type DiscountType = "percent" | "flat";

export interface CouponRecord {
  id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface ReferralCodeRecord {
  id: string;
  code: string;
  ownerUserId: string | null;
  label: string;
  customDiscountType: DiscountType | null;
  customDiscountValue: number | null;
  customRewardType: DiscountType | null;
  customRewardValue: number | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export type OrderStatus = "pending" | "approved" | "rejected";

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  includeOrderBump: boolean;
  baseAmount: number;
  bumpAmount: number;
  subtotal: number;
  couponCode: string | null;
  couponDiscount: number;
  referralCode: string | null;
  referralDiscount: number;
  totalDiscount: number;
  finalAmount: number;
  paymentMethod: "upi" | "razorpay";
  utrNumber: string;
  status: OrderStatus;
  adminNote: string;
  createdAt: string;
  approvedAt: string | null;
}

export interface ReferralUsageRecord {
  id: string;
  referralCode: string;
  referrerUserId: string | null;
  referredUserId: string | null;
  referredEmail: string;
  orderId: string;
  orderNumber: string;
  discountGiven: number;
  rewardAmount: number;
  status: "pending" | "approved" | "paid";
  createdAt: string;
}

export interface ContactRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface AppSettings {
  pricing: {
    basePrice: number;
    mrpPrice: number;
    orderBumpEnabled: boolean;
    orderBumpTitle: string;
    orderBumpPrice: number;
    orderBumpMrp: number;
    orderBumpDescription: string;
  };
  referralProgram: {
    enabled: boolean;
    discountType: DiscountType;
    discountValue: number;
    referrerRewardType: DiscountType;
    referrerRewardValue: number;
    allowCouponStack: boolean;
  };
  upi: {
    upiId: string;
    payeeName: string;
    whatsappNumber: string;
    supportEmail: string;
  };
}

export interface PricingBreakdown {
  baseAmount: number;
  bumpAmount: number;
  subtotal: number;
  couponCode: string | null;
  couponDiscount: number;
  couponError: string | null;
  referralCode: string | null;
  referralDiscount: number;
  referralError: string | null;
  referralRewardPreview: number;
  allowCouponStack: boolean;
  appliedRuleNote: string | null;
  totalDiscount: number;
  finalAmount: number;
}
