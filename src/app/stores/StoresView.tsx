"use client";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import type { StoreInfo } from "@/lib/types";
import { waLink } from "@/lib/format";
import { LoadError } from "@/components/LoadError";

export function StoresView() {
  const { data, error, loading, reload } = useApi<StoreInfo>("/public/store");
  if (loading) return <p className="muted">Loading…</p>;
  if (error || !data) return <LoadError message={error || "Couldn't load our stores."} onRetry={reload} />;
  const phone = data.whatsapp.replace(/^91/, "");
  return (
    <div style={{ display: "grid", gap: 24 }}>
      <div className="stores">
        {data.stores.map((s) => (
          <div key={s.map_url} className="store-card">
            <h3>{s.name}</h3>
            <p className="muted">{s.hours || "Call or WhatsApp us for today's timings."}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a className="btn" href={s.map_url} target="_blank" rel="noopener noreferrer">
                Get directions
              </a>
            </div>
          </div>
        ))}
      </div>
      <div className="panel" style={{ maxWidth: 640 }}>
        <h2>Delivery</h2>
        <p>{data.delivery}</p>
        <p>
          Delivery charges start at ₹30 and depend on your distance from our store.{" "}
          <Link href="/returns/">Delivery, returns &amp; exchange</Link>
        </p>
        <p className="muted">
          Order on this website or message us directly. We confirm every order on call or WhatsApp before delivery, and you
          pay by UPI or cash.
        </p>
        <div>
          <a className="btn btn-wa" href={waLink(data.whatsapp, "Hi N.D. Footwear, I have a question.")} target="_blank" rel="noopener noreferrer">
            WhatsApp {phone.slice(0, 5)} {phone.slice(5)}
          </a>
        </div>
      </div>
    </div>
  );
}
