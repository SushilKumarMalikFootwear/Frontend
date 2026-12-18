"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useApi } from "@/lib/useApi";
import type { Poster } from "@/lib/types";
import { categoryPath } from "@/lib/urls";

const SECONDS_PER_POSTER = 5;

function posterHref(p: Poster): string | null {
  switch (p.link_type) {
    case "all":
      return "/shop/";
    case "category":
      return categoryPath(p.link_value);
    case "tag":
      return `/shop/?tag=${encodeURIComponent(p.link_value)}`;
    case "search":
      return `/shop/?q=${encodeURIComponent(p.link_value)}`;
    default:
      return null;
  }
}

/** Moves one poster forward or back, and round to the other end. */
function move(track: HTMLElement, step: 1 | -1) {
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const max = track.scrollWidth - track.clientWidth;
  const first = track.children[0] as HTMLElement;
  // Where the track stops for each poster.
  const stops = Array.from(track.children, (c) => Math.min((c as HTMLElement).offsetLeft - first.offsetLeft, max));
  const now = track.scrollLeft;
  const next = step === 1 ? stops.find((s) => s > now + 4) : stops.findLast((s) => s < now - 4);
  track.scrollTo({ left: next ?? (step === 1 ? 0 : max), behavior });
}

/** Posters the owner adds in the admin app (Website Posters). Nothing is shown if there are none. */
export function PosterCarousel({ initial }: { initial?: { posters: Poster[] } }) {
  const { data, loading } = useApi<{ posters: Poster[] }>("/public/posters", { initial });
  const posters = data?.posters || [];
  const track = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [hovered, setHovered] = useState(false);
  // Once a customer swipes, uses the arrows or tabs into it, it stops moving by itself.
  const [stopped, setStopped] = useState(false);
  // Which poster is in view, for the dots.
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setOverflows(el.scrollWidth > el.clientWidth + 4));
    observer.observe(el);
    return () => observer.disconnect();
  }, [posters.length]);

  useEffect(() => {
    if (!overflows || hovered || stopped || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (track.current && !document.hidden) move(track.current, 1);
    }, SECONDS_PER_POSTER * 1000);
    return () => clearInterval(timer);
  }, [overflows, hovered, stopped]);

  function onScroll() {
    const el = track.current;
    if (!el || el.children.length === 0) return;
    const width = (el.children[0] as HTMLElement).offsetWidth || 1;
    setActive(Math.min(el.children.length - 1, Math.round(el.scrollLeft / width)));
  }

  function goTo(i: number) {
    setStopped(true);
    const el = track.current;
    const target = el?.children[i] as HTMLElement | undefined;
    if (!el || !target) return;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    el.scrollTo({ left: target.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior });
  }

  if (loading && !data) return <div className="posters posters-loading" aria-hidden="true" />;
  if (posters.length === 0) return null;

  // With a wide poster (like 16:9), the carousel is as tall as that poster needs to fill the full width.
  const wide = posters.map((p) => p.width / p.height).filter((r) => r >= 1.3);
  const stage = wide.length > 0 ? Math.min(...wide) : null;

  const arrow = (step: 1 | -1) => {
    setStopped(true);
    if (track.current) move(track.current, step);
  };

  return (
    <section
      className={stage ? "posters posters-wide" : "posters"}
      style={stage ? ({ "--stage": stage } as CSSProperties) : undefined}
      aria-label="Offers and new footwear"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onTouchStart={() => setStopped(true)}
      onWheel={(e) => e.deltaX !== 0 && setStopped(true)}
      onFocus={() => setStopped(true)}
    >
      <div className="poster-track" ref={track} onScroll={onScroll}>
        {posters.map((p, i) => {
          const href = posterHref(p);
          const phone = p.phone_image && p.phone_width && p.phone_height ? p.phone_width / p.phone_height : null;
          const ratio = p.width / p.height;
          const style = { "--ratio": ratio, "--phone-ratio": phone ?? ratio } as CSSProperties;
          const image = (
            <picture>
              {/* Same width as the phone rules in globals.css. */}
              {phone && <source media="(max-width: 720px)" srcSet={p.phone_image as string} />}
              <img
                src={p.image}
                alt={p.title}
                width={p.width}
                height={p.height}
                loading={i < 3 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
              />
            </picture>
          );
          return href ? (
            <Link key={p.id} href={href} className="poster" style={style} prefetch={false} draggable={false}>
              {image}
            </Link>
          ) : (
            <div key={p.id} className="poster" style={style}>
              {image}
            </div>
          );
        })}
      </div>
      {overflows && (
        <>
          <div className="poster-dots">
            {posters.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className="poster-dot"
                aria-label={`Show poster ${i + 1} of ${posters.length}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <button type="button" className="poster-arrow poster-prev" aria-label="Previous poster" onClick={() => arrow(-1)}>
            ‹
          </button>
          <button type="button" className="poster-arrow poster-next" aria-label="Next poster" onClick={() => arrow(1)}>
            ›
          </button>
        </>
      )}
    </section>
  );
}
