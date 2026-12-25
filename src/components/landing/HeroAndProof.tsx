"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  MessageCircle,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { SITE_CONFIG, type ShowcaseVideoMedia } from "@/config/site";

const REEL_AUDIO_EVENT = "va-reel-audio-activate";

interface ReelVideoPlayerProps {
  id: string;
  media: ShowcaseVideoMedia;
  title: string;
  isMuted?: boolean;
  onToggleMute?: () => void;
  showMuteButton?: boolean;
  className?: string;
}

function ReelVideoPlayer({
  id,
  media,
  title,
  isMuted,
  onToggleMute,
  showMuteButton = true,
  className = "",
}: ReelVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotionRef = useRef(false);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [internalMuted, setInternalMuted] = useState(true);

  const isControlled = typeof isMuted === "boolean";
  const resolvedMuted = isControlled ? isMuted : internalMuted;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedMotionRef.current = prefersReduced;

    if (prefersReduced) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = resolvedMuted;
    if (!resolvedMuted && video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
    }
  }, [resolvedMuted]);

  useEffect(() => {
    const handleAudioActivate = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail !== id && !isControlled) {
        setInternalMuted(true);
      }
    };

    window.addEventListener(REEL_AUDIO_EVENT, handleAudioActivate);
    return () => {
      window.removeEventListener(REEL_AUDIO_EVENT, handleAudioActivate);
    };
  }, [id, isControlled]);

  const handleCanPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!reducedMotionRef.current && !userPausedRef.current && video.paused) {
      video.play().catch(() => {});
    }
  }, []);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !resolvedMuted;
    if (!nextMuted) {
      window.dispatchEvent(new CustomEvent(REEL_AUDIO_EVENT, { detail: id }));
      const video = videoRef.current;
      if (video && video.paused) {
        userPausedRef.current = false;
        video.play().catch(() => {});
        setIsPlaying(true);
      }
    }
    if (onToggleMute) {
      onToggleMute();
    }
    if (!isControlled) {
      setInternalMuted(nextMuted);
    }
  };

  return (
    <div className={`relative w-full h-full bg-black select-none ${className}`}>
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={media.poster}
        width={media.width}
        height={media.height}
        aria-label={title}
        onCanPlay={handleCanPlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="w-full h-full object-cover block"
      >
        <source src={media.mp4} type="video/mp4" />
        <source src={media.webm} type="video/webm" />
      </video>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

      <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? "Pause reel preview" : "Play reel preview"}
          className="w-7 h-7 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 backdrop-blur-md flex items-center justify-center text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6225]"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
          )}
        </button>

        {showMuteButton !== false && (
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={resolvedMuted ? "Unmute reel preview" : "Mute reel preview"}
            className={`w-7 h-7 rounded-full border backdrop-blur-md flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6225] ${
              resolvedMuted
                ? "bg-black/70 hover:bg-black/90 border-white/20 text-zinc-200"
                : "bg-[#00D084]/90 hover:bg-[#00D084] border-emerald-300/60 text-black"
            }`}
          >
            {resolvedMuted ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function HeroSection({
  basePrice,
  mrpPrice,
}: {
  basePrice: number;
  mrpPrice: number;
}) {
  const [soundOn, setSoundOn] = useState(false);
  const line1Full = "Type one line.";
  const line2Full = "Claude makes the entire reel.";
  const [typedCount, setTypedCount] = useState(0);
  const totalChars = line1Full.length + line2Full.length;

  useEffect(() => {
    if (typedCount >= totalChars) return;
    const isPauseAtLineBreak = typedCount === line1Full.length;
    const delay = isPauseAtLineBreak ? 360 : typedCount < line1Full.length ? 55 : 42;
    const timer = window.setTimeout(() => {
      setTypedCount((prev) => prev + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [typedCount, totalChars, line1Full.length]);

  const line1Text = line1Full.slice(0, Math.min(typedCount, line1Full.length));
  const line2Text =
    typedCount > line1Full.length
      ? line2Full.slice(0, typedCount - line1Full.length)
      : "";
  const cursorOnLine1 = typedCount < line1Full.length;

  useEffect(() => {
    const handleAudioActivate = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail !== "hero-sip-reel") {
        setSoundOn(false);
      }
    };

    window.addEventListener(REEL_AUDIO_EVENT, handleAudioActivate);
    return () => {
      window.removeEventListener(REEL_AUDIO_EVENT, handleAudioActivate);
    };
  }, []);

  const handleToggleHeroSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (next) {
      window.dispatchEvent(
        new CustomEvent(REEL_AUDIO_EVENT, { detail: "hero-sip-reel" })
      );
    }
  };

  return (
    <section className="relative pt-14 pb-16 sm:pt-20 sm:pb-20 overflow-hidden bg-grid-fade">
      {/* Ambient orange & violet atmospheric glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[#FF6225]/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-40 -right-32 w-[400px] h-[400px] rounded-full bg-amber-500/10 blur-[120px]" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-medium text-[#FDA256] mb-6"
        >
          <Sparkles className="w-3.5 h-3.5" />
          For creators, coaches & businesses
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-white min-h-[2.25em]"
          aria-label="Type one line. Claude makes the entire reel."
        >
          <span className="inline-block">
            {line1Text}
            {cursorOnLine1 && (
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [1, 1, 0, 0] }}
                transition={{ repeat: Infinity, duration: 0.85, times: [0, 0.49, 0.5, 1] }}
                className="inline-block w-[3px] sm:w-[4px] h-[0.9em] bg-[#FF6225] ml-1 align-middle rounded-full shadow-[0_0_12px_rgba(255,98,37,0.8)]"
              />
            )}
          </span>
          <br />
          <span className="bg-gradient-to-r from-[#FF6225] via-[#FDA256] to-amber-300 bg-clip-text text-transparent">
            {line2Text}
          </span>
          {!cursorOnLine1 && (
            <motion.span
              aria-hidden="true"
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ repeat: Infinity, duration: 0.85, times: [0, 0.49, 0.5, 1] }}
              className="inline-block w-[3px] sm:w-[4px] h-[0.9em] bg-[#FF6225] ml-1.5 align-middle rounded-full shadow-[0_0_12px_rgba(255,98,37,0.8)]"
            />
          )}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mt-4 text-lg sm:text-2xl font-medium text-zinc-200"
        >
          {SITE_CONFIG.productSubheadline}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22 }}
          className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-zinc-400 leading-relaxed"
        >
          Add it to Claude Code once. Type{" "}
          <code className="font-mono text-xs sm:text-sm bg-white/10 text-[#FDA256] px-2 py-0.5 rounded-md">
            /reel your topic
          </code>{" "}
          and get a ready-to-post reel workflow with script, voiceover, motion,
          captions, and music — in any language.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Link
            href="/checkout"
            className="group orange-glow-pill btn-shimmer btn-primary-hover w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white text-black font-bold text-sm sm:text-base px-7 py-3.5 hover:bg-zinc-100"
          >
            <span>
              Get the AI Reel System — ₹{basePrice.toLocaleString("en-IN")}
            </span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <a
            href="#proof"
            className="group btn-ghost-hover w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 text-white font-semibold text-sm sm:text-base px-6 py-3.5"
          >
            <Play className="w-4 h-4 fill-white transition-transform duration-200 group-hover:scale-110 group-hover:fill-[#FF6225] group-hover:text-[#FF6225]" />
            See sample reels
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.36 }}
          className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/10 bg-[#111114]/90 px-4 py-2 text-xs text-zinc-300"
        >
          <div className="flex -space-x-2">
            {["R", "P", "A"].map((init, i) => (
              <div
                key={init}
                className={`w-6 h-6 rounded-full border-2 border-[#111114] flex items-center justify-center text-[10px] font-bold text-black ${
                  i === 0
                    ? "bg-[#FF6225]"
                    : i === 1
                    ? "bg-[#00D084]"
                    : "bg-[#FDA256]"
                }`}
              >
                {init}
              </div>
            ))}
          </div>
          <span className="font-bold text-white">{SITE_CONFIG.rating}</span>
          <div className="flex items-center gap-0.5 text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
            ))}
          </div>
          <span className="text-zinc-400 hidden sm:inline">
            Loved by creators
          </span>
        </motion.div>

        {/* macOS-style interactive demo preview frame */}
        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.38 }}
          className="mt-12 rounded-2xl border border-white/12 bg-[#0d0d10] shadow-2xl shadow-black/70 overflow-hidden text-left"
        >
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/8 bg-[#141418]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 shrink-0" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 shrink-0" />
              <span className="ml-2 font-mono text-[11px] text-zinc-400 truncate">
                vivek-automates · ai-reel-system · demo
              </span>
            </div>
            <button
              type="button"
              onClick={handleToggleHeroSound}
              aria-label={
                soundOn
                  ? "Mute hero reel audio preview"
                  : "Unmute hero reel audio preview"
              }
              className={`shrink-0 inline-flex items-center gap-1.5 text-[11px] font-medium rounded-full px-3 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6225] ${
                soundOn
                  ? "bg-emerald-500/15 border border-emerald-500/30 text-white"
                  : "text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10"
              }`}
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#00D084]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              {soundOn
                ? "Audio preview active"
                : `Preview · ${SITE_CONFIG.heroDemo.video.durationLabel}`}
            </button>
          </div>
          <div className="grid md:grid-cols-12 gap-6 p-5 sm:p-8 items-center bg-gradient-to-br from-[#121216] via-[#0c0c0f] to-[#1a100c]">
            <div className="md:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono text-[#00D084] bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D084] animate-pulse" />
                setup → one line → finished reel
              </div>
              <div className="rounded-xl bg-black/70 border border-white/10 p-4 font-mono text-xs sm:text-sm space-y-2 overflow-x-auto">
                <p className="text-zinc-500">
                  # Drop into Claude Code &amp; type one line
                </p>
                <p className="text-white">
                  <span className="text-[#FF6225]">$</span> /reel{" "}
                  <span className="text-[#FDA256]">
                    &quot;why SIP beats FD in 15 years&quot;
                  </span>
                </p>
                <p className="text-emerald-400">
                  ✓ Hook &amp; curiosity loop scripted (5 scenes)
                </p>
                <p className="text-emerald-400">
                  ✓ Voiceover &amp; beat-synced SFX mapped
                </p>
                <p className="text-emerald-400">
                  ✓ Safe-zone kinetic captions generated
                </p>
                <p className="text-amber-300">
                  → Ready to export · 9:16 vertical reel (1080×1920)
                </p>
              </div>
              <p className="text-xs sm:text-sm text-zinc-300 font-medium">
                Generated directly from this 1-line{" "}
                <code className="font-mono text-[#FDA256]">/reel</code> prompt —
                create reels like this in minutes.
              </p>
              <p className="text-xs text-zinc-500">
                Save ₹{(mrpPrice - basePrice).toLocaleString("en-IN")} today ·
                Includes lifetime access &amp; automatic doc updates in your
                User Portal.
              </p>
            </div>
            <div className="md:col-span-5 flex justify-center">
              <div className="w-[220px] sm:w-[240px] aspect-[9/16] rounded-[28px] border-4 border-zinc-800 bg-black overflow-hidden relative shadow-2xl shadow-orange-500/20">
                <ReelVideoPlayer
                  id="hero-sip-reel"
                  media={SITE_CONFIG.heroDemo.video}
                  title={SITE_CONFIG.heroDemo.headline}
                  isMuted={!soundOn}
                  onToggleMute={handleToggleHeroSound}
                  showMuteButton={false}
                />
                <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[9.5px] font-semibold tracking-wide text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6225]" />
                  {SITE_CONFIG.heroDemo.badge}
                </div>
                <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-11 z-10 flex items-center justify-between gap-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[10px]">
                  <span className="text-zinc-200 font-medium truncate">
                    {SITE_CONFIG.heroDemo.handle}
                  </span>
                  <span className="text-[#00D084] font-semibold shrink-0">
                    {SITE_CONFIG.heroDemo.views}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function CouponCountdown({
  couponCode = "LIMITED10",
}: {
  couponCode?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(14 * 60 + 59);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 14 * 60 + 59));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(couponCode);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-10 px-4 sm:px-6 max-w-4xl mx-auto">
      <div className="relative rounded-2xl border border-orange-500/30 bg-gradient-to-b from-[#16100d] to-[#0d0d10] p-6 sm:p-8 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-red-600 text-white text-[11px] font-bold tracking-wider px-3.5 py-1 -mt-12 mb-4 shadow-lg shadow-red-600/30 uppercase">
          <Flame className="w-3.5 h-3.5" /> FLAT 10% OFF | LIMITED TIME OFFER
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-2">
          <div className="w-full sm:w-auto flex items-center justify-between gap-4 rounded-full bg-white text-black pl-5 pr-1.5 py-1.5 shadow-xl">
            <span className="font-mono font-extrabold text-sm sm:text-base tracking-wider">
              {couponCode}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white text-xs font-bold px-4 py-2 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy code
                </>
              )}
            </button>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <div className="rounded-xl bg-[#070708] border border-white/15 px-3.5 py-2 min-w-[60px]">
              <div className="text-xl font-extrabold text-white leading-none">
                {mins}
              </div>
              <div className="text-[10px] text-zinc-400 mt-1">Min</div>
            </div>
            <span className="text-xl font-bold text-[#FF6225]">:</span>
            <div className="rounded-xl bg-[#070708] border border-white/15 px-3.5 py-2 min-w-[60px]">
              <div className="text-xl font-extrabold text-white leading-none">
                {secs}
              </div>
              <div className="text-[10px] text-zinc-400 mt-1">Sec</div>
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-zinc-400">
          Apply it at checkout for an extra discount — plus stackable with
          eligible referral codes.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-zinc-400">
        {[
          { icon: Zap, text: "Instant portal access" },
          { icon: InfinityIcon, text: "Unlimited reels" },
          { icon: Play, text: "Step-by-step setup guide" },
          { icon: ShieldCheck, text: "Free UPI & secure checkout" },
          { icon: Sparkles, text: "Auto-updated docs" },
        ].map(({ icon: Icon, text }) => (
          <span key={text} className="inline-flex items-center gap-1.5">
            <Icon className="w-3.5 h-3.5 text-[#00D084]" />
            {text}
          </span>
        ))}
      </div>
    </section>
  );
}

