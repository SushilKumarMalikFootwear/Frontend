"use client";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import type { Filters, ProductList } from "@/lib/types";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { categoryPath } from "@/lib/urls";
import { LoadError } from "@/components/LoadError";

export function ProductStrip({ title, tag }: { title: string; tag: string }) {
  const { data, error, loading, reload } = useApi<ProductList>(`/public/products?tag=${encodeURIComponent(tag)}&limit=8`);
  if (!loading && !error && data && data.items.length === 0) return null;
  return (
    <>
      <div className="section-head">
        <h2>{title}</h2>
        <Link href={`/shop/?tag=${encodeURIComponent(tag)}`}>View all →</Link>
      </div>
      {loading && <ProductGridSkeleton count={4} />}
      {error && <LoadError message={error} onRetry={reload} />}
      {data && (
        <div className="grid">
          {data.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </>
  );
}

/** Categories: a column on the left, or one row to swipe on phones. */
export function CategoryList() {
  const { data } = useApi<Filters>("/public/filters");
  return (
    <nav className="home-cats" aria-labelledby="home-cats-title">
      <h2 id="home-cats-title">Shop by category</h2>
      <ul>
        <li>
          <Link href="/shop/">All footwear</Link>
        </li>
        {(data?.categories || []).map((c) => (
          <li key={c}>
            <Link href={categoryPath(c)}>{c}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
