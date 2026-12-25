"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { BrandLogo } from "@/components/Header";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid login.");
        return;
      }
      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070708] text-white flex flex-col items-center justify-center p-4 bg-grid-fade">
      <div className="mb-8">
        <BrandLogo />
      </div>
      <div className="w-full max-w-md card-glass rounded-3xl p-7 sm:p-9 space-y-6 shadow-2xl">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Sign in to your portal
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Access your downloads, updates, referrals — or Admin dashboard.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Email Address
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-black/60 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6225]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl bg-black/60 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#FF6225]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#FF6225] hover:bg-[#ff743d] text-white font-bold text-sm py-3.5 inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            Sign In
          </button>
        </form>

        <div className="pt-4 border-t border-white/10 text-center space-y-2 text-xs text-zinc-400">
          <p>
            New to Vivek Automates?{" "}
            <Link
              href="/signup"
              className="text-[#FDA256] font-semibold hover:underline"
            >
              Create free account
            </Link>
          </p>
          <p>
            <Link href="/" className="hover:text-white transition-colors">
              ← Back to landing page
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
