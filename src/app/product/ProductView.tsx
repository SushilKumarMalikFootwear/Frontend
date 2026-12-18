"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useApi } from "@/lib/useApi";
import type { Colour, ProductDetail, Size, StoreInfo } from "@/lib/types";
import { percentOff, priceLabel, rupees, waLink } from "@/lib/format";
import { addToCart, MAX_QTY } from "@/lib/store";
import { ShoePlaceholder } from "@/components/Logo";
import { ShoeOnPodium } from "@/components/ShoeOnPodium";
import { SafeImg } from "@/components/SafeImg";
import { LoadError } from "@/components/LoadError";
import { categoryPath, productPath } from "@/lib/urls";
import { productTitle } from "@/lib/seo";

// How long the photo area waits for live data before showing the built copy's photos.
const PHOTO_WAIT_MS = 4000;

/** A product's own page (/category/product/): shows the built copy at once, then live prices and stock. */
export function ProductLive({ initial }: { initial: ProductDetail }) {
  const { data, error, status, reload } = useApi<{ product: ProductDetail }>(`/public/products/${encodeURIComponent(initial.selected_color)}`);
  const { data: store } = useApi<StoreInfo>("/public/store");
  // Photos may have changed since the build (e.g. a website photo added), so the
  // photo area waits for live data instead of showing the old photo first.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), PHOTO_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);
  // Removed from the shop: say so. Any other failure: keep the built copy and offer a retry.
  if (error && status === 404) return <NotFound message={error} />;
  const product = data?.product ?? initial;
  return (
    <>
      {error && <LoadError message="Couldn't check the latest prices and stock." onRetry={reload} />}
      <Picker
        key={`${product.id}|${product.selected_color}`}
        product={product}
        whatsapp={store?.whatsapp || null}
        photosReady={Boolean(data) || Boolean(error) || waited}
      />
    </>
  );
}

/**
 * The old /product/?id= page. Still used for products added after the last build
 * and for links shared earlier; moves to the product's own page when it exists.
 */
export function ProductView() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { data, error, loading } = useApi<{ product: ProductDetail }>(id ? `/public/products/${encodeURIComponent(id)}` : null);
  const { data: store } = useApi<StoreInfo>("/public/store");

  const product = data?.product;
  const colour = product?.colors.find((c) => c.id === product.selected_color);
  const ownPage = product && colour?.slug ? productPath({ category: product.category, slug: colour.slug, id: colour.id }) : null;
  useEffect(() => {
    if (!ownPage || ownPage.startsWith("/product/")) return;
    let cancelled = false;
    // Only move if that page was built (a brand-new product has none until the next build).
    fetch(ownPage, { method: "HEAD" })
      .then((r) => r.ok && !cancelled && router.replace(ownPage))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [ownPage, router]);

  if (!id) return <NotFound />;
  if (loading) return <p className="section muted">Loading…</p>;
  if (error) return <NotFound message={error} />;
  if (!product) return null;
  // Remount the picker when the product changes so selections reset.
  return <Picker key={`${product.id}|${product.selected_color}`} product={product} whatsapp={store?.whatsapp || null} />;
}

// Children's footwear: which sizes suit which age, or the age for the chosen size.
function AgeGuide({ colour, selected }: { colour: Colour; selected: Size | null }) {
  if (!colour.age_groups?.length) return null; // older backend: no age data
  const label = new Map(colour.age_groups.map((a) => [a.id, a.label]));
  if (selected) {
    if (!selected.ages?.length) return null;
    return (
      <p className="age-guide">
        Size {selected.size} fits about <b>{selected.ages.map((id) => label.get(id)).join(" or ")}</b>.{" "}
        <Link href="/size-guide/">Size guide</Link>
      </p>
    );
  }
  return (
    <div className="age-guide">
      <span>Age guide</span>
      <ul>
        {colour.age_groups.map((a) => {
          const sizes = colour.sizes.filter((s) => s.in_stock && s.ages?.includes(a.id)).map((s) => s.size);
          if (!sizes.length) return null;
          const range = sizes.length > 1 ? `sizes ${sizes[0]} – ${sizes[sizes.length - 1]}` : `size ${sizes[0]}`;
          return (
            <li key={a.id}>
              <b>{a.label}</b>: {range}
            </li>
          );
        })}
      </ul>
      <Link href="/size-guide/">Not sure of the size?</Link>
    </div>
  );
}

