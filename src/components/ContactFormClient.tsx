"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactFormClient({
  supportEmail,
}: {
  whatsappNumber?: string;
  supportEmail: string;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Package & Setup Question",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message.");
      } else {
        setSent(true);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-white/10 bg-black/40 p-4 flex items-center gap-3">
        <Send className="w-5 h-5 text-[#FDA256] shrink-0" />
        <div>
          <div className="text-sm font-bold text-white">Email Support</div>
          <div className="text-xs text-zinc-400">{supportEmail}</div>
        </div>
      </div>

      {sent ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-[#00D084] mx-auto" />
          <h3 className="text-lg font-bold text-white">Message received!</h3>
          <p className="text-sm text-zinc-300">
            We&apos;ve saved your enquiry and will get back to you shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-500/15 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Your Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl bg-black/60 border border-white/12 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6225]"
            />
            <input
              required
              type="email"
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl bg-black/60 border border-white/12 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6225]"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              placeholder="Phone / WhatsApp (optional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl bg-black/60 border border-white/12 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6225]"
            />
            <select
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full rounded-xl bg-black/60 border border-white/12 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6225]"
            >
              <option>Package &amp; Setup Question</option>
              <option>Order / UPI Verification</option>
              <option>Coupon or Referral Issue</option>
              <option>AI Automation Service Enquiry</option>
            </select>
          </div>
          <textarea
            required
            rows={4}
            placeholder="How can we help? *"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-xl bg-black/60 border border-white/12 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6225]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-sm px-6 py-3 transition-colors disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Send Message
          </button>
        </form>
      )}
    </div>
  );
}
