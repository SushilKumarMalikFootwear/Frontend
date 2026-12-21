"use client";
import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { ProductRail } from "../HomeSections";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Order, ProductDetail, Size } from "@/lib/types";
import { rupees } from "@/lib/format";
import { fieldError, type CheckoutField } from "@/lib/checkout";
import {
  CartItem,
  chooseSize,
  lineKey,
  removeFromCart,
  replaceCart,
  setQuantity,
  useCart,
  useUser,
  MAX_QTY,
} from "@/lib/store";
import { ShoePlaceholder } from "@/components/Logo";
import { SafeImg } from "@/components/SafeImg";
import { legacyProductPath } from "@/lib/urls";

type Placed = { order: Order; whatsapp_url: string };

// Checked fields, in page order (the first with a problem gets focus).
const CHECKED: CheckoutField[] = ["name", "phone", "line1", "city", "pincode"];

/** True when the order may or may not have been saved (no answer, or a server error). */
function outcomeUnknown(err: ApiError): boolean {
  return err.status === 0 || err.status >= 500;
}

/** What to show when placing the order fails, saying whether anything was ordered. */
function orderFailure(err: ApiError): string {
  if (outcomeUnknown(err)) {
    // Placing it again could make a duplicate, so check first.
    return "We couldn't reach the shop, so we don't know if the order went through. WhatsApp us to check before placing it again.";
  }
  return `${err.message} Nothing was ordered.`;
}

