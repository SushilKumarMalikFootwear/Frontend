import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Archivo, Inter } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BrandRow } from "@/components/BrandCarousel";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { baseOpenGraph } from "@/lib/seo";
import { storeInfo } from "@/lib/build-data";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const head = Archivo({
  variable: "--font-head",
  subsets: ["latin"],
  weight: ["600", "700", "900"],
});

const text = Inter({
  variable: "--font-text",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  // Makes page links and preview images full addresses (for Google and link previews).
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL as string),
  // Proves to Google Search Console that this site is ours.
  verification: { google: "Ojnbu4BT8ZlZbQqEdJdizg1stftcdH2WvvT4h3X2VZQ" },
  title: {
    default: "N.D. Footwear | Comfortable footwear in Gurugram",
    template: "%s | N.D. Footwear",
  },
  description:
    "Shop comfortable footwear for men, women and kids from N.D. Footwear, Gurugram. Order online on WhatsApp, with local delivery.",
  // Preview image: public/og.png (see baseOpenGraph); product pages use their photo.
  openGraph: baseOpenGraph,
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  // Lets env(safe-area-inset-*) work, so the phone buy bar clears the home indicator.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#121417" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Store details are built into every page, so the footer never waits on the API.
  const store = await storeInfo();
  return (
    // suppressHydrationWarning: THEME_SCRIPT sets data-theme before React loads.
    <html lang="en" className={`${head.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        {/* Picks light or dark before the first paint, so the page never flashes. */}
        <Script id="theme" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        <Header />
        <main>{children}</main>
        {/* Above the footer on every page. */}
        <BrandRow />
        <Footer initial={store} />
        <WhatsAppButton initial={store} />
      </body>
    </html>
  );
}
