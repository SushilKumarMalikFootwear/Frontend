"use client";
import { usePathname } from "next/navigation";
import { useApi } from "@/lib/useApi";
import type { StoreInfo } from "@/lib/types";
import { waLink } from "@/lib/format";

// Round WhatsApp button in the corner of every page. The message includes the
// page the customer is on, so we can see which product they mean.
// Not shown on the cart, where the order itself goes to WhatsApp.
export function WhatsAppButton({ initial }: { initial: StoreInfo }) {
  const pathname = usePathname();
  const { data } = useApi<StoreInfo>("/public/store", { initial });
  if (!data?.whatsapp || pathname.startsWith("/cart")) return null;

  function open() {
    const text = `Hi N.D. Footwear, I have a question. ${window.location.href}`;
    window.open(waLink(data!.whatsapp, text), "_blank", "noopener,noreferrer");
  }

  return (
    <button type="button" className="wa-float" onClick={open} aria-label="Chat with us on WhatsApp">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" fill="currentColor">
        <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.9S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5.1 9.9 10 5.2 16 5.2s10.9 4.7 10.9 10.6S22 26.4 16 26.4zm6-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.8-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.8 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" />
      </svg>
    </button>
  );
}
