import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopView } from "../shop/ShopView";
import { allCards, categoryBySlug, filters, productList } from "@/lib/build-data";
import { categoryPath, listPath, slugify } from "@/lib/urls";
import { baseOpenGraph, categoryDescription, categoryTitle } from "@/lib/seo";

// One page per category, e.g. /child-sports-shoes/, made at build time.
export const dynamicParams = false;

export async function generateStaticParams() {
  const { categories } = await filters();
  return categories.map((c) => ({ category: slugify(c) }));
}

async function load(slug: string) {
  const category = await categoryBySlug(slug);
  if (!category) return null;
  const count = (await allCards()).filter((c) => slugify(c.category) === slug).length;
  return { category, count };
}

export async function generateMetadata({ params }: PageProps<"/[category]">): Promise<Metadata> {
  const data = await load((await params).category);
  if (!data) return {};
  const title = categoryTitle(data.category);
  const description = categoryDescription(data.category, data.count);
  return {
    title,
    description,
    alternates: { canonical: categoryPath(data.category) },
    openGraph: { ...baseOpenGraph, title: `${title} | N.D. Footwear`, description },
  };
}

export default async function CategoryPage({ params }: PageProps<"/[category]">) {
  const data = await load((await params).category);
  if (!data) notFound();
  // The first page of products, so the grid shows at once even while the API wakes up.
  const [list, allFilters] = await Promise.all([productList(listPath({ category: data.category })), filters()]);
  return (
    <div className="wrap section">
      {/* Heading and intro are part of the built page, so Google reads them. */}
      <h1>{data.category}</h1>
      <p className="muted category-intro">{categoryDescription(data.category, data.count)}</p>
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <ShopView fixedCategory={data.category} initial={list} initialFilters={allFilters} />
      </Suspense>
    </div>
  );
}
