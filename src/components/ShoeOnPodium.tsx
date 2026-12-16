// A website photo (a cut-out PNG of the shoes) standing on a podium drawn in CSS.
// The podium's colours are the --podium-* variables in globals.css.
export function ShoeOnPodium({ src, alt, lazy = false }: { src: string; alt: string; lazy?: boolean }) {
  return (
    <div className="podium-stage">
      <div className="podium" aria-hidden="true">
        <span className="podium-shadow" />
        <span className="podium-body" />
        <span className="podium-top" />
      </div>
      <img className="podium-shoe" src={src} alt={alt} loading={lazy ? "lazy" : undefined} />
    </div>
  );
}
