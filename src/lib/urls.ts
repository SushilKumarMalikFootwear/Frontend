// Website addresses for categories and products, e.g.
//   /child-sports-shoes/
//   /child-sports-shoes/kats-supreme-18-purple/
// Once Google knows an address it should stay the same, so these are built only
// from the category name and the product's slug (sent by the backend).

/** Same rule as the backend's slugify: lower case, letters and digits joined by "-". */
export function slugify(text: string): string {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function categoryPath(category: string): string {
  return `/${slugify(category)}/`;
}

/** The product's own page; the old ?id= page when the backend sends no slug yet. */
export function productPath(p: { category: string; slug?: string; id: string }): string {
  if (p.slug && p.category) return `/${slugify(p.category)}/${p.slug}/`;
  return legacyProductPath(p.id);
}

/** Works for any product, even one added after the last build. */
export function legacyProductPath(id: string): string {
  return `/product/?id=${encodeURIComponent(id)}`;
}

/** Full address (for Google, link previews and the sitemap). */
export function absoluteUrl(path: string): string {
  return new URL(path, process.env.NEXT_PUBLIC_SITE_URL).toString();
}

/** Address of a product list for one tag, used by the home page rows. */
export function tagPath(tag: string, limit: number): string {
  return `/public/products?tag=${encodeURIComponent(tag)}&limit=${limit}`;
}

/** The shop's product-list request; build-time data for category pages uses the same address. */
export function listPath(filters: Record<string, string>): string {
  return `/public/products?${new URLSearchParams({ ...filters, limit: "24" }).toString()}`;
}
