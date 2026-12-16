import type { CSSProperties } from "react";
import type { Podium } from "@/lib/types";

// The shoe's built-in height on the CSS cylinder (used until a podium SVG is set up).
const CSS_PODIUM_TOP = 3;

// A website photo (a cut-out PNG of the shoes) standing on a podium.
// With a podium from the admin's settings: its SVG, tinted with the chosen colour
// (white parts take the colour, the SVG's shading is kept). Without one: the
// cylinder drawn in CSS (its colours are the --podium-* variables in globals.css).
// podium.offset moves the shoe down (+) or up (-), in % of the photo's height.
export function ShoeOnPodium({ src, alt, podium, lazy = false }: { src: string; alt: string; podium: Podium | true; lazy?: boolean }) {
  const p = podium === true ? { svg: null, color: null, offset: 0 } : podium; // older backend sent `true`
  const top = (p.svg ? 0 : CSS_PODIUM_TOP) + (Number(p.offset) || 0);
  return (
    <div className="podium-stage">
      {p.svg ? (
        <div className="podium-svg" aria-hidden="true">
          <img src={p.svg} alt="" loading={lazy ? "lazy" : undefined} />
          {p.color && (
            <span
              className="podium-tint"
              style={{ backgroundColor: p.color, "--podium-mask": `url("${p.svg}")` } as CSSProperties}
            />
          )}
        </div>
      ) : (
        <div className="podium" aria-hidden="true">
          <span className="podium-shadow" />
          <span className="podium-body" />
          <span className="podium-top" />
        </div>
      )}
      <img className="podium-shoe" src={src} alt={alt} loading={lazy ? "lazy" : undefined} style={{ top: `${top}%` }} />
    </div>
  );
}
