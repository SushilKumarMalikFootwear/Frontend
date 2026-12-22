"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { Podium } from "@/lib/types";

// UploadThing serves SVG files as downloads (not as pictures), so a podium SVG
// can't be shown straight from its link. It allows other sites to fetch it,
// though: each podium is fetched once and shown from a data: address.
const svgCache = new Map<string, Promise<string | null>>();
function loadSvg(url: string): Promise<string | null> {
  let loading = svgCache.get(url);
  if (!loading) {
    loading = fetch(url)
      .then((r) => (r.ok ? r.text() : null))
      .then((text) => (text && text.includes("<svg") ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}` : null))
      .catch(() => null);
    svgCache.set(url, loading);
  }
  return loading;
}

/** The podium SVG as a data: address; undefined while loading, null if it failed. */
function useSvg(url: string | null): string | null | undefined {
  const [loaded, setLoaded] = useState<{ url: string; data: string | null } | null>(null);
  useEffect(() => {
    if (!url) return;
    let live = true;
    loadSvg(url).then((data) => {
      if (live) setLoaded({ url, data });
    });
    return () => {
      live = false;
    };
  }, [url]);
  if (!url) return null;
  return loaded && loaded.url === url ? loaded.data : undefined;
}

// The shoe's built-in height on the CSS cylinder (used until a podium SVG is set up).
const CSS_PODIUM_TOP = 3;

// A website photo (a cut-out PNG of the shoes) standing on a podium.
// With a podium from the admin's settings: its SVG, tinted with the chosen colour
// (white parts take the colour, the SVG's shading is kept). Without one: the
// cylinder drawn in CSS (its colours are the --podium-* variables in globals.css).
// podium.offset moves the shoe down (+) or up (-), in % of the photo's height.
// backupSrc: the full photo, if the small card copy in src can't be loaded.
export function ShoeOnPodium({
  src,
  backupSrc,
  alt,
  podium,
  lazy = false,
}: {
  src: string;
  backupSrc?: string | null;
  alt: string;
  podium: Podium | true;
  lazy?: boolean;
}) {
  const [useBackup, setUseBackup] = useState(false);
  const p = podium === true ? { svg: null, color: null, offset: 0 } : podium; // older backend sent `true`
  const svg = useSvg(p.svg);
  // A podium SVG that can't be loaded falls back to the CSS cylinder.
  const useCss = !p.svg || svg === null;
  const top = (useCss ? CSS_PODIUM_TOP : 0) + (Number(p.offset) || 0);
  return (
    <div className="podium-stage">
      {!useCss ? (
        // Nothing drawn for the moment the SVG is loading.
        svg && (
          <div className="podium-svg" aria-hidden="true">
            <img src={svg} alt="" />
            {p.color && (
              <span
                className="podium-tint"
                style={{ backgroundColor: p.color, "--podium-mask": `url("${svg}")` } as CSSProperties}
              />
            )}
          </div>
        )
      ) : (
        <div className="podium" aria-hidden="true">
          <span className="podium-shadow" />
          <span className="podium-body" />
          <span className="podium-top" />
        </div>
      )}
      {/* The shoe waits for its podium, so it doesn't appear first and then get one. */}
      <img
        className="podium-shoe"
        src={useBackup && backupSrc ? backupSrc : src}
        alt={alt}
        loading={lazy ? "lazy" : undefined}
        onError={() => backupSrc && setUseBackup(true)}
        style={{ top: `${top}%`, visibility: !useCss && !svg ? "hidden" : undefined }}
      />
    </div>
  );
}
