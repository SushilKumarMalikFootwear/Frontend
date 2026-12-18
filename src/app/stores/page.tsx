import type { Metadata } from "next";
import { StoresView } from "./StoresView";
import { baseOpenGraph } from "@/lib/seo";
import { storeInfo } from "@/lib/build-data";

export const metadata: Metadata = {
  title: "Our stores",
  description: "Visit N.D. Footwear at our Home store or Sadar Bazar store in Gurugram. Local delivery and parcels.",
  alternates: { canonical: "/stores/" },
  openGraph: {
    ...baseOpenGraph,
    title: "Our stores | N.D. Footwear",
    description: "Visit N.D. Footwear at our Home store or Sadar Bazar store in Gurugram. Local delivery and parcels.",
  },
};

export default async function StoresPage() {
  // Built into the page, so the stores show even while the API is waking up.
  const initial = await storeInfo().catch(() => undefined);
  return (
    <div className="wrap section">
      <header className="stores-hero">
        <div className="eyebrow">Two stores in Gurugram</div>
        <h1 className="doc-title">Come try them on</h1>
        <p className="muted">Shoes for the whole family, kids to grown-ups. Walk in, try every size, or order here and we deliver.</p>
      </header>
      <StoresView initial={initial} />
    </div>
  );
}
