import Link from "next/link";
import type { ProductCard as Card } from "@/lib/types";
import { percentOff, priceLabel } from "@/lib/format";
import { ShoePlaceholder } from "./Logo";
import { ShoeOnPodium } from "./ShoeOnPodium";
import { SafeImg } from "./SafeImg";
import { productPath } from "@/lib/urls";

// One product colour. The whole card is one link; sizes are chosen on the product page.
// `hideTag`: a tag not worth repeating, e.g. "New arrival" inside the New arrivals row.
export function ProductCard({ product, eager = false, hideTag }: { product: Card; eager?: boolean; hideTag?: string }) {
  const own = product.colors[0];
  const image = own?.image || null;
  const more = product.colors.length - 1;
  // Discount of the cheapest size range, against that range's own MRP.
  const off = percentOff(product.price_min, product.price_min_mrp);
  const href = productPath(product);
  const tag = product.tags.find((t) => t !== hideTag);
  return (
    <article className={`card${product.in_stock ? "" : " card-out"}`}>
      <Link href={href} className="card-link">
        <div className="tile card-tile">
          {image && own?.podium ? (
            <ShoeOnPodium src={image} alt="" podium={own.podium} lazy={!eager} />
          ) : image ? (
            <SafeImg src={image} alt="" loading={eager ? "eager" : "lazy"} decoding="async" width={400} height={400} />
          ) : (
            <ShoePlaceholder />
          )}
          {off && (
            <span className="card-off">
              {off}% OFF<span className="sr-only">, </span>
            </span>
          )}
          {tag && product.in_stock && <span className="card-tag">{tag}</span>}
          {!product.in_stock && <span className="card-tag card-tag-out">Out of stock</span>}
        </div>
        <div className="card-body">
          <h3 className="card-title">{product.name}</h3>
          <p className="card-price">
            <b>{priceLabel(product.price_min, product.price_max)}</b>
            {product.price_min !== null && (product.price_min_mrp ?? 0) > product.price_min && (
              <s>
                <span className="sr-only">MRP </span>
                {priceLabel(product.mrp_min, product.mrp_max)}
              </s>
            )}
          </p>
          <p className="card-meta">
            {own?.color}
            {more > 0 && ` · ${more + 1} colours`}
          </p>
          {product.age_groups?.length > 0 && (
            <p className="card-meta">Age {product.age_groups.map((g) => g.label).join(", ")}</p>
          )}
        </div>
      </Link>
    </article>
  );
}

export function ProductGridSkeleton({ count = 8, rail = false }: { count?: number; rail?: boolean }) {
  return (
    <div className={rail ? "rail" : "grid"} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton">
          <div className="tile" />
          <div className="card-body">
            <span className="sk-line" />
            <span className="sk-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}
