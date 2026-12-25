-- Vivek Automates — Supabase PostgreSQL Schema
-- Run this entire script inside the Supabase SQL Editor (Project -> SQL Editor -> New Query)

-- 1. Profiles (linked 1:1 with auth.users, preserves legacy string IDs)
create table if not exists public.profiles (
  id text primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  email text unique not null,
  full_name text not null,
  phone text not null default '',
  role text not null default 'user' check (role in ('admin', 'user')),
  referral_code text unique not null,
  referred_by_code text,
  reward_balance integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. App Settings (pricing, referral rules, Free Direct UPI config)
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 3. Documents (versioned downloadable packages stored in private Supabase Storage)
create table if not exists public.documents (
  id text primary key,
  title text not null,
  description text not null default '',
  category text not null default 'Core System',
  version text not null default 'v1.0',
  changelog text not null default '',
  stored_file_name text not null,
  original_file_name text not null,
  file_size bigint not null default 0,
  mime_type text not null default 'application/octet-stream',
  is_latest boolean not null default true,
  is_active boolean not null default true,
  uploaded_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Coupons
create table if not exists public.coupons (
  id text primary key,
  code text unique not null,
  description text not null default '',
  discount_type text not null check (discount_type in ('percent', 'flat')),
  discount_value numeric not null check (discount_value > 0),
  min_order_amount numeric not null default 0,
  max_discount_amount numeric,
  max_uses integer,
  used_count integer not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Referral Codes
create table if not exists public.referral_codes (
  id text primary key,
  code text unique not null,
  owner_user_id text references public.profiles(id) on delete set null,
  label text not null default '',
  custom_discount_type text check (custom_discount_type in ('percent', 'flat')),
  custom_discount_value numeric,
  custom_reward_type text check (custom_reward_type in ('percent', 'flat')),
  custom_reward_value numeric,
  max_uses integer,
  used_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Orders
create table if not exists public.orders (
  id text primary key,
  order_number text unique not null,
  user_id text references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  include_order_bump boolean not null default false,
  base_amount numeric not null,
  bump_amount numeric not null default 0,
  subtotal numeric not null,
  coupon_code text,
  coupon_discount numeric not null default 0,
  referral_code text,
  referral_discount numeric not null default 0,
  total_discount numeric not null default 0,
  final_amount numeric not null,
  payment_method text not null default 'upi' check (payment_method in ('upi', 'razorpay')),
  utr_number text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

-- 7. Referral Usages / Conversions
create table if not exists public.referral_usages (
  id text primary key,
  referral_code text not null,
  referrer_user_id text references public.profiles(id) on delete set null,
  referred_user_id text references public.profiles(id) on delete set null,
  referred_email text not null,
  order_id text references public.orders(id) on delete cascade,
  order_number text not null,
  discount_given numeric not null default 0,
  reward_amount numeric not null default 0,
  status text not null default 'pending' check (status in ('pending', 'approved', 'paid')),
  created_at timestamptz not null default now()
);

-- 8. Contact Enquiries
create table if not exists public.contacts (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_email on public.orders(lower(customer_email));
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_documents_active on public.documents(is_active, updated_at desc);
create index if not exists idx_referral_usages_code on public.referral_usages(referral_code);
create index if not exists idx_referral_usages_order on public.referral_usages(order_id);

-- Private Storage Bucket for downloadable package docs
insert into storage.buckets (id, name, public)
values ('package-docs', 'package-docs', false)
on conflict (id) do nothing;

-- Enable Row Level Security (all server routes use service_role; direct anon access is locked down)
alter table public.profiles enable row level security;
alter table public.app_settings enable row level security;
alter table public.documents enable row level security;
alter table public.coupons enable row level security;
alter table public.referral_codes enable row level security;
alter table public.orders enable row level security;
alter table public.referral_usages enable row level security;
alter table public.contacts enable row level security;

-- Authenticated users can read only their own profile row
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = auth_user_id);
