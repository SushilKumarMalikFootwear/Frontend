import Link from "next/link";

// Brands we sell, in the order they scroll past.
// To add a logo: save the file in public/brands/ and put its name in `logo`.
// Until then the brand's name is shown as text.
// `search` is the word looked up in the shop; leave it out if we have no products listed.
const BRANDS: { name: string; search?: string; logo?: string }[] = [
  { name: "Action", search: "action", logo: "action.webp" },
  { name: "Lakhani", search: "lakhani", logo: "lakhani.webp" },
  { name: "Flite", search: "flite", logo: "flite.webp" },
  { name: "Relaxo", search: "relaxo", logo: "relaxo.webp" },
  { name: "Bahamas", search: "bahamas", logo: "bahamas.webp" },
  { name: "Lancer", search: "lancer", logo: "lancer.webp" },
  { name: "Kats", search: "kats", logo: "kats.webp" },
  { name: "Paragon", search: "paragon", logo: "paragon.webp" },
  { name: "APL", search: "apl", logo: "apl.webp" },
  { name: "Walkaroo", search: "walkaro", logo: "walkaroo.webp" },
  { name: "Today", search: "today", logo: "today.webp" },
  { name: "Trufit", search: "trufit", logo: "trufit.webp" },
  { name: "Hyfex", search: "hyfex", logo: "hyfex.webp" },
  { name: "Orose", logo: "orose.webp" },
  { name: "Rivaldo", search: "rivaldo", logo: "rivaldo.webp" },
  { name: "Vintex", search: "vintex", logo: "vintex.webp" },
  { name: "Jojo", search: "jojo", logo: "jojo.webp" },
  { name: "Aaptus", search: "aaptus", logo: "aaptus.webp" },
  { name: "Combit", search: "combit", logo: "combit.webp" },
  { name: "Welco", search: "welco", logo: "welco.webp" },
];

/** Brands we stock: one row to swipe on phones, a wrapping grid on wide screens. */
function BrandTile({ brand, hidden }: { brand: (typeof BRANDS)[number]; hidden?: boolean }) {
  const face = brand.logo ? (
    // Lazy: below the fold, so the logos never hold up the page.
    <img src={`/brands/${brand.logo}`} alt={hidden ? "" : brand.name} loading="lazy" decoding="async" width={120} height={60} />
  ) : (
    <span>{brand.name}</span>
  );
  return brand.search ? (
    <Link href={`/shop/?q=${encodeURIComponent(brand.search)}`} className="brand-tile" tabIndex={hidden ? -1 : undefined}>
      {face}
    </Link>
  ) : (
    <div className="brand-tile">{face}</div>
  );
}

/**
 * Logos that drift slowly sideways in a seamless loop (the list is drawn twice;
 * the copy is hidden from screen readers and the keyboard). Hovering or tabbing
 * in pauses it; with reduced motion it is a plain row to swipe.
 */
export function BrandRow() {
  return (
    <section className="section brands" aria-labelledby="brands-title">
      <div className="wrap section-head">
        <h2 id="brands-title">Brands we stock</h2>
      </div>
      <div className="brand-marquee">
        <div className="brand-track">
          <ul className="brand-set">
            {BRANDS.map((b) => (
              <li key={b.name}>
                <BrandTile brand={b} />
              </li>
            ))}
          </ul>
          <ul className="brand-set" aria-hidden="true">
            {BRANDS.map((b) => (
              <li key={b.name}>
                <BrandTile brand={b} hidden />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
