"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { ProductDetail } from "@/lib/types";
import { legacyProductPath } from "@/lib/urls";

// A product address with no built page (added after the last build, or its
// category was renamed): look the product up by its slug and open it anyway.
export function NotFoundLookup() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const parts = window.location.pathname.split("/").filter(Boolean);
    const lookUp = async () => {
      if (parts.length !== 2) throw new Error("not a product address");
      const { product } = await api<{ product: ProductDetail }>(`/public/products/${encodeURIComponent(parts[1])}`);
      router.replace(legacyProductPath(product.selected_color));
    };
    lookUp().catch(() => setChecking(false));
  }, [router]);

  if (checking) return <p className="wrap section muted">Loading…</p>;
  return (
    <div className="wrap empty section">
      <h1>Page not found</h1>
      <p className="muted">This page may have moved, or the link has a typo.</p>
      <div className="empty-actions">
        <Link href="/shop/" className="btn btn-primary">
          Browse footwear
        </Link>
        <Link href="/stores/" className="btn">
          Find our stores
        </Link>
      </div>
    </div>
  );
}
