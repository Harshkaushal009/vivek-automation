"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FolderUp,
  MessageSquareHeart,
  MessageSquareQuote,
  Sparkles,
  Star,
  X,
  ZoomIn,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function SocialProofAndFaq({ basePrice }: { basePrice: number }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedReviewIndex, setSelectedReviewIndex] = useState<number | null>(
    null
  );

  const reviews = SITE_CONFIG.whatsappReviews;
  const isLightboxOpen = selectedReviewIndex !== null;
  const activeReview =
    selectedReviewIndex !== null ? reviews[selectedReviewIndex] ?? null : null;

  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerIndexRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);

  const openLightbox = (index: number) => {
    lastTriggerIndexRef.current = index;
    setSelectedReviewIndex(index);
  };

  const closeLightbox = () => {
    setSelectedReviewIndex(null);
  };

  const goToPrevious = () => {
    setSelectedReviewIndex((prev) =>
      prev === null ? null : (prev - 1 + reviews.length) % reviews.length
    );
  };

  const goToNext = () => {
    setSelectedReviewIndex((prev) =>
      prev === null ? null : (prev + 1) % reviews.length
    );
  };

  // Lock body scroll while lightbox is open
  useEffect(() => {
    if (!isLightboxOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isLightboxOpen]);

  // Focus management: focus Close button on open, restore triggering thumbnail on close
  useEffect(() => {
    if (isLightboxOpen) {
      wasOpenRef.current = true;
      const raf = requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const triggerIdx = lastTriggerIndexRef.current;
      if (triggerIdx !== null) {
        triggerRefs.current[triggerIdx]?.focus();
      }
    }
  }, [isLightboxOpen]);

  // Keyboard navigation & focus trap: Escape to close, ArrowLeft / ArrowRight to cycle, Tab / Shift+Tab trap
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setSelectedReviewIndex(null);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSelectedReviewIndex((prev) =>
          prev === null ? null : (prev - 1 + reviews.length) % reviews.length
        );
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setSelectedReviewIndex((prev) =>
          prev === null ? null : (prev + 1) % reviews.length
        );
      } else if (e.key === "Tab") {
        const dialogEl = dialogRef.current;
        if (!dialogEl) return;
        const focusables = Array.from(
          dialogEl.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (!dialogEl.contains(active) || active === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (!dialogEl.contains(active) || active === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, reviews.length]);

  return (
    <>
      {/* Testimonials */}
      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
            What creators say
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Trusted by creators &amp; freelancers building faster with AI
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {SITE_CONFIG.testimonials.map((t) => (
            <div
              key={t.name}
              className="card-glass rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-0.5 text-amber-400 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-white/8 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6225] to-[#FDA256] text-black font-bold text-sm flex items-center justify-center">
                  {t.name[0]}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{t.name}</div>
                  <div className="text-xs text-zinc-400">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Real Creator WhatsApp Reviews */}
        <div className="mt-14 pt-10 border-t border-white/8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[#00D084] text-[11px] font-bold px-3 py-1 mb-2.5">
                <MessageSquareQuote className="w-3.5 h-3.5" />
                REAL CREATOR WHATSAPP REVIEWS
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Real Creator WhatsApp Reviews
              </h3>
              <p className="text-sm text-zinc-400 mt-1">
                Unfiltered WhatsApp feedback from creators using the AI Reel
                System. Tap any screenshot to zoom in.
              </p>
            </div>
            <span className="self-start sm:self-end text-xs text-zinc-400 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
              <ZoomIn className="w-3.5 h-3.5 text-[#FDA256]" />
              Click any chat to inspect
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {reviews.map((item, idx) => (
              <button
                key={item.id}
                ref={(el) => {
                  triggerRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => openLightbox(idx)}
                aria-label={`View WhatsApp review from ${item.senderName}`}
                className="group relative rounded-2xl border border-white/10 bg-[#101014] overflow-hidden text-left hover:border-orange-500/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6225] flex flex-col cursor-pointer"
              >
                <div className="relative w-full bg-[#0b141a] overflow-hidden border-b border-white/8">
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    width={item.width}
                    height={item.height}
                    className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute top-2.5 right-2.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-medium text-zinc-200 inline-flex items-center gap-1 opacity-90 group-hover:opacity-100 group-hover:border-orange-500/50 transition-all">
                    <ZoomIn className="w-3 h-3 text-[#FDA256]" />
                    <span>Zoom</span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white truncate">
                        {item.senderName}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[#FDA256] font-medium mt-0.5">
                      {item.senderRole}
                    </p>
                    <p className="text-xs text-zinc-300 mt-2 leading-relaxed line-clamp-2">
                      {item.highlight}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-white/6 flex items-center justify-between text-[11px] font-semibold text-zinc-400 group-hover:text-white transition-colors">
                    <span className="text-[#00D084]">Verified chat</span>
                    <span className="inline-flex items-center gap-1 text-[#FDA256]">
                      <ZoomIn className="w-3.5 h-3.5" />
                      Tap to zoom
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Highlight banner for auto-updates & referral */}
        <div className="mt-8 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <MessageSquareHeart className="w-5 h-5 text-violet-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-white text-sm sm:text-base">
                Share your referral code &amp; help friends save!
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300 mt-0.5">
                Sign up for a free account to unlock your personal referral link
                inside the User Portal and track rewards automatically.
              </p>
            </div>
          </div>
          <Link
            href="/signup"
            className="shrink-0 rounded-full bg-white text-black text-xs font-bold px-5 py-2.5 hover:bg-zinc-200 transition-colors"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* WhatsApp Review Lightbox Modal */}
      <AnimatePresence>
        {activeReview && selectedReviewIndex !== null && (
          <motion.div
            key="whatsapp-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
          >
            <motion.div
              ref={dialogRef}
              key="whatsapp-lightbox-dialog"
              role="dialog"
              aria-modal="true"
              aria-label={`WhatsApp review from ${activeReview.senderName}`}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full mx-4 max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111115] shadow-2xl"
            >
              {/* Modal Header */}
              <div className="shrink-0 px-4 py-3 border-b border-white/10 bg-[#15151a] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white truncate">
                      {activeReview.senderName}
                    </h4>
                    <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-[#00D084] shrink-0">
                      WhatsApp Review
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">
                    {activeReview.senderRole} · {activeReview.timestamp}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono text-zinc-400 px-2 py-1 rounded-md bg-white/[0.04] border border-white/10">
                    {selectedReviewIndex + 1} / {reviews.length}
                  </span>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={closeLightbox}
                    aria-label="Close screenshot preview"
                    className="w-8 h-8 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.14] text-zinc-200 hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6225] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Enlarged Image */}
              <div className="min-h-0 flex-1 flex flex-col items-center justify-center p-3 sm:p-4 bg-[#08090c]">
                <motion.img
                  key={activeReview.id}
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  src={activeReview.imageSrc}
                  alt={activeReview.imageAlt}
                  width={activeReview.width}
                  height={activeReview.height}
                  className="min-h-0 flex-1 max-h-[65vh] sm:max-h-[72vh] w-auto max-w-full mx-auto object-contain rounded-xl"
                />
              </div>

              {/* Modal Footer & Navigation */}
              <div className="shrink-0 px-4 py-3 border-t border-white/10 bg-[#15151a] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">
                  {activeReview.highlight}
                </p>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={goToPrevious}
                    aria-label="Previous screenshot"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6225] cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Next screenshot"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6225] cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3-Step Onboarding */}
      <section className="py-16 px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
            How it works
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            From checkout to your first reel in 3 simple steps
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              step: "01",
              icon: Download,
              title: "Download from User Portal",
              time: "Instant after approval",
              desc: "Always grab the latest version of every document and template from your dashboard.",
            },
            {
              step: "02",
              icon: FolderUp,
              title: "Add it to Claude Code",
              time: "~10 min, one time",
              desc: "Drop the folder in once and follow our clear Windows & Mac setup walkthrough.",
            },
            {
              step: "03",
              icon: Sparkles,
              title: "Type one line, get a reel",
              time: "Minutes per reel",
              desc: "Run /reel with any topic in English or Hinglish and export ready to post.",
            },
          ].map(({ step, icon: Icon, title, time, desc }) => (
            <div key={step} className="card-glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold text-[#FF6225]">
                  STEP {step}
                </span>
                <Icon className="w-5 h-5 text-[#FDA256]" />
              </div>
              <h3 className="text-lg font-bold text-white">{title}</h3>
              <p className="text-xs text-[#00D084] font-medium mt-1">{time}</p>
              <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-16 px-4 sm:px-6 max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
            FAQ
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Got questions? We&apos;ve got answers.
          </h2>
        </div>

        <div className="space-y-3">
          {SITE_CONFIG.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl border border-white/10 bg-[#101014] overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  <span className="font-semibold text-sm sm:text-base text-white">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                      isOpen ? "rotate-180 text-[#FF6225]" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 text-sm text-zinc-400 leading-relaxed">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final Closing CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="py-16 sm:py-24 px-4 sm:px-6 max-w-4xl mx-auto text-center"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-[#FDA256] mb-3">
          Stop editing. Start posting.
        </p>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          You&apos;re just one decision away from posting a reel every day.
        </h2>
        <p className="mt-4 text-base sm:text-lg text-zinc-400">
          Soch lo: ek reel ka kharcha, ya poora AI reel studio?
        </p>
        <div className="mt-8">
          <Link
            href="/checkout"
            className="group btn-shimmer btn-primary-hover orange-glow-pill inline-flex items-center gap-2 rounded-full bg-white text-black font-bold text-base px-8 py-4 hover:bg-zinc-100"
          >
            Get the AI Reel System — ₹{basePrice}
            <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </motion.section>
    </>
  );
}
