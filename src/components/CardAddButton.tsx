import Link from "next/link";
import type { ProductCard } from "@/lib/types";
import { productPath } from "@/lib/urls";

// "Choose size" on a product card: opens the product page, where the size is
// picked before the pair goes in the cart. The card's photo and title already
// link there, so this one is skipped by keyboards and screen readers.
export function CardAddButton({ product }: { product: ProductCard }) {
  if (!product.in_stock || product.price_min === null || !product.colors[0]) return null;
  return (
    <Link className="btn card-add" href={productPath(product)} tabIndex={-1} aria-hidden="true">
      Choose size
    </Link>
  );
}