export function ProofAndCurve({ basePrice }: { basePrice: number }) {
  return (
    <>
      <section id="proof" className="py-16 sm:py-20 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
            The format works
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Creators are pulling millions of views with AI-animated reels.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400">
            Faceless, animated explainers dominate feeds right now. The AI Reel
            System turns one prompt into this exact retention format.
          </p>
          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 text-xs font-semibold rounded-full border border-white/10 bg-[#111114] px-4 py-2">
            <span className="text-[#00D084]">190M+ views across this format</span>
            <span className="text-zinc-600">•</span>
            <span className="text-[#FDA256]">Up to 8,287× follower count</span>
          </div>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {SITE_CONFIG.proofStats.map((card, idx) => (
            <motion.div
              key={card.handle}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className={`rounded-2xl border border-white/10 bg-gradient-to-b ${card.gradient} p-5 flex flex-col justify-between gap-4 hover:border-orange-500/40 transition-colors`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="px-2.5 py-1 rounded-full bg-black/50 border border-white/10 text-zinc-200 font-semibold">
                  {card.label}
                </span>
                <span className="font-mono text-[#00D084] font-semibold text-right">
                  {card.multiplier}
                </span>
              </div>

              <div className="aspect-[9/16] w-full max-w-[230px] mx-auto rounded-2xl overflow-hidden border border-white/15 bg-black shadow-xl shadow-black/50">
                <ReelVideoPlayer
                  id={`proof-${idx}`}
                  media={card.video}
                  title={card.title}
                />
              </div>

              <div className="space-y-2.5 text-center">
                <p className="text-base sm:text-lg font-bold text-white leading-snug">
                  &ldquo;{card.title}&rdquo;
                </p>
                <div className="rounded-xl bg-black/45 border border-white/10 px-3 py-2 text-left">
                  <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-zinc-400 font-semibold mb-0.5">
                    <span>Prompt example</span>
                    <span className="text-[#FDA256] normal-case tracking-normal font-medium">
                      Create reels like this →
                    </span>
                  </div>
                  <code className="block font-mono text-[11px] text-[#FDA256] break-words">
                    {card.promptExample}
                  </code>
                </div>
              </div>

              <div className="border-t border-white/10 pt-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{card.views}</div>
                  <div className="text-zinc-400">{card.followers}</div>
                </div>
                <span className="font-mono text-zinc-400">{card.handle}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/checkout"
            className="group btn-shimmer btn-primary-hover inline-flex items-center gap-2 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-sm px-7 py-3 shadow-lg shadow-orange-500/25"
          >
            Make reels like these — ₹{basePrice}
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* Market timing adoption S-curve */}
      <section className="py-16 px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="card-glass rounded-3xl p-6 sm:p-10">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
              Don&apos;t be left behind
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              AI-animated reels are the new gold rush. The window is still open.
            </h2>
          </div>

          <div className="relative w-full h-44 sm:h-52">
            <svg
              viewBox="0 0 800 220"
              className="w-full h-full overflow-visible"
              aria-label="Adoption curve showing You are here at the early stage"
            >
              <defs>
                <linearGradient id="curveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00D084" />
                  <stop offset="50%" stopColor="#FF6225" />
                  <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>
                <linearGradient id="curveFill" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,98,37,0.22)" />
                  <stop offset="100%" stopColor="rgba(255,98,37,0)" />
                </linearGradient>
              </defs>
              <path
                d="M 20 190 C 160 190, 260 175, 360 110 C 460 45, 580 30, 780 28 L 780 200 L 20 200 Z"
                fill="url(#curveFill)"
              />
              <path
                d="M 20 190 C 160 190, 260 175, 360 110 C 460 45, 580 30, 780 28"
                fill="none"
                stroke="url(#curveGrad)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="170" cy="180" r="8" fill="#00D084" />
              <circle
                cx="170"
                cy="180"
                r="16"
                fill="rgba(0,208,132,0.2)"
              />
              <text
                x="170"
                y="148"
                textAnchor="middle"
                fill="#00D084"
                fontSize="13"
                fontWeight="700"
              >
                You are here
              </text>
            </svg>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 mt-4">
            {[
              {
                stage: "Now · Early",
                color: "text-[#00D084]",
                desc: "Few creators execute it cleanly yet. Massive organic reach for early movers.",
              },
              {
                stage: "Next year · Crowded",
                color: "text-[#FDA256]",
                desc: "Every niche page starts posting AI reels. Standing out takes better hooks.",
              },
              {
                stage: "After that · Saturated",
                color: "text-red-400",
                desc: "Only polished systems win attention. Easy early growth disappears.",
              },
            ].map((item) => (
              <div
                key={item.stage}
                className="rounded-xl border border-white/8 bg-black/40 p-4"
              >
                <div className={`text-sm font-bold ${item.color}`}>
                  {item.stage}
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
          <p className="text-center mt-6 text-sm sm:text-base font-bold text-[#FDA256]">
            Jo pehle aayega, wahi jeetega.
          </p>
        </div>
      </section>

      {/* Niche Demo Showcase + Prompt Marquee */}
      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6225] mb-2">
            One line in · Reel out
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Any niche. Any language. One prompt.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400">
            Watch real sample outputs — type one{" "}
            <code className="font-mono text-xs sm:text-sm bg-white/10 text-[#FDA256] px-1.5 py-0.5 rounded">
              /reel
            </code>{" "}
            prompt and generate reels like these in your niche.
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {SITE_CONFIG.nicheDemos.map((demo, idx) => (
            <div
              key={demo.niche}
              className="rounded-2xl border border-white/10 bg-[#101014] overflow-hidden flex flex-col hover:border-orange-500/40 transition-colors"
            >
              <div
                className={`p-5 bg-gradient-to-br ${demo.accent} flex-1 flex flex-col justify-between gap-4`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="rounded-full bg-black/50 border border-white/10 px-2.5 py-1 text-white font-semibold">
                    {demo.niche}
                  </span>
                  <span className="text-zinc-300">{demo.language}</span>
                </div>

                <div className="aspect-[9/16] w-full max-w-[220px] mx-auto rounded-2xl overflow-hidden border border-white/15 bg-black shadow-xl shadow-black/50">
                  <ReelVideoPlayer
                    id={`niche-${idx}`}
                    media={demo.video}
                    title={demo.headline}
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-lg sm:text-xl font-extrabold leading-snug text-white text-center">
                    {demo.headline}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-zinc-200/90 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" /> {demo.likes}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" /> {demo.comments}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Send className="w-3.5 h-3.5" /> {demo.shares}
                    </span>
                    <span className="font-bold text-[#00D084]">{demo.views}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t border-white/8 bg-[#0b0b0e]">
                <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1">
                  <span>Prompt used</span>
                  <span className="text-zinc-400 normal-case tracking-normal font-medium">
                    Made with AI Reel System
                  </span>
                </div>
                <code className="block font-mono text-xs text-[#FDA256] break-words">
                  {demo.prompt}
                </code>
              </div>
            </div>
          ))}
        </div>

        {/* Scrolling prompt marquee */}
        <div className="mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="marquee-track">
            {[...SITE_CONFIG.promptChips, ...SITE_CONFIG.promptChips].map(
              (chip, i) => (
                <span
                  key={`${chip}-${i}`}
                  className="font-mono text-xs text-zinc-300 rounded-full border border-white/10 bg-white/5 px-4 py-2 whitespace-nowrap"
                >
                  {chip}
                </span>
              )
            )}
          </div>
        </div>
      </section>
    </>
  );
}
