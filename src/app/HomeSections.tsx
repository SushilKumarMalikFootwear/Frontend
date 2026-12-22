"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/lib/useApi";
import type { Filters, ProductCard as Card, ProductList } from "@/lib/types";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { categoryPath, tagPath } from "@/lib/urls";
import { LoadError } from "@/components/LoadError";
import { SafeImg } from "@/components/SafeImg";
import { ShoePlaceholder } from "@/components/Logo";
import { ShoeOnPodium } from "@/components/ShoeOnPodium";
import { groupCategories, type CategoryCover } from "@/lib/filters";

/**
 * A row of products for one tag: swiped sideways on phones, a grid on wide
 * screens. `initial` is built into the page, so products show even while the
 * API is asleep; fresh prices replace them when it answers.
 */
export function ProductRail({
  title,
  tag,
  path,
  href,
  skip,
  initial,
  priority = false,
}: {
  title: string;
  tag?: string;
  /** Another list instead of a tag, e.g. listPath({ category }) on a product page. */
  path?: string;
  href?: string;
  /** Leaves out a product, e.g. the one already on the page. */
  skip?: (p: Card) => boolean;
  initial?: ProductList;
  priority?: boolean;
}) {
  const { data, error, loading, reload } = useApi<ProductList>(path ?? tagPath(tag ?? "", 8), { initial });
  const items = (data?.items ?? []).filter((p) => !skip?.(p)).slice(0, 8);
  if (!loading && data && items.length === 0) return null;
  const id = `rail-${title.toLowerCase().replace(/\W+/g, "-")}`;
  const viewAll = href ?? `/shop/?tag=${encodeURIComponent(tag ?? "")}`;
  return (
    <section className="section" aria-labelledby={id}>
      <div className="wrap">
        <div className="section-head">
          <h2 id={id}>{title}</h2>
          <Link href={viewAll}>
            View all<span className="sr-only"> {title.toLowerCase()}</span>
          </Link>
        </div>
      </div>
      <div className="wrap rail-wrap">
        {loading && !data && <ProductGridSkeleton count={4} rail />}
        {error && !data && <LoadError message={error} onRetry={reload} />}
        {data && (
          <div className="rail">
            {items.map((p, i) => (
              <ProductCard key={p.id} product={p} eager={priority && i < 2} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Category tiles: one row to swipe on phones, wrapping rows on wide screens. */
/**
 * Categories as photo tiles, grouped Kids / Men / Women. `covers` (one photo and
 * a style count per category) is made at build time from the product list.
 */
export function CategoryTiles({ initial, covers = {} }: { initial?: Filters; covers?: Record<string, CategoryCover> }) {
  const { data } = useApi<Filters>("/public/filters", { initial });
  const groups = groupCategories(data?.categories || []);
  const chosenPhotos = Object.fromEntries(Object.entries(data?.category_photos ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  const [chosen, setChosen] = useState<string | null>(null);
  const active = groups.find((g) => g.label === chosen) ?? groups[0];
  if (!active) return null;
  return (
    <section className="section cats" aria-labelledby="cats-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="cats-title">Shop by category</h2>
          <Link href="/shop/" className="section-link">
            View all
          </Link>
        </div>
        {groups.length > 1 && (
          <div className="seg" role="group" aria-label="Who it's for">
            {groups.map((g) => (
              <button key={g.label} type="button" className="seg-btn" aria-pressed={g === active} onClick={() => setChosen(g.label)}>
                {g.label}
              </button>
            ))}
          </div>
        )}
        <ul className="cat-grid" key={active.label}>
          {active.items.map((c) => {
            const cover = covers[c.value];
            // The owner's chosen photo, else the first product's.
            const photo = chosenPhotos[c.value.toLowerCase()] ?? cover;
            return (
              <li key={c.value}>
                <Link href={categoryPath(c.value)} className="cat-card" aria-label={`${c.value}${cover ? `, ${cover.count} styles` : ""}`}>
                  <span className="tile cat-card-tile">
                    {photo?.image && photo.podium ? (
                      <ShoeOnPodium src={photo.thumb || photo.image} backupSrc={photo.thumb ? photo.image : null} alt="" podium={photo.podium} lazy />
                    ) : photo?.image ? (
                      <SafeImg src={photo.thumb || photo.image} backupSrc={photo.thumb ? photo.image : null} alt="" loading="lazy" width={240} height={240} />
                    ) : (
                      <ShoePlaceholder label="" />
                    )}
                  </span>
                  <span className="cat-card-name">{c.label}</span>
                  {cover && <span className="cat-card-count">{cover.count} styles</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
