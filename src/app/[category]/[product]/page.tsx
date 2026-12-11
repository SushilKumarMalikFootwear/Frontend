import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductLive } from "../../product/ProductView";
import { allCards, cardBySlugs, productDetail } from "@/lib/build-data";
import { absoluteUrl, productPath, slugify } from "@/lib/urls";
import { baseOpenGraph, productDescription, productTitle } from "@/lib/seo";
import type { ProductDetail } from "@/lib/types";

// One page per product colour, e.g. /child-sports-shoes/kats-supreme-18-purple/,
// made at build time. Products added later open through /product/?id= until the next build.
export const dynamicParams = false;

// Lists both parts of the address for every product (category and product).
export async function generateStaticParams() {
  const cards = await allCards();
  return cards.map((c) => ({ category: slugify(c.category), product: c.slug as string }));
}

async function load(categorySlug: string, productSlug: string) {
  const card = await cardBySlugs(categorySlug, productSlug);
  if (!card) return null;
  const product = await productDetail(card.id);
  const colour = product.colors.find((c) => c.id === product.selected_color) || product.colors[0];
  return { product, colour };
}

export async function generateMetadata({ params }: PageProps<"/[category]/[product]">): Promise<Metadata> {
  const { category, product: slug } = await params;
  const data = await load(category, slug);
  if (!data) return {};
  const { product, colour } = data;
  const title = productTitle(product, colour);
  const description = productDescription(product, colour);
  const image = colour.media.find((m) => m.type === "image")?.url;
  return {
    title,
    description,
    alternates: { canonical: productPath({ category: product.category, slug: colour.slug, id: colour.id }) },
    openGraph: { ...baseOpenGraph, title, description, images: image ? [{ url: image }] : baseOpenGraph.images },
  };
}

/** Product details in the format Google reads (schema.org), so price and stock can show in results. */
function structuredData(product: ProductDetail) {
  const colour = product.colors.find((c) => c.id === product.selected_color) || product.colors[0];
  const url = absoluteUrl(productPath({ category: product.category, slug: colour.slug, id: colour.id }));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productTitle(product, colour),
    description: productDescription(product, colour),
    image: colour.media.filter((m) => m.type === "image").map((m) => m.url),
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    category: product.category,
    color: colour.color,
    url,
    offers:
      colour.price_min !== null
        ? {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: colour.price_min,
            highPrice: colour.price_max ?? colour.price_min,
            availability: colour.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url,
          }
        : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/[category]/[product]">) {
  const { category, product: slug } = await params;
  const data = await load(category, slug);
  if (!data) notFound();
  // "<" is escaped so the data can never end the script tag early.
  const json = JSON.stringify(structuredData(data.product)).replace(/</g, "\\u003c");
  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      <ProductLive initial={data.product} />
    </div>
  );
}
