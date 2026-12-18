import type { Metadata } from "next";
import { ProductRail, CategoryTiles } from "./HomeSections";
import { PosterCarousel } from "./PosterCarousel";
import { baseOpenGraph } from "@/lib/seo";
import { allCards, filters, posters, productsByTag } from "@/lib/build-data";
import { categoryCovers } from "@/lib/filters";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    ...baseOpenGraph,
    title: "N.D. Footwear | Comfortable footwear in Gurugram",
    description: "Shop comfortable footwear for men, women and kids from N.D. Footwear, Gurugram. Order online on WhatsApp, with local delivery.",
  },
};

export default async function Home() {
  // Built into the page, so the home page shows real products even while the
  // API is waking up. Each section refreshes itself in the browser.
  const [newArrivals, topSelling, filterData, posterData, cards] = await Promise.all([
    productsByTag("New arrival", 8),
    productsByTag("Top selling", 8),
    filters(),
    posters(),
    allCards(),
  ]);
  const covers = categoryCovers(cards);

  return (
    <>
      {/* Page heading for Google and screen readers; the posters take its place on screen. */}
      <h1 className="sr-only">N.D. Footwear: comfortable footwear in Gurugram</h1>
      <PosterCarousel initial={posterData} />
      <CategoryTiles initial={filterData} covers={covers} />
      <ProductRail title="New arrivals" tag="New arrival" initial={newArrivals} priority />
      <ProductRail title="Top selling" tag="Top selling" initial={topSelling} />
    </>
  );
}
