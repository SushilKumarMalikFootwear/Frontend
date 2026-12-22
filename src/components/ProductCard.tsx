import Link from "next/link";
import type { ProductCard as Card } from "@/lib/types";
import { percentOff, priceLabel } from "@/lib/format";
import { ShoePlaceholder } from "./Logo";
import { ShoeOnPodium } from "./ShoeOnPodium";
import { SafeImg } from "./SafeImg";
import { productPath } from "@/lib/urls";
import { cardLabel, labelKind, type LabelKind } from "@/lib/tags";

// One product colour. The whole card is one link; sizes are chosen on the product page.
// One label (Top selling, New arrival or the shop's own) takes the place of the discount tab.
export function ProductCard({ product, eager = false }: { product: Card; eager?: boolean }) {
  const own = product.colors[0];
  const image = own?.image || null;
  // The small copy for cards when the admin app made one; the full photo is the backup.
  const small = own?.thumb || image;
  const backup = own?.thumb ? image : null;
  const more = product.colors.length - 1;
  // Discount of the cheapest size range, against that range's own MRP.
  const off = percentOff(product.price_min, product.price_min_mrp);
  const href = productPath(product);
  const label = cardLabel(product.tags);
  const kind = label ? labelKind(label) : null;
  return (
    <article className={`card${product.in_stock ? "" : " card-out"}`}>
      <Link href={href} className="card-link">
        <div className="tile card-tile">
          {image && own?.podium ? (
            <ShoeOnPodium src={small as string} backupSrc={backup} alt="" podium={own.podium} lazy={!eager} />
          ) : image ? (
            <SafeImg
              src={small as string}
              backupSrc={backup}
              alt=""
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              width={400}
              height={400}
            />
          ) : (
            <ShoePlaceholder />
          )}
          {label ? (
            <span className={`card-label card-label-${kind}`}>
              {kind && kind !== "own" && <LabelIcon kind={kind} />}
              {label}
              <span className="sr-only">, </span>
            </span>
          ) : off ? (
            <span className="card-label card-label-off">
              <LabelIcon kind="off" />
              {off}% OFF
              <span className="sr-only">, </span>
            </span>
          ) : null}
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

// Star for Top selling, sparkle for New arrival, price tag for a discount.
const ICONS = {
  top: "M12 2l2.9 6.9 7.1.6-5.4 4.7 1.7 7.3L12 17.8 5.7 21.5l1.7-7.3L2 9.5l7.1-.6z",
  new: "M12 1c.6 5.5 3.5 8.4 9 9-5.5.6-8.4 3.5-9 9-.6-5.5-3.5-8.4-9-9 5.5-.6 8.4-3.5 9-9z",
  off: "M3 3h8.6l9.7 9.7-8.6 8.6L3 11.6V3zm4.5 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
};

function LabelIcon({ kind }: { kind: Exclude<LabelKind, "own"> | "off" }) {
  const d = ICONS[kind];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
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