export function CartView() {
  const cart = useCart();
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  // Sizes of each colour in the cart, keyed by the colour's id (CartItem.group_id).
  const [sizesByColour, setSizesByColour] = useState<Map<string, Size[]>>(new Map());
  // Unsized lines turn red only after the customer tries to order.
  const [triedOrder, setTriedOrder] = useState(false);
  useRefreshPrices(cart, setUnavailable, setSizesByColour);

  if (placed) return <Success placed={placed} />;

  if (cart.length === 0) {
    return (
      <>
        <EmptyState
          icon="bag"
          title="Your cart is empty"
          text="Pick a pair you like and it will show up here."
          actions={
            <>
              <Link href="/shop/" className="btn btn-primary">
                Shop footwear
              </Link>
              <Link href="/shop/?tag=New%20arrival" className="btn">
                See new arrivals
              </Link>
            </>
          }
        />
        <ProductRail title="New arrivals" tag="New arrival" />
      </>
    );
  }

  // Only lines with a size have a real price; the rest are counted once a size is chosen.
  const sized = cart.filter((i) => i.size);
  const total = sized.reduce((n, i) => n + i.price * i.quantity, 0);
  const pairs = sized.reduce((n, i) => n + i.quantity, 0);
  const noSize = cart.length - sized.length;

  function askForSizes() {
    setTriedOrder(true);
    document.querySelector<HTMLButtonElement>("[data-unsized] button:not(:disabled)")?.focus();
  }

  return (
    <div className="cart-layout">
      <section aria-labelledby="cart-title">
        <div className="cart-head">
          <h1 id="cart-title" className="cart-title">
            Your cart <span className="muted">({cart.reduce((n, i) => n + i.quantity, 0)})</span>
          </h1>
          <Link href="/shop/" className="cart-continue">
            Continue shopping
          </Link>
        </div>
        <div className="cart-items">
          {cart.map((item) => {
            const key = lineKey(item);
            const gone = unavailable.has(key);
            const sizes = sizesByColour.get(item.group_id) || [];
            return (
              <div key={key} className={`cart-item${gone ? " unavailable" : ""}${!item.size && triedOrder ? " needs-size" : ""}`}>
                {/* The old address works for every product and moves to its own page when there is one. */}
                <Link href={legacyProductPath(item.group_id)} className="tile cart-thumb" aria-label={item.name}>
                  {item.image ? <SafeImg src={item.image} alt="" width={160} height={160} /> : <ShoePlaceholder />}
                </Link>
                <div className="cart-main">
                  <h2 className="cart-name">{item.name}</h2>
                  <div className="meta">
                    {item.color} · {item.size ? `${rupees(item.price)} each` : "Choose a size to see the price"}
                  </div>
                  {/* Size buttons, like the product page. The current size stays listed before the live sizes load. */}
                  <div
                    className="cart-sizes"
                    role="group"
                    aria-label={`Size for ${item.name}`}
                    aria-invalid={!item.size && triedOrder ? true : undefined}
                    data-unsized={item.size ? undefined : ""}
                  >
                    <span className="cart-sizes-label">{item.size ? "Size" : "Choose a size"}</span>
                    <div className="cart-size-row">
                      {item.size && !sizes.some((s) => s.sku === item.sku && s.size === item.size) && (
                        <button type="button" className="cart-size" aria-pressed="true">
                          {item.size}
                        </button>
                      )}
                      {sizes.map((s) => (
                        <button
                          key={`${s.sku}|${s.size}`}
                          type="button"
                          className="cart-size"
                          aria-pressed={s.sku === item.sku && s.size === item.size}
                          disabled={!s.in_stock}
                          aria-label={s.in_stock ? `Size ${s.size}` : `Size ${s.size}, sold out`}
                          onClick={() => chooseSize(key, s)}
                        >
                          {s.size}
                        </button>
                      ))}
                    </div>
                  </div>
                  {gone && <p className="cart-gone">No longer in stock. Remove it to order the rest.</p>}
                </div>
                <div className="cart-side">
                  <div className="qty">
                    <button type="button" aria-label="Fewer" onClick={() => setQuantity(key, item.quantity - 1)}>
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="More"
                      disabled={item.quantity >= MAX_QTY}
                      onClick={() => setQuantity(key, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  {item.quantity >= MAX_QTY && <span className="muted small">Max {MAX_QTY} per size</span>}
                  <b className="cart-line-total">{item.size ? rupees(item.price * item.quantity) : ""}</b>
                </div>
                <button
                  type="button"
                  className="cart-remove"
                  onClick={() => removeFromCart(key)}
                  aria-label={`Remove ${item.name} from cart`}
                  title="Remove"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      </section>
      <Checkout
        cart={cart}
        total={total}
        pairs={pairs}
        noSize={noSize}
        blocked={cart.some((i) => unavailable.has(lineKey(i)))}
        onNeedSize={askForSizes}
        onPlaced={(p) => {
          replaceCart([]);
          setPlaced(p);
          window.scrollTo({ top: 0 });
        }}
        onUnavailable={(keys) => setUnavailable(new Set(keys))}
      />
      <CheckoutBar total={total} />
    </div>
  );
}

/**
 * Phones: the delivery form sits under the cart, so a bar at the bottom shows
 * the total and jumps to it. It hides once the form is on screen.
 */
function CheckoutBar({ total }: { total: number }) {
  const [formVisible, setFormVisible] = useState(true);
  useEffect(() => {
    const form = document.getElementById("checkout");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);
  if (formVisible) return null;
  return (
    <div className="checkout-bar">
      <span>
        <span className="muted small">Total</span>
        <b>{rupees(total)}</b>
      </span>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          const form = document.getElementById("checkout");
          form?.scrollIntoView({
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          });
          document.getElementById("name")?.focus({ preventScroll: true });
        }}
      >
        Checkout
      </button>
    </div>
  );
}

// Re-checks prices and stock for items in the cart, since they may have changed,
// and loads each colour's sizes for the size pickers.
function useRefreshPrices(
  cart: CartItem[],
  setUnavailable: (s: Set<string>) => void,
  setSizesByColour: (m: Map<string, Size[]>) => void,
) {
  const groupIds = [...new Set(cart.map((i) => i.group_id))].sort().join(",");
  useEffect(() => {
    if (!groupIds) return;
    let cancelled = false;
    Promise.all(
      groupIds.split(",").map((id) =>
        api<{ product: ProductDetail }>(`/public/products/${encodeURIComponent(id)}`).then(
          (r) => r.product,
          () => null,
        ),
      ),
    ).then((products) => {
      if (cancelled) return;
      const sizes = new Map<string, { price: number; mrp: number | null; in_stock: boolean }>();
      const byColour = new Map<string, Size[]>();
      const colourPrice = new Map<string, { price: number | null; mrp: number | null }>();
      for (const p of products) {
        if (!p) continue;
        for (const c of p.colors) {
          for (const s of c.sizes) sizes.set(`${s.sku}|${s.size}`, s);
          byColour.set(c.id, c.sizes);
          colourPrice.set(c.id, { price: c.price_min, mrp: c.price_min_mrp });
        }
      }
      setSizesByColour(byColour);
      const gone = new Set<string>();
      let changed = false;
      const current = cart;
      const next = current.map((item) => {
        if (!item.size) {
          // No size yet: only check the colour is still for sale, and refresh its "from" price.
          const live = colourPrice.get(item.group_id);
          if (!live || live.price === null) {
            gone.add(lineKey(item));
            return item;
          }
          if (live.price !== item.price || live.mrp !== item.mrp) {
            changed = true;
            return { ...item, price: live.price, mrp: live.mrp };
          }
          return item;
        }
        const live = sizes.get(`${item.sku}|${item.size}`);
        if (!live || !live.in_stock) {
          gone.add(lineKey(item));
          return item;
        }
        if (live.price !== item.price || live.mrp !== item.mrp) {
          changed = true;
          return { ...item, price: live.price, mrp: live.mrp };
        }
        return item;
      });
      if (changed) replaceCart(next);
      setUnavailable(gone);
    });
    return () => {
      cancelled = true;
    };
    // Only re-check when the set of products changes, not on quantity edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupIds]);
}

function Checkout({
  cart,
  total,
  pairs,
  noSize,
  blocked,
  onNeedSize,
  onPlaced,
  onUnavailable,
}: {
  cart: CartItem[];
  total: number;
  pairs: number;
  noSize: number;
  blocked: boolean;
  onNeedSize: () => void;
  onPlaced: (p: Placed) => void;
  onUnavailable: (keys: string[]) => void;
}) {
  const user = useUser();
  const [form, setForm] = useState(() => ({
    name: user?.name || "",
    phone: user?.phone || "",
    line1: user?.address?.line1 || "",
    line2: user?.address?.line2 || "",
    landmark: user?.address?.landmark || "",
    city: user?.address?.city || "Gurugram",
    pincode: user?.address?.pincode || "",
    note: "",
    website: "",
  }));
  const [error, setError] = useState<string | null>(null);
  // "Try again" only when we know nothing was ordered.
  const [canRetry, setCanRetry] = useState(false);
  const [busy, setBusy] = useState(false);
  // Fields are checked when the customer leaves them, then again on every edit.
  const [touched, setTouched] = useState<Partial<Record<CheckoutField, boolean>>>({});
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const touch = (k: CheckoutField) => () => setTouched((t) => (t[k] ? t : { ...t, [k]: true }));
  const errorFor = (k: CheckoutField) => (touched[k] ? fieldError(k, form[k]) : null);
  // Props for a checked input: blur check, error state and its message link.
  const checked = (k: CheckoutField) => {
    const err = errorFor(k);
    return {
      id: k,
      value: form[k],
      onChange: set(k),
      onBlur: touch(k),
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? `${k}-error` : undefined,
    };
  };
  const fieldMessage = (k: CheckoutField) => {
    const err = errorFor(k);
    return err ? (
      <span className="field-error" id={`${k}-error`}>
        {err}
      </span>
    ) : null;
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setCanRetry(false);
    const firstBad = CHECKED.find((k) => fieldError(k, form[k]));
    if (firstBad) {
      setTouched(Object.fromEntries(CHECKED.map((k) => [k, true])));
      document.getElementById(firstBad)?.focus();
      return;
    }
    if (noSize > 0) {
      onNeedSize(); // sizes are required to order: point at the first line without one
      return;
    }
    setBusy(true);
    try {
      const res = await api<Placed>("/public/orders", {
        method: "POST",
        auth: true,
        body: {
          name: form.name,
          phone: form.phone,
          address: {
            line1: form.line1,
            line2: form.line2,
            landmark: form.landmark,
            city: form.city,
            pincode: form.pincode,
          },
          note: form.note,
          website: form.website,
          items: cart.map((i) => ({ sku: i.sku, size: i.size, quantity: i.quantity })),
        },
      });
      onPlaced(res);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 409 && Array.isArray(apiErr.data.unavailable)) {
        onUnavailable(apiErr.data.unavailable as string[]);
      }
      setError(orderFailure(apiErr));
      setCanRetry(!outcomeUnknown(apiErr));
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="panel checkout" id="checkout" aria-labelledby="checkout-title">
      <ol className="steps" aria-label="How ordering works">
        <li aria-current="step">
          <span>1</span> Place order
        </li>
        <li>
          <span>2</span> Send it on WhatsApp
        </li>
      </ol>
      <h2 id="checkout-title">Delivery details</h2>
      {!user && (
        <p className="muted small">
          No account needed. <Link href="/login/?next=/cart/">Log in</Link> to save your address and see past orders.
        </p>
      )}
      <form className="form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input {...checked("name")} required maxLength={60} autoComplete="name" />
          {fieldMessage("name")}
        </div>
        <div className="field">
          <label htmlFor="phone">Mobile number</label>
          <input {...checked("phone")} required type="tel" inputMode="tel" autoComplete="tel-national" placeholder="10-digit mobile" />
          {fieldMessage("phone")}
          <span className="hint">Why we ask: we call or WhatsApp you on this number to confirm the order.</span>
        </div>
        <div className="field">
          <label htmlFor="line1">House no., street, area</label>
          <input {...checked("line1")} required maxLength={150} autoComplete="address-line1" />
          {fieldMessage("line1")}
        </div>
        <div className="field">
          <label htmlFor="landmark">Landmark (optional)</label>
          <input id="landmark" maxLength={100} value={form.landmark} onChange={set("landmark")} />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="city">City</label>
            <input {...checked("city")} required maxLength={60} autoComplete="address-level2" />
            {fieldMessage("city")}
          </div>
          <div className="field">
            <label htmlFor="pincode">Pincode</label>
            <input {...checked("pincode")} required inputMode="numeric" maxLength={7} autoComplete="postal-code" />
            {fieldMessage("pincode")}
          </div>
        </div>
        <div className="field">
          <label htmlFor="note">Note for us (optional)</label>
          <textarea
            id="note"
            rows={2}
            maxLength={300}
            value={form.note}
            onChange={set("note")}
            placeholder="Call before delivery"
          />
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Leave this empty</label>
          <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
        </div>

        <div className="totals">
          <div>
            <span>
              {pairs} {pairs === 1 ? "pair" : "pairs"}
            </span>
            <span>{rupees(total)}</span>
          </div>
          <div className="muted small">
            <span>Delivery</span>
            <span>From ₹30, confirmed on call</span>
          </div>
          <div className="grand">
            <span>Total</span>
            <span>{rupees(total)}</span>
          </div>
        </div>

        {noSize > 0 && (
          <p className="notice notice-info" role="status">
            Choose a size for {noSize === 1 ? "1 item" : `${noSize} items`} in your cart to place the order.
          </p>
        )}
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="btn btn-primary btn-block place-order"
          disabled={busy || blocked}
          aria-busy={busy}
        >
          {busy
            ? "Placing order…"
            : canRetry && !blocked
              ? "Try again"
              : total > 0
                ? `Place order · ${rupees(total)}`
                : "Place order"}
        </button>
        <p className="muted small center">No payment now. We confirm your order, then you pay by UPI or cash.</p>
        <p className="muted small center">
          Delivery charges start at ₹30 and depend on your distance from our store. Returns only for unused products
          with a manufacturing defect; one exchange within 7 days on unused products in the original box.{" "}
          <Link href="/returns/">Delivery, returns &amp; exchange</Link>
        </p>
      </form>
    </aside>
  );
}

function Success({ placed }: { placed: Placed }) {
  const { order, whatsapp_url } = placed;
  return (
    <div className="success enter">
      <ol className="steps" aria-label="How ordering works">
        <li className="done">
          <span aria-hidden="true">✓</span> Order placed
        </li>
        <li aria-current="step">
          <span>2</span> Send it on WhatsApp
        </li>
      </ol>
      <p className="order-no">
        <span className="muted">Order number</span>
        <b>{order.order_no}</b>
      </p>
      <h1>One last step: send it to us on WhatsApp</h1>
      <p className="muted success-lead">
        WhatsApp opens with your order already written. Press send, and we&apos;ll confirm availability, delivery and
        payment with you.
      </p>
      <a href={whatsapp_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-wa-send">
        Send order on WhatsApp
      </a>
      <div className="panel receipt">
        {order.items.map((it) => (
          <div key={`${it.footwear_id}|${it.size}`} className="receipt-row">
            <span>
              {it.name} · {it.color} · Size {it.size} × {it.quantity}
            </span>
            <span className="num">{rupees(it.price * it.quantity)}</span>
          </div>
        ))}
        <div className="totals">
          <div className="grand">
            <span>Total</span>
            <span>{rupees(order.total)}</span>
          </div>
        </div>
      </div>
      <Link href="/shop/" className="btn btn-quiet">
        Continue shopping
      </Link>
    </div>
  );
}
