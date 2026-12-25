import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnnouncementBar, SiteHeader } from "./Header";
import { Footer } from "./Footer";

export function LegalPageLayout({
  title,
  updated = "December 2026",
  children,
}: {
  title: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#070708] text-white flex flex-col">
      <AnnouncementBar />
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
        <div className="card-glass rounded-2xl p-6 sm:p-10">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            {title}
          </h1>
          <p className="text-xs text-zinc-500 mb-8">Last updated: {updated}</p>
          <div className="space-y-5 text-sm leading-relaxed text-zinc-300">
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