function NotFound({ message }: { message?: string }) {
  return (
    <div className="empty section">
      <h1>Product not found</h1>
      <p>{message || "This product may have been removed."}</p>
      <Link href="/shop/" className="btn">
        Browse all footwear
      </Link>
    </div>
  );
}

function Picker({ product, whatsapp, photosReady = true }: { product: ProductDetail; whatsapp: string | null; photosReady?: boolean }) {
  const router = useRouter();
  // Open on the colour whose card was clicked.
  const [colourIndex, setColourIndex] = useState(() =>
    Math.max(0, product.colors.findIndex((c) => c.id === product.selected_color)),
  );
  const [mediaIndex, setMediaIndex] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  // Shown after "Choose a size" is tapped with no size picked.
  const [needSize, setNeedSize] = useState(false);
  const sizesRef = useRef<HTMLDivElement>(null);

  const colour = product.colors[colourIndex];
  const name = colour.name || product.name;
  // The shop's group name as the heading, the exact article under it (once, if they are the same).
  const sameText = (a: string, b: string) => a.replace(/[^a-z0-9]/gi, "").toUpperCase() === b.replace(/[^a-z0-9]/gi, "").toUpperCase();
  const groupName = product.group_name && !sameText(product.group_name, name) ? product.group_name : "";
  const media = colour.media;
  const shown = media[Math.min(mediaIndex, media.length - 1)];
  const selected = colour.sizes.find((s) => s.size === size && s.in_stock) || null;
  const price = selected ? selected.price : colour.price_min;
  // No size chosen: the cheapest size range's price and its own MRP.
  const mrp = selected ? selected.mrp : colour.price_min_mrp;
  const off = percentOff(price, mrp);

  useEffect(() => {
    document.title = `${productTitle(product, colour)} | N.D. Footwear`;
  }, [product, colour.color]);

  function chooseColour(i: number) {
    setColourIndex(i);
    // Keep the link pointing at the chosen colour, so it can be shared.
    const c = product.colors[i];
    window.history.replaceState(null, "", productPath({ category: product.category, slug: c.slug, id: c.id }));
    setMediaIndex(0);
    setSize(null);
    setNeedSize(false);
  }

  // The one buy action: with a size, add it and go to the cart; without one,
  // bring the sizes into view and focus the first size in stock.
  function buy() {
    if (!selected) {
      setNeedSize(true);
      const first = sizesRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)");
      sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus({ preventScroll: true });
      return;
    }
    addToCart({
      sku: selected.sku,
      size: selected.size,
      quantity: qty,
      group_id: colour.id, // links the cart line back to this colour
      name,
      color: colour.color,
      price: selected.price,
      mrp: selected.mrp,
      image: media.find((m) => m.type === "image")?.url || null,
    });
    router.push("/cart/");
  }

  const askText = `Hi, I'm interested in ${name} (${colour.color})${size ? `, size ${size}` : ""}.`;

  return (
    <>
      <div className="breadcrumb">
        <Link href="/shop/">Shop</Link>
        {product.category && (
          <>
            {" / "}
            <Link href={categoryPath(product.category)}>{product.category}</Link>
          </>
        )}
      </div>
      <div className="product">
        <div className="gallery">
          <div className="gallery-main">
            {!photosReady ? (
              <span className="gallery-loading" aria-label="Loading photos" />
            ) : !shown ? (
              <ShoePlaceholder />
            ) : shown.type === "video" ? (
              <video src={shown.url} controls playsInline muted />
            ) : shown.podium ? (
              <ShoeOnPodium src={shown.url} alt={`${name} in ${colour.color}`} podium={shown.podium} />
            ) : (
              <SafeImg src={shown.url} alt={`${name} in ${colour.color}`} />
            )}
          </div>
          {photosReady && media.length > 1 && (
            <div className="thumbs">
              {media.map((m, i) => (
                <button
                  key={m.url}
                  type="button"
                  className="thumb"
                  aria-pressed={i === mediaIndex}
                  aria-label={`Photo ${i + 1}`}
                  onClick={() => setMediaIndex(i)}
                >
                  {m.type === "video" ? (
                    <span>▶</span>
                  ) : m.podium ? (
                    <ShoeOnPodium src={m.url} alt="" podium={m.podium} lazy />
                  ) : (
                    <SafeImg src={m.url} alt="" fallback={<span />} />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="info">
          {product.tags.length > 0 && (
            <div className="tag-row">
              {product.tags.map((t) => (
                <span key={t} className={`tag${t === "New arrival" || t === "Top selling" ? " tag-auto" : ""}`}>
                  {t}
                </span>
              ))}
            </div>
          )}
          <div>
            <h1>{groupName || name}</h1>
            {groupName && <p className="product-article">Article: {name}</p>}
            <p className="muted">{product.category}</p>
          </div>
          <div className="price">
            <b>{selected ? rupees(selected.price) : priceLabel(colour.price_min, colour.price_max)}</b>
            {mrp && price !== null && mrp > price && (
              <s>MRP {selected ? rupees(mrp) : priceLabel(colour.mrp_min, colour.mrp_max)}</s>
            )}
            {off && <em>{off}% off</em>}
          </div>

          {product.colors.length > 1 && (
            <div>
              <div className="option-label">
                Colour: <strong>{colour.color}</strong>
              </div>
              <div className="colours">
                {product.colors.map((c, i) => {
                  const img = c.media.find((m) => m.type === "image")?.url;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`colour-btn${c.in_stock ? "" : " soldout"}`}
                      aria-pressed={i === colourIndex}
                      onClick={() => chooseColour(i)}
                    >
                      {img ? <SafeImg src={img} alt="" fallback={<span className="dot" />} /> : <span className="dot" />}
                      {c.color}
                      {!c.in_stock && " (sold out)"}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <div className="option-label">
              Size: <strong>{size || "choose one"}</strong>
            </div>
            <div className="sizes" ref={sizesRef}>
              {colour.sizes.map((s) => (
                <button
                  key={s.size}
                  type="button"
                  className="size-btn"
                  disabled={!s.in_stock}
                  aria-pressed={s.size === size}
                  aria-label={s.in_stock ? `Size ${s.size}, ${rupees(s.price)}` : `Size ${s.size}, out of stock`}
                  onClick={() => {
                    setSize(s.size === size ? null : s.size);
                    setNeedSize(false);
                  }}
                >
                  {s.size}
                </button>
              ))}
            </div>
            {needSize && !selected && (
              <p className="size-hint" role="alert">
                Pick a size first
              </p>
            )}
            <AgeGuide colour={colour} selected={selected} />
          </div>

          {colour.in_stock ? (
            <>
              <div>
                <div className="option-label">Quantity</div>
                <div className="qty">
                  <button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                    −
                  </button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>
                    +
                  </button>
                </div>
              </div>
              {/* Sticks to the bottom of the screen on phones (see .buy-bar). */}
              <div className="buy-bar">
                <button type="button" className="btn btn-gold" onClick={buy}>
                  {selected ? `Add to cart · ${rupees(selected.price * qty)}` : "Choose a size"}
                </button>
              </div>
            </>
          ) : (
            <p className="notice">This colour is out of stock right now. Ask us on WhatsApp and we&apos;ll tell you when it&apos;s back.</p>
          )}

          {whatsapp && (
            <a
              className="wa-link"
              href={waLink(whatsapp, askText)}
              // Add this page's address when tapped (it is only known in the browser).
              onClick={(e) => (e.currentTarget.href = waLink(whatsapp, `${askText} ${window.location.href}`))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true" fill="currentColor">
                <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.9S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5.1 9.9 10 5.2 16 5.2s10.9 4.7 10.9 10.6S22 26.4 16 26.4z" />
              </svg>
              Ask about this on WhatsApp
            </a>
          )}

          <div className="perks">
            <div>
              <b>Pay on confirmation</b> by UPI or cash. No online payment needed.
            </div>
            <div>
              <b>Local delivery</b> in Gurugram, or parcel / Porter to other areas. From ₹30, based on distance.
            </div>
            <div>
              <b>Exchange once</b> within 7 days for another size or product, if unused.{" "}
              <Link href="/returns/">Returns &amp; exchange</Link>
            </div>
            <div>
              <b>Try at our stores:</b> Home store and Sadar Bazar.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
