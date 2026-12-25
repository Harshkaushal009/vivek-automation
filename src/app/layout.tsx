import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ReferralCapture } from "@/components/ReferralCapture";
import { WhatsAppFloatButton } from "@/components/WhatsAppFloatButton";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Vivek Automates — AI Reel System",
  description:
    "Type one line. Claude makes the entire reel. Complete digital AI Reel System with lifetime updates, setup guides, coupons, and referral rewards.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased bg-[#070708] text-white selection:bg-[#FF6225]/30 selection:text-white">
        <ReferralCapture />
        {children}
        <WhatsAppFloatButton phone="918626943645" />
      </body>
    </html>
  );
}
