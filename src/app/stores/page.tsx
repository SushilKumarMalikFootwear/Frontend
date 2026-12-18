import type { Metadata } from "next";
import { StoresView } from "./StoresView";
import { baseOpenGraph } from "@/lib/seo";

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

export default function StoresPage() {
  return (
    <div className="wrap section">
      <div className="eyebrow">Visit or order</div>
      <h1 style={{ margin: "8px 0 24px" }}>Our stores</h1>
      <StoresView />
    </div>
  );
}
