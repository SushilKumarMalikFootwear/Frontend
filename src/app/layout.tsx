import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { Header } from "@/components/Header";
import { BrandCarousel } from "@/components/BrandCarousel";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { baseOpenGraph } from "@/lib/seo";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const body = Jost({
  variable: "--font-body",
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
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <BrandCarousel />
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
