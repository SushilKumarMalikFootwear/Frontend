"use client";
import { useEffect, useRef, useState } from "react";

export type SortOption = { value: string; label: string };

/**
 * Sort picker. Phones get a bottom sheet (a modal <dialog>: focus stays in it,
 * Esc and the backdrop close it); wide screens get a small menu under the button.
 * Arrow keys move between options, Enter picks one, focus returns to the button.
 */
export function SortMenu({ options, value, onChange }: { options: SortOption[]; value: string; onChange: (value: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value) ?? options[0];

  function show() {
    const d = menu.current;
    if (!d) return;
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    if (!wide && typeof d.showModal === "function") d.showModal();
    else if (typeof d.show === "function") d.show();
    else d.setAttribute("open", "");
    setOpen(true);
    // The options are always rendered, so the current one can take focus right away.
    d.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
  }
  function hide() {
    const d = menu.current;
    if (!d) return;
    if (typeof d.close === "function") d.close();
    else d.removeAttribute("open");
    // Not every browser fires "close" for every path, so the state is reset here too.
    setOpen(false);
    button.current?.focus();
  }

  // Every way of closing (pick, Esc, backdrop, outside click) ends here.
  useEffect(() => {
    const d = menu.current;
    if (!d) return;
    const closed = () => {
      setOpen(false);
      button.current?.focus();
    };
    d.addEventListener("close", closed);
    return () => d.removeEventListener("close", closed);
  }, []);

  // The desktop menu is not modal, so outside clicks and Esc close it here.
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) hide();
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    window.addEventListener("popstate", hide);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("popstate", hide);
    };
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const items = [...(menu.current?.querySelectorAll<HTMLButtonElement>(".sort-opt") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  }

  return (
    <div className="sort-menu" ref={wrap}>
      <button
        ref={button}
        type="button"
        className="btn sort-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? hide() : show())}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5" />
        </svg>
        <span className="sr-only">Sort: </span>
        {current.label}
      </button>
      <dialog
        ref={menu}
        className="sort-pop"
        aria-label="Sort products"
        onClick={(e) => e.target === menu.current && hide()}
      >
        <div className="sort-pop-inner" role="menu" aria-label="Sort products" onKeyDown={onKeyDown}>
          <p className="sort-pop-title" aria-hidden="true">
            Sort by
          </p>
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="menuitemradio"
              aria-checked={o.value === current.value}
              className="sort-opt"
              onClick={() => {
                if (o.value !== current.value) onChange(o.value);
                hide();
              }}
            >
              {o.label}
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </button>
          ))}
        </div>
      </dialog>
    </div>
  );
}
