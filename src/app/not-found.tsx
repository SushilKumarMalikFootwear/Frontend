import type { Metadata } from "next";
import { NotFoundLookup } from "./NotFoundLookup";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return <NotFoundLookup />;
}
