"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useApi } from "@/lib/useApi";
import type { Colour, ProductDetail, Size, StoreInfo } from "@/lib/types";
import { percentOff, priceLabel, rupees, waLink } from "@/lib/format";
import { addToCart, MAX_QTY } from "@/lib/store";
import { ShoePlaceholder } from "@/components/Logo";
import { ShoeOnPodium } from "@/components/ShoeOnPodium";
import { categoryPath, productPath } from "@/lib/urls";
import { productTitle } from "@/lib/seo";

// How long the photo area waits for live data before showing the built copy's photos.
const PHOTO_WAIT_MS = 4000;

/** A product's own page (/category/product/): shows the built copy at once, then live prices and stock. */
export function ProductLive({ initial }: { initial: ProductDetail }) {
  const { data, error } = useApi<{ product: ProductDetail }>(`/public/products/${encodeURIComponent(initial.selected_color)}`);
  const { data: store } = useApi<StoreInfo>("/public/store");
  // Photos may have changed since the build (e.g. a website photo added), so the
  // photo area waits for live data instead of showing the old photo first.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), PHOTO_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);
  if (error) return <NotFound message={error} />;
  const product = data?.product ?? initial;
  return (
    <Picker
      key={`${product.id}|${product.selected_color}`}
      product={product}
      whatsapp={store?.whatsapp || null}
      photosReady={Boolean(data) || waited}
    />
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
  const [added, setAdded] = useState(false);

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
    setAdded(false);
  }

  function add(goToCart: boolean) {
    // No size picked yet: add it anyway; the size is chosen in the cart before ordering.
    if (colour.price_min === null) return;
    addToCart({
      sku: selected ? selected.sku : "",
      size: selected ? selected.size : "",
      quantity: qty,
      group_id: colour.id, // links the cart line back to this colour
      name,
      color: colour.color,
      price: selected ? selected.price : colour.price_min,
      mrp: selected ? selected.mrp : colour.price_min_mrp,
      image: media.find((m) => m.type === "image")?.url || null,
    });
    if (goToCart) router.push("/cart/");
    else setAdded(true);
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
              <img src={shown.url} alt={`${name} in ${colour.color}`} />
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
                    <img src={m.url} alt="" />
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
                      {img ? <img src={img} alt="" /> : <span className="dot" />}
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
            <div className="sizes">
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
                    setAdded(false);
                  }}
                >
                  {s.size}
                </button>
              ))}
            </div>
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
              <div className="buy">
                <button type="button" className="btn" onClick={() => add(false)}>
                  {added ? "Added ✓" : "Add to cart"}
                </button>
                <button type="button" className="btn btn-gold" onClick={() => add(true)}>
                  Buy now
                </button>
              </div>
              {!selected && (
                <p className="muted" style={{ fontSize: ".85rem" }}>
                  Pick your size now, or choose it in the cart before ordering.
                </p>
              )}
              {added && (
                <p className="notice notice-ok">
                  Added to your cart. <Link href="/cart/">Go to cart →</Link>
                </p>
              )}
            </>
          ) : (
            <p className="notice">This colour is out of stock right now. Ask us on WhatsApp and we&apos;ll tell you when it&apos;s back.</p>
          )}

          {whatsapp && (
            <a
              className="btn btn-wa"
              href={waLink(whatsapp, askText)}
              // Add this page's address when tapped (it is only known in the browser).
              onClick={(e) => (e.currentTarget.href = waLink(whatsapp, `${askText} ${window.location.href}`))}
              target="_blank"
              rel="noopener noreferrer"
            >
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
