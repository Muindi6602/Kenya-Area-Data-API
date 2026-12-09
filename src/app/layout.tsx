import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SidebarNav } from "@/components/SidebarNav";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";
import { SITE_NAME, SITE_URL } from "@/lib/config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} — Kenyan Counties, Constituencies, Wards & Institutions REST API`,
  description:
    "Free, open-access REST API for Kenya's 47 counties, 290 constituencies, 1,450 wards with GPS coordinates, and 501+ accredited universities and colleges.",
  openGraph: {
    title: SITE_NAME,
    description:
      "Developer-first REST API & interactive explorer for Kenya administrative boundaries and higher education institutions.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-[#090d16] text-slate-200 selection:bg-emerald-500/30 selection:text-emerald-200`}
      >
        <SidebarNav />
        <div className="lg:pl-64 min-h-screen flex flex-col">
          <main className="flex-1 bg-dev-grid">{children}</main>
        </div>
        <WhatsAppWidget />
      </body>
    </html>
  );
}