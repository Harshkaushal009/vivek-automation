import { supaDb } from "@/lib/supabaseDb";
import { AnnouncementBar, SiteHeader } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StickyOfferBar } from "@/components/StickyOfferBar";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import {
  CouponCountdown,
  HeroSection,
  ProofAndCurve,
} from "@/components/landing/HeroAndProof";
import { SystemAndOffer } from "@/components/landing/SystemAndOffer";
import { SocialProofAndFaq } from "@/components/landing/SocialProofAndFaq";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await supaDb.getSettings();
  const { basePrice, mrpPrice } = settings.pricing;

  return (
    <div className="min-h-screen bg-[#070708] text-white">
      <ScrollProgressBar />
      <AnnouncementBar />
      <SiteHeader />
      <main>
        <HeroSection basePrice={basePrice} mrpPrice={mrpPrice} />
        <CouponCountdown couponCode="LIMITED10" />
        <ProofAndCurve basePrice={basePrice} />
        <SystemAndOffer basePrice={basePrice} mrpPrice={mrpPrice} />
        <SocialProofAndFaq basePrice={basePrice} />
      </main>
      <Footer />
      <StickyOfferBar basePrice={basePrice} mrpPrice={mrpPrice} />
    </div>
  );
}
