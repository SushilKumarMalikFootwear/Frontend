"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart, useUser } from "@/lib/store";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/shop/", label: "Shop all" },
  { href: "/shop/?tag=New%20arrival", label: "New arrivals" },
  { href: "/shop/?tag=Top%20selling", label: "Top selling" },
  { href: "/stores/", label: "Our stores" },
];

export function Header() {
  const cart = useCart();
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const count = cart.reduce((n, i) => n + i.quantity, 0);

  // On phones the search row opens under the bar; put the cursor in it.
  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  function search(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    setSearchOpen(false);
    router.push(term ? `/shop/?q=${encodeURIComponent(term)}` : "/shop/");
  }

  const accountLabel = user ? (user.name ? user.name.split(" ")[0] : "Account") : "Log in";

  return (
    <header className="site-header">
      <div className="wrap header-bar">
        <Link href="/" className="brand" aria-label="N.D. Footwear home">
          <Logo />
        </Link>

        <nav className="nav-desktop" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <form className={`search${searchOpen ? " open" : ""}`} onSubmit={search} role="search">
          <label htmlFor="site-search" className="sr-only">
            Search shoes
          </label>
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            id="site-search"
            type="search"
            placeholder="Search shoes, brands, colours"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            enterKeyHint="search"
          />
        </form>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn search-toggle"
            aria-label={searchOpen ? "Close search" : "Search"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {searchOpen ? <path d="M6 6l12 12M18 6 6 18" /> : (
                <>
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 4.5 4.5" />
                </>
              )}
            </svg>
          </button>
          {/* Hidden on narrow phones (the footer has one too), so the header fits at 360px. */}
          <span className="header-theme">
            <ThemeToggle />
          </span>
          <Link href={user ? "/account/" : "/login/"} className="icon-btn" aria-label={accountLabel} title={accountLabel}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="8.5" r="3.8" />
              <path d="M4.5 20c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3" />
            </svg>
          </Link>
          <Link href="/cart/" className="icon-btn cart-link" aria-label={count > 0 ? `Cart, ${count} item${count > 1 ? "s" : ""}` : "Cart"}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z" />
              <path d="M9 10V7a3 3 0 0 1 6 0v3" strokeLinecap="round" />
            </svg>
            {count > 0 && <span className="cart-count" aria-hidden="true">{count}</span>}
          </Link>
        </div>
      </div>

      <nav className="nav-phone" aria-label="Main">
        <div className="wrap nav-phone-row">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
