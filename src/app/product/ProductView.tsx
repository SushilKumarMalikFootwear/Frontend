"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useApi } from "@/lib/useApi";
import type { Colour, ProductDetail, Size, StoreInfo } from "@/lib/types";
import { percentOff, priceLabel, rupees, waLink } from "@/lib/format";
import { addToCart, ensureInCart, MAX_QTY, quantityInCart, type CartItem } from "@/lib/store";
import { ShoePlaceholder } from "@/components/Logo";
import { ShoeOnPodium } from "@/components/ShoeOnPodium";
import { SafeImg } from "@/components/SafeImg";
import { LoadError } from "@/components/LoadError";
import { categoryPath, listPath, productPath } from "@/lib/urls";
import { ProductRail } from "../HomeSections";
import { productTitle } from "@/lib/seo";
import { swatchBackground, swatchColours } from "@/lib/swatch";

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

function PerkIcon({ d }: { d: string }) {
  return (
    <svg className="perk-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function NotFound({ message }: { message?: string }) {
  return (
    <div className="empty section">
      <h1>Product not found</h1>
      <p>{message || "This product may have been removed."}</p>
      <Link href="/shop/" className="btn btn-primary">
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
  // What the last "Add to cart" did.
  const [added, setAdded] = useState<string | null>(null);
  // Shown after "Choose a size" is tapped with no size picked.
  const [needSize, setNeedSize] = useState(false);
  const sizesRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const colour = product.colors[colourIndex];
  const name = colour.name || product.name;
  // The shop's group name as the heading, the exact article under it (once, if they are the same).
  const sameText = (a: string, b: string) => a.replace(/[^a-z0-9]/gi, "").toUpperCase() === b.replace(/[^a-z0-9]/gi, "").toUpperCase();
  const groupName = product.group_name && !sameText(product.group_name, name) ? product.group_name : "";
  const media = colour.media;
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
    trackRef.current?.scrollTo({ left: 0 });
    setSize(null);
    setAdded(null);
    setNeedSize(false);
  }

  // The chosen pair as a cart line. Without a size: brings the sizes into view,
  // focuses the first one in stock and returns null.
  function chosenLine(): CartItem | null {
    if (!selected) {
      setNeedSize(true);
      const first = sizesRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)");
      sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus({ preventScroll: true });
      return null;
    }
    return {
      sku: selected.sku,
      size: selected.size,
      quantity: qty,
      group_id: colour.id, // links the cart line back to this colour
      name,
      color: colour.color,
      price: selected.price,
      mrp: selected.mrp,
      image: media.find((m) => m.type === "image")?.url || null,
    };
  }

  // Add to cart stays on the page, so another size can be added too.
  function add() {
    const line = chosenLine();
    if (!line) return;
    const before = quantityInCart(line);
    addToCart(line);
    const now = quantityInCart(line);
    setAdded(
      now === before
        ? `You already have ${now} of size ${line.size}, the most for one size.`
        : now < before + line.quantity
          ? `You can have up to ${MAX_QTY} of one size. Size ${line.size}: ${now} in cart.`
          : `Added size ${line.size}. ${now} in cart.`,
    );
  }

  function buyNow() {
    const line = chosenLine();
    if (!line) return;
    ensureInCart(line);
    router.push("/cart/");
  }

  // The gallery is a strip to swipe; the counter and thumbnails follow it.
  function onGalleryScroll() {
    const el = trackRef.current;
    if (!el) return;
    setMediaIndex(Math.round(el.scrollLeft / (el.clientWidth || 1)));
  }
  function showMedia(i: number) {
    const el = trackRef.current;
    if (!el) return;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    el.scrollTo({ left: i * el.clientWidth, behavior });
    setMediaIndex(i);
  }

  const askText = `Hi, I'm interested in ${name} (${colour.color})${size ? `, size ${size}` : ""}.`;

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/shop/">Shop</Link>
        {product.category && (
          <>
            <span className="crumb-sep" aria-hidden="true">
              ›
            </span>
            <Link href={categoryPath(product.category)}>{product.category}</Link>
          </>
        )}
      </nav>
      <div className="product">
        <div className="gallery">
          <div className="gallery-main tile">
            {!photosReady ? (
              <span className="gallery-loading" aria-label="Loading photos" />
            ) : media.length === 0 ? (
              <ShoePlaceholder />
            ) : (
              <div className="gallery-track" ref={trackRef} onScroll={onGalleryScroll} aria-label={`Photos of ${name}`} tabIndex={0}>
                {media.map((m, i) =>
                  m.type === "video" ? (
                    <video key={m.url} src={m.url} controls playsInline muted preload="metadata" />
                  ) : m.podium ? (
                    <div key={m.url} className="podium-slide">
                      <ShoeOnPodium
                        src={m.url}
                        alt={i === 0 ? `${name} in ${colour.color}` : `${name} in ${colour.color}, photo ${i + 1}`}
                        podium={m.podium}
                        lazy={i > 0}
                      />
                    </div>
                  ) : (
                    <SafeImg
                      key={m.url}
                      src={m.url}
                      alt={i === 0 ? `${name} in ${colour.color}` : `${name} in ${colour.color}, photo ${i + 1}`}
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : undefined}
                      width={800}
                      height={800}
                    />
                  ),
                )}
              </div>
            )}
            {photosReady && media.length > 1 && (
              <span className="gallery-count" aria-hidden="true">
                {Math.min(mediaIndex, media.length - 1) + 1} / {media.length}
              </span>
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
                  aria-label={`Show photo ${i + 1} of ${media.length}`}
                  onClick={() => showMedia(i)}
                >
                  {m.type === "video" ? (
                    <span>▶</span>
                  ) : m.podium ? (
                    <ShoeOnPodium src={m.url} alt="" podium={m.podium} lazy />
                  ) : (
                    <SafeImg src={m.url} alt="" fallback={<span />} loading="lazy" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="info">
          <div className="info-head">
            {product.tags.length > 0 && <p className="info-tags">{product.tags.join(" · ")}</p>}
            <h1>{groupName || name}</h1>
            {groupName && <p className="product-article">Article {name}</p>}
            <p className="muted">{[product.brand, product.category].filter(Boolean).join(" · ")}</p>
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
                <span>
                  Colour: <strong>{colour.color}</strong>
                </span>
              </div>
              {/* Round swatches; a two-tone shoe is split diagonally. A name the table can't read shows the photo. */}
              <div className="swatches">
                {product.colors.map((c, i) => {
                  const img = c.media.find((m) => m.type === "image")?.url;
                  const colours = swatchColours(c.color);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`swatch${c.in_stock ? "" : " soldout"}`}
                      aria-pressed={i === colourIndex}
                      aria-label={c.in_stock ? c.color : `${c.color}, sold out`}
                      title={c.in_stock ? c.color : `${c.color} (sold out)`}
                      onClick={() => chooseColour(i)}
                    >
                      {colours ? (
                        <span className="swatch-fill" style={{ background: swatchBackground(colours) }} />
                      ) : img ? (
                        <span className="swatch-fill swatch-photo">
                          <SafeImg src={img} alt="" fallback={<span />} />
                        </span>
                      ) : (
                        <span className="swatch-fill" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <div className="option-label">
              <span>
                Size: <strong>{size || "choose one"}</strong>
              </span>
              <Link href="/size-guide/" className="size-guide-link">
                Size guide
              </Link>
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
                    setAdded(null);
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
              <div className="qty-row">
                <span>Quantity</span>
                <div className="qty" role="group" aria-label="Quantity">
                  <button type="button" aria-label="Fewer" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>
                    −
                  </button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" aria-label="More" disabled={qty >= MAX_QTY} onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>
                    +
                  </button>
                </div>
                {qty >= MAX_QTY && <span className="muted small">Max {MAX_QTY} per size</span>}
              </div>
              {/* Both buttons stick to the bottom on phones. */}
              <div className="buy-bar">
                {added && (
                  <p className="added" role="status">
                    <span>{added}</span>
                    <Link href="/cart/">View cart</Link>
                  </p>
                )}
                <button type="button" className="btn buy-btn" onClick={add}>
                  Add to cart
                </button>
                <button type="button" className="btn btn-primary buy-btn" onClick={buyNow}>
                  Buy now
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="notice">This colour is out of stock right now. Ask us on WhatsApp and we&apos;ll tell you when it&apos;s back.</p>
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
            </>
          )}

          <ul className="perks">
            <li>
              <PerkIcon d="M3 7h18v10H3zM3 11h18M7 15h3" />
              <span>
                <b>Pay on confirmation</b> by UPI or cash. No online payment needed.
              </span>
            </li>
            <li>
              <PerkIcon d="M2 7h11v9H2zM13 10h4l3 3v3h-7zM6 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
              <span>
                <b>Local delivery</b> in Gurugram, or parcel / Porter to other areas. From ₹30, based on distance.
              </span>
            </li>
            <li>
              <PerkIcon d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />
              <span>
                <b>Exchange once</b> within 7 days for another size or product, if unused. <Link href="/returns/">Returns &amp; exchange</Link>
              </span>
            </li>
            <li>
              <PerkIcon d="M4 10l1.5-5h13L20 10M4 10v10h16V10M4 10h16M10 20v-5h4v5" />
              <span>
                <b>Try at our stores:</b> Home store and Sadar Bazar. <Link href="/stores/">Timings</Link>
              </span>
            </li>
          </ul>
        </div>
      </div>
      {product.category && (
        <ProductRail
          title={`More in ${product.category}`}
          path={listPath({ category: product.category })}
          href={categoryPath(product.category)}
          skip={(p) => p.id === product.id || p.colors.some((c) => c.id === product.selected_color)}
        />
      )}
    </>
  );
}
