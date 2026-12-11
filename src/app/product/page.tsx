import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductView } from "./ProductView";

// The old ?id= address: each product has its own page, so keep this one out of search results.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function ProductPage() {
  return (
    <div className="wrap">
      <Suspense fallback={<p className="section muted">Loading…</p>}>
        <ProductView />
      </Suspense>
    </div>
  );
}
