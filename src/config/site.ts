export interface ShowcaseVideoMedia {
  mp4: string;
  webm: string;
  poster: string;
  durationLabel: string;
  width: number;
  height: number;
}

export interface WhatsAppReviewItem {
  id: string;
  senderName: string;
  senderRole: string;
  highlight: string;
  timestamp: string;
  imageSrc: string;
  imageAlt: string;
  width: number;
  height: number;
}

export const SITE_CONFIG = {
  brandName: "Vivek Automates",
  brandShort: "VA",
  productName: "AI Reel System",
  productTagline: "Type one line. Claude makes the entire reel.",
  productSubheadline: "...and you never pay a video editor ₹1,000 per reel again.",
  announcementText: "BUILD YOUR ENTIRE REEL USING CLAUDE AI · INSTANT LIFETIME ACCESS",
  city: "India",
  copyrightYear: "2026",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "kaushalharsh2003@gmail.com",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "918626943645",
  defaultCoupon: "LIMITED10",
  rating: "4.92/5",
  heroDemo: {
    prompt: '/reel "₹10,000/mo SIP vs FD? Show the 15-year truth in Hinglish"',
    handle: "@vivekautomates",
    views: "4.2M views",
    headline: "₹10,000/mo SIP vs FD? 15-year compounding truth",
    badge: "GENERATED WITH /reel",
    video: {
      mp4: "/videos/reels/hero-sip-reel.mp4",
      webm: "/videos/reels/hero-sip-reel.webm",
      poster: "/images/posters/hero-sip-reel.png",
      durationLabel: "0:08",
      width: 540,
      height: 960,
    } satisfies ShowcaseVideoMedia,
  },
  proofStats: [
    {
      views: "64M views",
      followers: "250K followers",
      multiplier: "256× follower count",
      handle: "@faceless.tech",
      label: "3D Explainer Style",
      title: "How noise cancellation actually tricks your ears",
      gradient: "from-orange-500/30 via-amber-500/10 to-zinc-950",
      promptExample: "/reel how noise cancellation tricks your ears",
      video: {
        mp4: "/videos/reels/proof-explainer.mp4",
        webm: "/videos/reels/proof-explainer.webm",
        poster: "/images/posters/proof-explainer.png",
        durationLabel: "0:08",
        width: 540,
        height: 960,
      } satisfies ShowcaseVideoMedia,
    },
    {
      views: "12M views",
      followers: "1,448 followers",
      multiplier: "8,287× follower count",
      handle: "@finance.daily",
      label: "Kinetic Chart Style",
      title: "₹10,000/month SIP vs FD — 15 year truth",
      gradient: "from-emerald-500/25 via-teal-500/10 to-zinc-950",
      promptExample: "/reel ₹10,000/month SIP vs FD 15 year comparison",
      video: {
        mp4: "/videos/reels/proof-chart.mp4",
        webm: "/videos/reels/proof-chart.webm",
        poster: "/images/posters/proof-chart.png",
        durationLabel: "0:08",
        width: 540,
        height: 960,
      } satisfies ShowcaseVideoMedia,
    },
    {
      views: "114M views",
      followers: "11M followers",
      multiplier: "10× follower count",
      handle: "@visual.stories",
      label: "Motion Story Style",
      title: "What happens inside your brain in 3 seconds",
      gradient: "from-violet-500/25 via-fuchsia-500/10 to-zinc-950",
      promptExample: "/reel what happens in your brain in 3 seconds",
      video: {
        mp4: "/videos/reels/proof-story.mp4",
        webm: "/videos/reels/proof-story.webm",
        poster: "/images/posters/proof-story.png",
        durationLabel: "0:08",
        width: 540,
        height: 960,
      } satisfies ShowcaseVideoMedia,
    },
  ],
  nicheDemos: [
    {
      niche: "Finance",
      language: "English / Hinglish",
      headline: "₹10,000 har mahine: SIP ya FD?",
      prompt: "/reel where your salary really goes",
      views: "4.2M",
      likes: "1.3M",
      comments: "8,412",
      shares: "52.1K",
      accent: "from-emerald-500/30 to-zinc-900",
      video: {
        mp4: "/videos/reels/niche-finance.mp4",
        webm: "/videos/reels/niche-finance.webm",
        poster: "/images/posters/niche-finance.png",
        durationLabel: "0:08",
        width: 540,
        height: 960,
      } satisfies ShowcaseVideoMedia,
    },
    {
      niche: "Psychology",
      language: "English / Hindi",
      headline: "Why nobody is really watching you",
      prompt: "/reel the spotlight effect in 45 seconds",
      views: "1.1M",
      likes: "300K",
      comments: "2,190",
      shares: "18.4K",
      accent: "from-orange-500/30 to-zinc-900",
      video: {
        mp4: "/videos/reels/niche-psychology.mp4",
        webm: "/videos/reels/niche-psychology.webm",
        poster: "/images/posters/niche-psychology.png",
        durationLabel: "0:08",
        width: 540,
        height: 960,
      } satisfies ShowcaseVideoMedia,
    },
    {
      niche: "Tech & AI",
      language: "English",
      headline: "ChatGPT vs Claude for daily workflows",
      prompt: "/reel save 10 hours a week with AI",
      views: "2.9M",
      likes: "846K",
      comments: "12.6K",
      shares: "31.7K",
      accent: "from-sky-500/30 to-zinc-900",
      video: {
        mp4: "/videos/reels/niche-tech-ai.mp4",
        webm: "/videos/reels/niche-tech-ai.webm",
        poster: "/images/posters/niche-tech-ai.png",
        durationLabel: "0:08",
        width: 540,
        height: 960,
      } satisfies ShowcaseVideoMedia,
    },
  ],
  promptChips: [
    "/reel 3 gym mistakes beginners make",
    "/reel 2BHK vs 3BHK: which to buy?",
    "/reel UPSC strategy in 60 seconds",
    "/reel 5 AI tools for teachers",
    "/reel why Dubai property is booming",
    "/reel skincare myths explained, Hinglish",
    "/reel 7-day coffee shop growth plan",
    "/reel freelancing vs 9-to-5 math",
  ],
  systemFolders: [
    {
      name: "01_engines/",
      badge: "Motion",
      desc: "Motion graphics engine: spring physics, zoom kicks, whip pans, and 3D depth.",
      isFreeBonus: false,
    },
    {
      name: "02_writing/",
      badge: "Hooks",
      desc: "Hook formulas, curiosity loops, and pacing rules that keep viewers watching.",
      isFreeBonus: false,
    },
    {
      name: "03_voice/",
      badge: "Voice",
      desc: "Natural AI voiceover pipeline in any language, or plug in your own voice.",
      isFreeBonus: false,
    },
    {
      name: "04_sound/",
      badge: "Audio",
      desc: "Music and SFX cues aligned on every beat, balanced underneath the voiceover.",
      isFreeBonus: false,
    },
    {
      name: "05_captions/",
      badge: "Text",
      desc: "Word-timed kinetic captions kept strictly inside Instagram Reels safe zones.",
      isFreeBonus: false,
    },
    {
      name: "06_scenes/",
      badge: "Library",
      desc: "Ready-made scene templates: hooks, lists, charts, comparisons, and CTAs.",
      isFreeBonus: false,
    },
    {
      name: "07_quality/",
      badge: "QA",
      desc: "Automated quality checks so Claude catches flat pacing before you post.",
      isFreeBonus: false,
    },
    {
      name: "08_setup/",
      badge: "Win + Mac",
      desc: "Guided setup workflow: checks your laptop and walks you through every step.",
      isFreeBonus: false,
    },
    {
      name: "09_licence/",
      badge: "Commercial",
      desc: "Commercial licence: produce unlimited reels for your brand or paying clients.",
      isFreeBonus: false,
    },
    {
      name: "bonus/",
      badge: "FREE",
      desc: "Step-by-step setup guide + 30-day Instagram Content Planner included free.",
      isFreeBonus: true,
    },
  ],
  bonuses: [
    {
      title: "Step-by-Step Setup Guide",
      description:
        "Follow the exact walkthrough on Windows or Mac to install the system and generate your first reel in minutes.",
      value: "₹999",
    },
    {
      title: "Instagram Content Planner",
      description:
        "Pick a proven reel idea, type it after /reel, and never run out of high-retention topics again.",
      value: "₹1,499",
    },
  ],
  comparisonRows: [
    { label: "Cost", editor: "₹800–3,000 per reel", system: "₹499 once" },
    { label: "30 reels / month", editor: "₹24,000–90,000", system: "No extra cost" },
    { label: "Turnaround", editor: "1–3 days per reel", system: "Minutes" },
    { label: "Revisions", editor: "Slow & often extra cost", system: "Unlimited & instant" },
    { label: "Languages", editor: "Usually 1–2", system: "Any language" },
    { label: "What you do", editor: "Brief, follow up, wait", system: "Type one line" },
  ],
  testimonials: [
    {
      name: "Rohan Sharma",
      role: "Founder & Educator",
      quote:
        "I used to pay ₹1,200 per reel and wait two days. Now I type one line in Claude and export a clean animated reel before my coffee finishes.",
    },
    {
      name: "Priya Nair",
      role: "Content Creator",
      quote:
        "The caption safe-zones and hook templates alone are worth way more than ₹499. Best part is every new update pops up right in my dashboard.",
    },
    {
      name: "Arjun Mehta",
      role: "Freelance Marketer",
      quote:
        "Made 12 client reels in one weekend. Zero After Effects headaches and the Hinglish pacing feels super natural.",
    },
  ],
  whatsappReviews: [
    {
      id: "wa-rohan",
      senderName: "Rohan Sharma",
      senderRole: "Founder & Educator",
      highlight: "Exported a finance explainer in under 5 mins vs ₹1,200/reel editor",
      timestamp: "10:42 AM",
      imageSrc: "/images/reviews/whatsapp-review-1.png",
      imageAlt: "WhatsApp review chat with Rohan Sharma praising fast /reel export under 5 minutes",
      width: 760,
      height: 980,
    },
    {
      id: "wa-priya",
      senderName: "Priya Nair",
      senderRole: "Content Creator",
      highlight: "Loves Instagram safe-zone captions, Hinglish hooks & auto-updates",
      timestamp: "1:18 PM",
      imageSrc: "/images/reviews/whatsapp-review-2.png",
      imageAlt: "WhatsApp review chat with Priya Nair about safe-zone captions and Hinglish hooks",
      width: 760,
      height: 980,
    },
    {
      id: "wa-arjun",
      senderName: "Arjun Mehta",
      senderRole: "Freelance Marketer",
      highlight: "Delivered 12 client reels in one weekend — ₹499 paid for itself 20×",
      timestamp: "6:05 PM",
      imageSrc: "/images/reviews/whatsapp-review-3.png",
      imageAlt: "WhatsApp review chat with Arjun Mehta delivering 12 client reels in one weekend",
      width: 760,
      height: 980,
    },
    {
      id: "wa-neha",
      senderName: "Neha Kapoor",
      senderRole: "Growth Coach",
      highlight: "First faceless AI reel crossed 180K views in 48 hours after easy Mac setup",
      timestamp: "9:24 PM",
      imageSrc: "/images/reviews/whatsapp-review-4.png",
      imageAlt: "WhatsApp review chat with Neha Kapoor crossing 180K views on her first faceless reel",
      width: 760,
      height: 980,
    },
  ] satisfies WhatsAppReviewItem[],
  faqs: [
    {
      q: "What exactly will I receive after payment?",
      a: "Once your payment is approved, your personal User Dashboard unlocks instant downloads for the complete AI Reel System docs/package, Setup Guide, and Instagram Content Planner — plus all future version updates automatically.",
    },
    {
      q: "Will I receive future updated documents too?",
      a: "Yes! Whenever Vivek Automates uploads a newer version in the admin portal, it immediately appears in your dashboard marked as UPDATED with release notes.",
    },
    {
      q: "Do I need a Claude Pro plan to use this?",
      a: "Claude Code works best with a Claude Pro or higher subscription. You can also adapt the included prompts and workflows inside free AI tools depending on your setup.",
    },
    {
      q: "Do I need coding or video editing skills?",
      a: "No. Everything is designed for non-technical creators — drop the folder in Claude Code, follow the guided setup, and type your topic in plain English or Hinglish.",
    },
    {
      q: "Can I generate reels from my mobile phone?",
      a: "Rendering requires a Windows or Mac laptop/PC. Once exported, you can transfer the finished vertical video to your phone and post to Instagram Reels or YouTube Shorts.",
    },
    {
      q: "How many languages does it support?",
      a: "Any language supported by your voice and caption workflow — including English, Hindi, Hinglish, Marathi, Tamil, Telugu, Bengali, and more.",
    },
    {
      q: "Do I need to show my face or record my voice?",
      a: "Not at all. The system is built specifically for faceless AI-animated explainers with natural voiceovers, though you can always drop in your own recordings.",
    },
    {
      q: "Can I use this for client work?",
      a: "Yes! A commercial licence is included so you can create reels for your own brand, agency, or freelance clients.",
    },
    {
      q: "How do referral discounts and coupons work?",
      a: "Enter a valid coupon code or a friend's referral code at checkout to get an instant discount. After you sign up, you also receive your own referral code inside your dashboard to share and earn rewards.",
    },
    {
      q: "Is ₹499 a one-time payment?",
      a: "Yes. ₹499 is a single one-time payment with lifetime access to the system and future document updates — no recurring subscription.",
    },
  ],
};
