"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Order, User } from "@/lib/types";
import { rupees } from "@/lib/format";
import { logOut, useUser, userStore } from "@/lib/store";
import { EmptyState } from "@/components/EmptyState";

const STATUS_TEXT: Record<Order["status"], string> = {
  NEW: "Received",
  CONFIRMED: "Confirmed",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export function AccountView() {
  const user = useUser();
  if (!user) {
    return (
      <EmptyState
        icon="user"
        title="My account"
        text="Log in to see your orders and use your saved address."
        actions={
          <>
            <Link href="/login/?next=/account/" className="btn btn-primary">
              Log in or sign up
            </Link>
            <Link href="/shop/" className="btn">
              Shop without an account
            </Link>
          </>
        }
      >
        <ul className="auth-perks empty-perks">
          <li>
            <b>Saved address.</b> Checkout fills itself in next time.
          </li>
          <li>
            <b>Your orders in one place.</b> See what you ordered and its status.
          </li>
        </ul>
      </EmptyState>
    );
  }
  return <Account user={user} />;
}

function Account({ user }: { user: User }) {
  const me = useApi<{ user: User }>("/auth/me", { auth: true });
  const orders = useApi<{ orders: Order[] }>("/auth/my-orders", { auth: true });

  // A token that no longer works (expired, or password changed elsewhere) logs the user out.
  useEffect(() => {
    if (me.error && /log in/i.test(me.error)) logOut();
  }, [me.error]);

  return (
    <div className="account">
      <div className="account-head">
        <div>
          <div className="eyebrow">My account</div>
          <h1>{user.name ? `Hello, ${user.name.split(" ")[0]}` : "Hello"}</h1>
          <p className="muted">{user.email}</p>
        </div>
        <button type="button" className="btn" onClick={() => logOut()}>
          Log out
        </button>
      </div>

      <div className="account-grid">
        <section aria-labelledby="orders-title">
          <h2 id="orders-title" className="account-h2">
            My orders
          </h2>
          {orders.loading && <p className="muted">Loading…</p>}
          {orders.error && <p className="notice">{orders.error}</p>}
          {orders.data && orders.data.orders.length === 0 && (
            <div className="account-empty">
              <p className="muted">No orders yet. Your orders will show up here once you place one.</p>
              <Link href="/shop/" className="btn btn-primary">
                Start shopping
              </Link>
            </div>
          )}
          <div className="orders">
            {orders.data?.orders.map((o) => (
              <article key={o.order_no} className="order">
                <header className="order-head">
                  <div>
                    <b className="order-id">Order {o.order_no}</b>
                    <div className="muted order-date">
                      {new Date(o.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <span className={`status status-${o.status}`}>{STATUS_TEXT[o.status]}</span>
                </header>
                <ul className="order-items">
                  {o.items.map((it) => (
                    <li key={`${it.footwear_id}|${it.size}`} className="order-line">
                      <span>
                        <b>{it.name}</b>
                        <span className="muted">
                          {" "}
                          · {it.color} · Size {it.size} × {it.quantity}
                        </span>
                      </span>
                      <span>{rupees(it.price * it.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="order-line muted">
                  <span>Delivery</span>
                  <span>
                    {o.delivery_charge == null
                      ? "Confirmed on call"
                      : o.delivery_charge === 0
                        ? "Free"
                        : rupees(o.delivery_charge)}
                  </span>
                </div>
                <div className="order-line order-total">
                  <span>Total</span>
                  <span>{rupees(o.total + (o.delivery_charge ?? 0))}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <Profile user={me.data?.user || user} />
      </div>
    </div>
  );
}

function Profile({ user }: { user: User }) {
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    line1: user.address?.line1 || "",
    landmark: user.address?.landmark || "",
    city: user.address?.city || "",
    pincode: user.address?.pincode || "",
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const hasAddress = form.line1 || form.city || form.pincode;
      const res = await api<{ user: User }>("/auth/me", {
        method: "PUT",
        auth: true,
        body: {
          name: form.name,
          phone: form.phone,
          ...(hasAddress ? { address: { line1: form.line1, landmark: form.landmark, city: form.city, pincode: form.pincode } } : {}),
        },
      });
      userStore.set(res.user);
      setMsg({ ok: true, text: "Saved." });
    } catch (err) {
      setMsg({ ok: false, text: (err as ApiError).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel account-profile" aria-labelledby="profile-title">
      <div>
        <h2 id="profile-title" className="account-h2">
          Saved details
        </h2>
        <p className="muted">Used to fill in your next order automatically.</p>
      </div>
      <form className="form" onSubmit={save}>
        <div className="form-row">
          <div className="field">
            <label htmlFor="p-name">Name</label>
            <input id="p-name" value={form.name} onChange={set("name")} maxLength={60} />
          </div>
          <div className="field">
            <label htmlFor="p-phone">Mobile</label>
            <input id="p-phone" inputMode="numeric" value={form.phone} onChange={set("phone")} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="p-line1">House no., street, area</label>
          <input id="p-line1" value={form.line1} onChange={set("line1")} maxLength={150} />
        </div>
        <div className="field">
          <label htmlFor="p-landmark">Landmark</label>
          <input id="p-landmark" value={form.landmark} onChange={set("landmark")} maxLength={100} />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="p-city">City</label>
            <input id="p-city" value={form.city} onChange={set("city")} maxLength={60} />
          </div>
          <div className="field">
            <label htmlFor="p-pincode">Pincode</label>
            <input id="p-pincode" inputMode="numeric" value={form.pincode} onChange={set("pincode")} maxLength={6} />
          </div>
        </div>
        {msg && <p className={`notice${msg.ok ? " notice-ok" : ""}`}>{msg.text}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : "Save details"}
        </button>
      </form>
    </section>
  );
}
