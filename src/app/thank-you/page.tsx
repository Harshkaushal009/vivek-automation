import Link from "next/link";
import {
  CheckCircle2,
  LayoutDashboard,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import { supaDb } from "@/lib/supabaseDb";
import { buildWhatsAppLink, formatINR } from "@/lib/payments";
import { AnnouncementBar, SiteHeader } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{
    order?: string;
    amount?: string;
    utr?: string;
    email?: string;
  }>;
}) {
  const [params, settings] = await Promise.all([
    searchParams,
    supaDb.getSettings(),
  ]);
  const order = params.order || "VA-ORDER";
  const amount = Number(params.amount || settings.pricing.basePrice);
  const utr = params.utr || "";
  const email = params.email || "";

  const waMessage = `Hi Vivek Automates! I just placed order ${order} for ${formatINR(
    amount
  )}.\nUTR / Ref ID: ${utr}\nEmail: ${email}\nPlease approve my order to unlock portal downloads.`;

  return (
    <div className="min-h-screen bg-[#070708] text-white flex flex-col">
      <AnnouncementBar />
      <SiteHeader />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-16">
        <div className="card-glass rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9 text-[#00D084]" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#00D084] mb-2">
              Order Submitted
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Thank you! We received your payment details.
            </h1>
            <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
              Your order is marked as{" "}
              <strong className="text-amber-300">Pending Verification</strong>.
              Once the admin verifies your UTR, all downloadable docs &amp; future
              updates unlock automatically in your User Dashboard.
            </p>
          </div>

          <div className="rounded-2xl bg-black/50 border border-white/10 p-5 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-400">Order Number</span>
              <span className="font-mono font-bold text-white">{order}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Amount Paid</span>
              <span className="font-bold text-[#00D084]">
                {formatINR(amount)}
              </span>
            </div>
            {utr && (
              <div className="flex justify-between">
                <span className="text-zinc-400">UTR / Reference</span>
                <span className="font-mono text-[#FDA256]">{utr}</span>
              </div>
            )}
            {email && (
              <div className="flex justify-between">
                <span className="text-zinc-400">Email</span>
                <span className="text-zinc-200">{email}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <a
              href={buildWhatsAppLink(settings.upi.whatsappNumber, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#00D084] hover:bg-emerald-400 text-black font-bold text-sm px-6 py-3 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Confirm on WhatsApp (Faster)
            </a>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-sm px-6 py-3 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Create Portal Account
            </Link>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Already have an account?
            Go to Dashboard
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
