# Vivek Automates — AI Reel System

Complete digital package-selling website with:
- **High-converting dark/orange landing page** built with **Next.js (App Router) + Tailwind CSS + Framer Motion**
- **2-step checkout** with **Free Direct UPI QR + mobile deep-link + UTR verification**
- **Local JSON database** (`data/*.json`) — zero external database setup required!
- **Local root file storage** (`uploads/`) — admin uploads downloadable files directly into `uploads/`, and approved users download the latest version from `/dashboard`
- **Two roles (`admin` & `user`)** with secure salted `scrypt` password hashing & signed `HttpOnly` session cookies
- **Admin-managed Coupon System** (`%` or flat `₹`, min order, cap, max uses, expiry) — validated server-side
- **Admin-managed Referral Program** (auto-generated user referral codes, custom admin-created codes, configurable discounts, rewards, and coupon stacking toggle)

## Quick Start
```bash
npm install
npm run dev
```
Open http://localhost:3000

## Default Seeded Accounts & Codes
On first run, `data/` and `uploads/` are automatically created and seeded:
- **Admin Login:** `admin@vivekautomates.com` / `VivekAdmin@2026` *(change in `.env.local`)*
- **Sample Coupons:** `LIMITED10` (10% off), `LAUNCH100` (₹100 off ₹499+)
- **Sample Referral Codes:** `VIVEK-VIP` (global default ₹50 off), `FRIEND50` (override ₹75 off)
- **Starter Docs:** Stored inside root `uploads/` and ready to replace/update from `/admin/docs`

## Key Routes
- `/` — Landing page
- `/checkout` — 2-step checkout with coupon, referral, purple order bump & Free UPI QR
- `/thank-you` — Order confirmation & 1-tap WhatsApp verification button
- `/login` & `/signup` — User & Admin authentication
- `/dashboard` — User portal (latest updated downloads, orders, referral link & rewards)
- `/admin` — Overview KPIs
- `/admin/docs` — Upload docs / publish new versions to root `uploads/`
- `/admin/orders` — Verify UPI UTRs & 1-click approve/reject
- `/admin/coupons` — Create, toggle & delete coupon codes
- `/admin/referrals` — Configure global referral rules, pricing, UPI ID & custom referral codes
