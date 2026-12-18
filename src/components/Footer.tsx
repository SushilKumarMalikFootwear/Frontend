"use client";
import Link from "next/link";
import { useApi } from "@/lib/useApi";
import type { StoreInfo } from "@/lib/types";
import { Logo } from "./Logo";

const INSTAGRAM = "https://www.instagram.com/nd.footwear/";

export function Footer() {
  const { data } = useApi<StoreInfo>("/public/store");
  const phone = data ? data.whatsapp.replace(/^91/, "") : "";
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Logo tone="gold" height={30} />
          <p>Comfortable footwear for the whole family, from our two stores in Gurugram.</p>
          <a className="insta-link" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            Follow us on Instagram @nd.footwear
          </a>
        </div>
        <div>
          <h2 className="footer-title">Visit us</h2>
          <ul>
            {(data?.stores || []).map((s) => (
              <li key={s.map_url}>
                <a href={s.map_url} target="_blank" rel="noopener noreferrer">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Order &amp; help</h2>
          <ul>
            {phone && (
              <li>
                <a href={`https://wa.me/${data!.whatsapp}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp {phone.slice(0, 5)} {phone.slice(5)}
                </a>
              </li>
            )}
            <li>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <Link href="/size-guide/">Kids&apos; size guide</Link>
            </li>
            <li>
              <Link href="/stores/">Delivery &amp; timings</Link>
            </li>
            <li>
              <Link href="/returns/">Returns &amp; exchange</Link>
            </li>
            <li>
              <Link href="/account/">My orders</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-base">© {new Date().getFullYear()} N.D. Footwear</div>
    </footer>
  );
}
