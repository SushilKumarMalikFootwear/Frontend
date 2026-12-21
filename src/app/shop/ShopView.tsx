"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import { LoadError } from "@/components/LoadError";
import { SortMenu } from "@/components/SortMenu";
import type { Filters, ProductList } from "@/lib/types";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { categoryPath, listPath } from "@/lib/urls";
import { activeChips, groupCategories } from "@/lib/filters";
import { filterLabels } from "@/lib/tags";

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
export function ShopView({
  fixedCategory,
  initial,
  initialFilters,
}: { fixedCategory?: string; initial?: ProductList; initialFilters?: Filters } = {}) {
  const params = useSearchParams();
  const router = useRouter();
  // On phones the filters open as a sheet (a modal <dialog>: focus stays in it,
  // Esc closes it, focus returns to the Filter button). Wide screens show it as a column.
  const sheet = useRef<HTMLDialogElement>(null);

  const current: Record<string, string> = {};
  for (const k of KEYS) {
    const v = params.get(k);
    if (v) current[k] = v;
  }
  if (fixedCategory) current.category = fixedCategory;
  // Built data only fits the unfiltered category page.
  const unfiltered = Object.keys(current).length === (fixedCategory ? 1 : 0);
  const { data, error, loading, reload } = useApi<ProductList>(listPath(current), { initial: unfiltered ? initial : undefined });
  const { data: filters } = useApi<Filters>("/public/filters", { initial: initialFilters });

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
    // While the sheet is open each tap replaces the address, so Back leaves the
    // filters instead of undoing one tap at a time.
    const inSheet = !!sheet.current?.open && !window.matchMedia("(min-width: 1024px)").matches;
    if (inSheet) router.replace(addressFor(next), { scroll: false });
    else router.push(addressFor(next), { scroll: "page" in changes });
  }

  // Phone Back closes the sheet. Older iPhones (before iOS 15.4) have no showModal, so it opens as a plain panel.
  useEffect(() => {
    const close = () => sheet.current?.open && sheet.current.close();
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);
  function openSheet() {
    const el = sheet.current;
    if (!el) return;
    if (typeof el.showModal === "function") el.showModal();
    else el.setAttribute("open", "");
  }
  function closeSheet() {
    const el = sheet.current;
    if (!el) return;
    if (typeof el.close === "function") el.close();
    else el.removeAttribute("open");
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
  const chips = activeChips(params, fixedCategory, filters?.ages);
  const clearAll = () => update({ category: fixedCategory ?? null, tag: null, age: null, size: null, q: null });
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

  // Every filter is folded; its heading shows what is chosen.
  const group = (title: string, chosen: string | undefined, children: React.ReactNode, open = false) => (
    <details className="filter-group" open={open}>
      <summary>
        <span>{title}</span>
        {chosen && <span className="filter-chosen">{chosen}</span>}
      </summary>
      <div className="filter-body">{children}</div>
    </details>
  );
  // While a new count loads, the sheet button keeps showing the last one.
  const [lastTotal, setLastTotal] = useState<number | null>(data?.total ?? null);
  if (data && data.total !== lastTotal) setLastTotal(data.total);
  const countText = data ? `${data.total} ${data.total === 1 ? "product" : "products"}` : "\u00a0";
  const categoryGroups = groupCategories(filters?.categories || []);

  return (
    <>
      <div className="shop-head">
        {!fixedCategory && <h1>{heading}</h1>}
        {/* Phones: the count sits under the heading; wide screens show it in the bar. */}
        <p className="muted shop-count-phone" aria-live="polite">{countText}</p>
      </div>

      <div className="shop-bar">
        <button type="button" className="btn filter-open" onClick={openSheet}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M7 12h10M10 17h4" />
          </svg>
          Filter{chips.length ? ` (${chips.length})` : ""}
        </button>
        <p className="shop-count muted" aria-live="polite">
          {countText}
        </p>
        <SortMenu
          options={SORTS}
          value={current.sort || "featured"}
          onChange={(v) => update({ sort: v === "featured" ? null : v })}
        />
      </div>

      {chips.length > 0 && (
        <div className="chip-row">
          {chips.map((c) => (
            <button key={c.key} type="button" className="chip chip-on" onClick={() => update({ [c.key]: null })} aria-label={`Remove filter: ${c.label}`}>
              {c.label}
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          ))}
          <button type="button" className="link-btn" onClick={clearAll}>
            Clear all
          </button>
        </div>
      )}

      <div className="shop-layout">
        <dialog ref={sheet} className="filters" aria-labelledby="filters-title" onClick={(e) => e.target === sheet.current && closeSheet()}>
          <div className="filters-inner">
            <div className="filters-head">
              <h2 id="filters-title">Filter</h2>
              <button type="button" className="icon-btn filters-close" aria-label="Close filters" onClick={() => closeSheet()}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            {categoryGroups.length > 0 &&
              group(
                "Category",
                undefined,
                categoryGroups.map((g) => (
                  <details key={g.label} className="cat-group">
                    <summary>
                      <span>{g.label}</span>
                      <span className="filter-chosen">{g.items.find((c) => isOn("category", c.value))?.label}</span>
                    </summary>
                    <ul className="cat-options">
                      {g.items.map((c) => (
                        <li key={c.value}>
                          <button
                            type="button"
                            className="cat-opt"
                            aria-pressed={isOn("category", c.value)}
                            aria-label={c.value}
                            // A new category starts without an age choice.
                            onClick={() => update({ category: isOn("category", c.value) ? null : c.value, age: null })}
                          >
                            <span className="cat-check" aria-hidden="true" />
                            {c.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </details>
                )),
                true, // open, so Kids / Men / Women show; each of those is folded
              )}
            {filters &&
              filters.sizes.length > 0 &&
              group(
                "Size",
                current.size,
                <div className="size-grid">
                  {filters.sizes.map((sz) => (
                    <button key={sz} type="button" className="size-opt" aria-pressed={isOn("size", sz)} onClick={() => toggle("size", sz)}>
                      {sz}
                    </button>
                  ))}
                </div>,
              )}
            {filters &&
              filters.tags.length > 0 &&
              group(
                "Label",
                current.tag,
                <div className="filter-list">
                  {filterLabels(filters.tags).map((t) => (
                    <button key={t} type="button" className="chip" aria-pressed={isOn("tag", t)} onClick={() => toggle("tag", t)}>
                      {t}
                    </button>
                  ))}
                </div>,
              )}
            {showAges &&
              group(
                "Child's age",
                categoryAges.find((a) => isOn("age", a.id))?.label,
                <div className="filter-list">
                  {categoryAges.map((a) => (
                    <button key={a.id} type="button" className="chip" aria-pressed={isOn("age", a.id)} onClick={() => toggle("age", a.id)}>
                      {a.label}
                    </button>
                  ))}
                  <Link href="/size-guide/" className="age-help">
                    Size guide
                  </Link>
                </div>,
              )}
            <div className="filters-foot">
              <button type="button" className="btn" onClick={clearAll} disabled={chips.length === 0}>
                Clear all
              </button>
              <button type="button" className="btn btn-primary" onClick={() => closeSheet()}>
                {lastTotal !== null
                  ? `Show ${lastTotal} ${lastTotal === 1 ? "product" : "products"}`
                  : "Show products"}
              </button>
            </div>
          </div>
        </dialog>

        <div className="shop-results">
          {loading && !data && <ProductGridSkeleton />}
          {error && <LoadError message={error} onRetry={reload} />}
          {data && data.items.length === 0 && (
            <div className="empty">
              <h2>No shoes match these filters</h2>
              <p className="muted">Remove a filter, or start again with everything.</p>
              <button type="button" className="btn btn-primary" onClick={clearAll}>
                Clear filters
              </button>
            </div>
          )}
          {data && data.items.length > 0 && (
            <>
              <div className="grid">
                {data.items.map((p, i) => (
                  <ProductCard key={p.id} product={p} eager={i < 4} />
                ))}
              </div>
              {data.pages > 1 && (
                <nav className="pager" aria-label="Pages">
                  <button type="button" className="btn" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
                    Previous
                  </button>
                  <span className="pager-now" aria-current="page">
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
