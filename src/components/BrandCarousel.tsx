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

/** One full run of brands. The second run only makes the loop seamless, so it is hidden from screen readers and the Tab key. */
function BrandRun({ copy = false }: { copy?: boolean }) {
  return (
    <ul className={copy ? "brand-run brand-run-copy" : "brand-run"} aria-hidden={copy || undefined}>
      {BRANDS.map((b) => {
        const face = b.logo ? (
          // Lazy: below the fold, and it stops React preloading all 20 logos.
          <img src={`/brands/${b.logo}`} alt={b.name} loading="lazy" decoding="async" />
        ) : (
          <span>{b.name}</span>
        );
        return (
          <li key={b.name}>
            {b.search ? (
              <Link
                className="brand-tile"
                href={`/shop/?q=${encodeURIComponent(b.search)}`}
                prefetch={false}
                tabIndex={copy ? -1 : undefined}
              >
                {face}
              </Link>
            ) : (
              <div className="brand-tile">{face}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function BrandCarousel() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <h2 id="brands-title" className="wrap">
        Brands we deal in
      </h2>
      <div className="brand-window">
        <div className="brand-track">
          <BrandRun />
          <BrandRun copy />
        </div>
      </div>
    </section>
  );
}
