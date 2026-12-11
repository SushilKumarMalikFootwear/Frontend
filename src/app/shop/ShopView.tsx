"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { LoadError } from "@/components/LoadError";
import type { Filters, ProductList } from "@/lib/types";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { categoryPath } from "@/lib/urls";

const SORTS = [
  { value: "featured", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "top_selling", label: "Top selling" },
];

const KEYS = ["category", "age", "tag", "size", "q", "sort", "page"] as const;

/**
 * Product list with filters. On a category page (/child-sports-shoes/) the
 * category is fixed by the address and the page itself shows the heading.
 */
export function ShopView({ fixedCategory }: { fixedCategory?: string } = {}) {
  const params = useSearchParams();
  const router = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const current: Record<string, string> = {};
  for (const k of KEYS) {
    const v = params.get(k);
    if (v) current[k] = v;
  }
  if (fixedCategory) current.category = fixedCategory;
  const query = new URLSearchParams({ ...current, limit: "24" }).toString();
  const { data, error, loading, reload } = useApi<ProductList>(`/public/products?${query}`);
  const { data: filters } = useApi<Filters>("/public/filters");

  // A chosen category has its own page; everything else stays in the query.
  function addressFor(next: URLSearchParams): string {
    const cat = next.get("category");
    next.delete("category");
    const base = cat ? categoryPath(cat) : "/shop/";
    const qs = next.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(current);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!("page" in changes)) next.delete("page");
    router.push(addressFor(next), { scroll: !("page" in changes) ? false : true });
  }

  // Old links like /shop/?category=School%20Shoes move to the category's own page.
  const legacyCategory = !fixedCategory ? params.get("category") : null;
  const knownCategory = legacyCategory && filters?.categories.find((c) => c.toLowerCase() === legacyCategory.toLowerCase());
  useEffect(() => {
    if (!knownCategory) return;
    const next = new URLSearchParams(params.toString());
    next.set("category", knownCategory);
    router.replace(addressFor(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [knownCategory]);

  const toggle = (key: string, value: string) =>
    update({ [key]: current[key]?.toLowerCase() === value.toLowerCase() ? null : value });
  const isOn = (key: string, value: string) => current[key]?.toLowerCase() === value.toLowerCase();

  const heading = current.q
    ? `Results for “${current.q}”`
    : current.tag || current.category || "All footwear";
  const page = Number(current.page || 1);
  const activeCount = ["category", "age", "tag", "size", "q"].filter((k) => current[k]).length;
  // The age filter shows once a children's category is chosen.
  const childCategory =
    !!current.category && !!filters?.age_categories?.some((c) => c.toLowerCase() === current.category.toLowerCase());
  // Only the ages this category has in stock (all ages if the server doesn't say).
  const categoryAges = (() => {
    if (!filters?.ages?.length || !current.category) return filters?.ages || [];
    const byCategory = filters.ages_by_category || {};
    const key = Object.keys(byCategory).find((c) => c.toLowerCase() === current.category.toLowerCase());
    const ids = key ? byCategory[key] : null;
    return ids ? filters.ages.filter((a) => ids.includes(a.id)) : filters.ages;
  })();
  const showAges = categoryAges.length > 0 && (childCategory || !!current.age);

  return (
    <>
      <div className="shop-top">
        <div>
          {!fixedCategory && (
            <h1 style={{ fontSize: "clamp(1.8rem,4vw,2.4rem)" }}>{heading}</h1>
          )}
          {data && (
            <p className="muted">
              {data.total} {data.total === 1 ? "product" : "products"}
            </p>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {/* At the top so it is seen without scrolling the filter panel. */}
          {activeCount > 0 && (
            <button type="button" className="btn clear-filters" onClick={() => router.push("/shop/")}>
              Clear all filters ✕
            </button>
          )}
          <button type="button" className="btn filter-toggle" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
            Filters{activeCount ? ` (${activeCount})` : ""}
          </button>
          <select
            id="sort"
            aria-label="Sort products"
            value={current.sort || "featured"}
            onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showAges && (
        <div className="age-bar" role="group" aria-label="Child's age">
          <span>Child&apos;s age</span>
          <div className="filter-list">
            {categoryAges.map((a) => (
              <button key={a.id} type="button" className="chip" aria-pressed={isOn("age", a.id)} onClick={() => toggle("age", a.id)}>
                {a.label}
              </button>
            ))}
          </div>
          <Link href="/size-guide/" className="age-help">
            Size guide
          </Link>
        </div>
      )}

      <div className="shop-layout">
        <aside className={`filters${filtersOpen ? " open" : ""}`} aria-label="Filters">
          {filters && filters.categories.length > 0 && (
            <div>
              <h2 className="filter-title">Category</h2>
              <div className="filter-list">
                {filters.categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="chip"
                    aria-pressed={isOn("category", c)}
                    // A new category starts without an age choice.
                    onClick={() => update({ category: isOn("category", c) ? null : c, age: null })}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
          {filters && filters.sizes.length > 0 && (
            <div>
              <h2 className="filter-title">Size in stock</h2>
              <div className="filter-list">
                {filters.sizes.map((s) => (
                  <button key={s} type="button" className="chip size-chip" aria-pressed={isOn("size", s)} onClick={() => toggle("size", s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {filters && filters.tags.length > 0 && (
            <div>
              <h2 className="filter-title">Feature</h2>
              <div className="filter-list">
                {filters.tags.map((t) => (
                  <button key={t} type="button" className="chip" aria-pressed={isOn("tag", t)} onClick={() => toggle("tag", t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        <div>
          {loading && <ProductGridSkeleton />}
          {error && <LoadError message={error} onRetry={reload} />}
          {data && data.items.length === 0 && (
            <div className="empty">
              <p>No products match these filters.</p>
              <button type="button" className="btn" onClick={() => router.push("/shop/")}>
                See all footwear
              </button>
            </div>
          )}
          {data && data.items.length > 0 && (
            <>
              <div className="grid">
                {data.items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {data.pages > 1 && (
                <nav className="pager" aria-label="Pages">
                  <button type="button" className="btn" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
                    Previous
                  </button>
                  <span className="chip" aria-current="page">
                    Page {page} of {data.pages}
                  </span>
                  <button type="button" className="btn" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
