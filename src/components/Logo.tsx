// N.D. Footwear wordmark: "N.D." in the heading face with "Footwear" beside it,
// drawn as SVG text in currentColor so it follows the theme and stays sharp.
export function Logo({ height = 28 }: { height?: number }) {
  return (
    <svg viewBox="0 0 236 40" height={height} width={(height * 236) / 40} role="img" aria-label="N.D. Footwear" className="logo">
      <text x="0" y="31" className="logo-mark">N.D.</text>
      <rect x="84" y="9" width="2" height="24" rx="1" className="logo-rule" />
      <text x="98" y="29" className="logo-word">Footwear</text>
    </svg>
  );
}

export function ShoePlaceholder({ label }: { label?: string }) {
  return (
    <div className="shoe-placeholder" aria-label={label || "Photo coming soon"} role="img">
      <svg viewBox="0 0 200 100" aria-hidden="true">
        <path d="M14 74 L16 52 Q18 40 32 39 L62 37 Q74 20 92 18 Q100 18 104 26 L112 42 Q146 46 172 58 Q186 64 186 74 Z" />
        <rect x="10" y="74" width="180" height="10" rx="5" opacity=".55" />
      </svg>
      <span>Photo coming soon</span>
    </div>
  );
}
