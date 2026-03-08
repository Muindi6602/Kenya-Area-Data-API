import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "../fontawesome";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kenyaareadata.vercel.app"),

  title: {
    default:
      "Kenya Data API – Counties, Constituencies, Wards & Institutions",
    template: "%s | Kenya Data API",
  },

  description:
    "Kenya Data API provides structured REST endpoints for Kenya counties, constituencies, wards, universities, colleges, and TVET institutions. Free and developer-friendly.",

  keywords: [
    "Kenya API",
    "Kenya counties API",
    "Kenya constituencies API",
    "Kenya wards API",
    "Kenya institutions API",
    "Kenya universities API",
    "Kenya colleges API",
    "TVET Kenya API",
    "REST API Kenya",
    "Kenya administrative data",
  ],

  authors: [{ name: "Kenya Data API Team" }],
  creator: "Kenya Data API",
  publisher: "Kenya Data API",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Kenya Data API – Administrative Areas & Institutions",
    description:
      "Access structured Kenya administrative and education data via a free REST API.",
    url: "https://kenyaareadata.vercel.app",
    siteName: "Kenya Data API",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Kenya Data API",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Kenya Data API – Counties & Institutions",
    description:
      "Free REST API for Kenya counties, constituencies, wards and institutions.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },

  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />

        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "Kenya Data API",
              applicationCategory: "DeveloperApplication",
              operatingSystem: "All",
              url: "https://kenyaareadata.vercel.app",
              description:
                "REST API for accessing Kenya counties, constituencies, wards and educational institutions.",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
            }),
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-gray-800 font-sans`}
      >
        {children}
      </body>
    </html>
  );
}