import Link from "next/link";
import type { ProductCard as Card } from "@/lib/types";
import { percentOff, priceLabel } from "@/lib/format";
import { ShoePlaceholder } from "./Logo";
import { CardAddButton } from "./CardAddButton";
import { ShoeOnPodium } from "./ShoeOnPodium";
import { SafeImg } from "./SafeImg";
import { productPath } from "@/lib/urls";

export function ProductCard({ product }: { product: Card }) {
  const own = product.colors[0];
  const image = own?.image || null;
  const more = product.colors.length - 1;
  // Discount of the cheapest size range, against that range's own MRP.
  const off = percentOff(product.price_min, product.price_min_mrp);
  const href = productPath(product);
  return (
    <article className={`card${product.in_stock ? "" : " card-out"}`}>
      <Link href={href} className="card-photo" aria-label={product.name}>
        {!image ? (
          <ShoePlaceholder />
        ) : own?.podium ? (
          <ShoeOnPodium src={image} alt={`${product.name} in ${own.color}`} podium={own.podium} lazy />
        ) : (
          <SafeImg src={image} alt={`${product.name} in ${own?.color}`} loading="lazy" />
        )}
        {product.tags.length > 0 && (
          <span className="card-tags">
            {product.tags.slice(0, 2).map((t) => (
              <span key={t} className={`tag${t === "New arrival" || t === "Top selling" ? " tag-auto" : ""}`}>
                {t}
              </span>
            ))}
          </span>
        )}
      </Link>
      <div className="card-body">
        <Link href={href} className="card-title">
          {product.name}
        </Link>
        <div className="card-sub">{product.category}</div>
        {product.age_groups?.length > 0 && (
          <div className="card-age">Age {product.age_groups.map((g) => g.label).join(", ")}</div>
        )}
        <div className="price">
          <b>{priceLabel(product.price_min, product.price_max)}</b>
          {product.price_min !== null && (product.price_min_mrp ?? 0) > product.price_min && (
            <s>MRP {priceLabel(product.mrp_min, product.mrp_max)}</s>
          )}
          {off && <em>{off}% off</em>}
        </div>
        <div className="card-foot">
          <span className="swatch-count">
            {own?.color}
            {more > 0 && ` · +${more} more colour${more > 1 ? "s" : ""}`}
          </span>
          {!product.in_stock && <span className="out-flag">Out of stock</span>}
        </div>
        <CardAddButton product={product} />
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton">
          <div className="card-photo" />
          <div className="card-body">
            <span className="sk-line" />
            <span className="sk-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}
