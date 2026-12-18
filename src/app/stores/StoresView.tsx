"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useApi } from "@/lib/useApi";
import type { Store, StoreInfo } from "@/lib/types";
import { waLink } from "@/lib/format";
import { openStatus, shopNow } from "@/lib/hours";
import { LoadError } from "@/components/LoadError";

// The clock is read only in the browser, once a minute, so the built page and the
// first paint agree (no status), then "Open now" / "Closed now" appears.
function subscribeMinute(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
}
const minuteKey = () => Math.floor(Date.now() / 60_000);
const noKey = () => null;

function useOpenStatus(hours: string | null) {
  const key = useSyncExternalStore(subscribeMinute, minuteKey, noKey);
  return key === null ? null : openStatus(hours, shopNow(new Date(key * 60_000)));
}

function StoreCard({ store, whatsapp }: { store: Store; whatsapp: string }) {
  const status = useOpenStatus(store.hours);
  // "N.D. Footwear (Sadar Bazar)" → "Sadar Bazar"
  const place = store.name.match(/\(([^)]+)\)/)?.[1] ?? store.name;
  const mapSrc = `https://www.google.com/maps?q=${store.lat},${store.lng}&z=16&output=embed`;
  return (
    <article className="store-card">
      <div className="store-map">
        <iframe title={`Map of ${store.name}`} src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
      <div className="store-body">
        <div className="store-top">
          <h2 className="store-name">{place}</h2>
          {status && (
            <span className={`store-status is-${status}`}>
              <span className="store-dot" aria-hidden="true" />
              {status === "open" ? "Open now" : "Closed now"}
            </span>
          )}
        </div>
        <p className="store-hours">
          <ClockIcon />
          {store.hours || "Call or WhatsApp us for today's timings."}
        </p>
        <div className="store-actions">
          <a className="btn btn-primary" href={store.map_url} target="_blank" rel="noopener noreferrer">
            Get directions
          </a>
          <a className="btn" href={waLink(whatsapp, `Hi N.D. Footwear, I'd like to visit your ${place} store.`)} target="_blank" rel="noopener noreferrer">
            WhatsApp the store
          </a>
        </div>
      </div>
    </article>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

const STEPS = [
  { title: "Pick your pair", text: "Browse here or walk into either store. Try sizes on in person." },
  { title: "We confirm on WhatsApp", text: "Every online order is confirmed on call or WhatsApp before it leaves." },
  { title: "Pick up or get it delivered", text: "Local delivery in Gurugram, parcel or Porter elsewhere. Pay by UPI or cash." },
];

export function StoresView({ initial }: { initial?: StoreInfo }) {
  const { data, error, loading, reload } = useApi<StoreInfo>("/public/store", { initial });
  if (loading && !data) return <p className="muted">Loading…</p>;
  if (!data) return <LoadError message={error || "Couldn't load our stores."} onRetry={reload} />;
  const phone = data.whatsapp.replace(/^91/, "");
  return (
    <>
      <ul className="stores">
        {data.stores.map((s) => (
          <li key={s.map_url}>
            <StoreCard store={s} whatsapp={data.whatsapp} />
          </li>
        ))}
      </ul>

      <section className="section" aria-labelledby="how-title">
        <h2 id="how-title">How shopping with us works</h2>
        <ol className="how-steps">
          {STEPS.map((step, i) => (
            <li key={step.title} className="how-step">
              <span className="how-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p className="muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="store-help" aria-labelledby="help-title">
        <div>
          <h2 id="help-title">Questions before you visit?</h2>
          <p className="muted">
            {data.delivery} Delivery starts at ₹30, based on distance. <Link href="/returns/">Delivery, returns &amp; exchange</Link>
          </p>
        </div>
        <a className="btn btn-primary" href={waLink(data.whatsapp, "Hi N.D. Footwear, I have a question.")} target="_blank" rel="noopener noreferrer">
          WhatsApp {phone.slice(0, 5)} {phone.slice(5)}
        </a>
      </section>
    </>
  );
}
