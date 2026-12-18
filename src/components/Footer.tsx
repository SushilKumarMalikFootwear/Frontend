"use client";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import type { StoreInfo } from "@/lib/types";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const INSTAGRAM = "https://www.instagram.com/nd.footwear/";

/** Footer with the trust strip. Store details come built into the page (`initial`). */
export function Footer({ initial }: { initial: StoreInfo }) {
  const { data } = useApi<StoreInfo>("/public/store", { initial });
  const info = data || initial;
  const phone = info.whatsapp ? info.whatsapp.replace(/^91/, "") : "";

  return (
    <footer className="site-footer">
      {/* Only facts the shop already publishes: stores, delivery, WhatsApp. */}
      <section className="trust" aria-label="Shopping with us">
        <div className="wrap trust-row">
          <div className="trust-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20H4z" /><path d="M9.5 20v-5h5v5" /></svg>
            <div>
              <h2>{info.stores.length} stores in Gurugram</h2>
              <p>
                <Link href="/stores/">See addresses and timings</Link>
              </p>
            </div>
          </div>
          <div className="trust-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>
            <div>
              <h2>Delivery</h2>
              <p>{info.delivery}</p>
            </div>
          </div>
          <div className="trust-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z" /></svg>
            <div>
              <h2>Questions? WhatsApp us</h2>
              <p>
                {phone ? (
                  <a href={`https://wa.me/${info.whatsapp}`} target="_blank" rel="noopener noreferrer">
                    {phone.slice(0, 5)} {phone.slice(5)}
                  </a>
                ) : (
                  "We reply in shop hours"
                )}
                {" · "}
                <Link href="/returns/">Delivery, returns and exchange</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Logo height={26} />
          <p className="muted">Comfortable footwear for the whole family, from our two stores in Gurugram.</p>
        </div>
        <div>
          <h2 className="footer-title">Shop</h2>
          <ul>
            <li><Link href="/shop/">All footwear</Link></li>
            <li><Link href="/shop/?tag=New%20arrival">New arrivals</Link></li>
            <li><Link href="/shop/?tag=Top%20selling">Top selling</Link></li>
            <li><Link href="/size-guide/">Kids&apos; size guide</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Help</h2>
          <ul>
            <li><Link href="/stores/">Stores and timings</Link></li>
            <li><Link href="/returns/">Returns and exchange</Link></li>
            <li><Link href="/account/">Your orders</Link></li>
            <li>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram @nd.footwear
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-base">
        {/* The built year can differ from the visitor's clock after New Year; the browser's value wins. */}
        <span suppressHydrationWarning>© {new Date().getFullYear()} N.D. Footwear</span>
        <span className="footer-theme">
          Theme <ThemeToggle />
        </span>
      </div>
    </footer>
  );
}
