// The site's colours ("Clean Shelf"). globals.css holds the same values as CSS
// variables; palette.test.ts checks the two agree and that text stays readable.
export type Token =
  | "bg"
  | "surface"
  | "surface-2"
  | "tile"
  | "ink"
  | "muted"
  | "line"
  | "accent"
  | "accent-hover"
  | "on-accent"
  | "sale"
  | "ok"
  | "warm"
  | "deal"
  | "on-deal";

export const PALETTE: Record<"light" | "dark", Record<Token, string>> = {
  light: {
    bg: "#FFFFFF",
    surface: "#F7F7F5",
    "surface-2": "#EFEFEB",
    tile: "#F3F3F0",
    ink: "#111418",
    muted: "#5B6170",
    line: "#E4E4DF",
    accent: "#2547D0",
    "accent-hover": "#1D3AAE",
    "on-accent": "#FFFFFF",
    sale: "#C8102E",
    ok: "#17733F",
    warm: "#FAF6EF",
    deal: "#FFB703",
    "on-deal": "#141414",
  },
  dark: {
    bg: "#121417",
    surface: "#1B1E23",
    "surface-2": "#23272D",
    tile: "#ECEBE7",
    ink: "#ECEDEE",
    muted: "#A3A8B0",
    line: "#2C3138",
    accent: "#8FA3F5",
    "accent-hover": "#A9B9F8",
    "on-accent": "#111418",
    sale: "#F08A8A",
    ok: "#6FCF97",
    warm: "#1E1C18",
    deal: "#FFC23D",
    "on-deal": "#141414",
  },
};

// Text/background pairs used on the page (both themes).
export const PAIRS: [Token, Token][] = [
  ["ink", "bg"],
  ["ink", "surface"],
  ["ink", "surface-2"],
  ["ink", "warm"],
  ["muted", "bg"],
  ["muted", "surface"],
  ["muted", "warm"],
  ["on-accent", "accent"],
  ["on-deal", "deal"],
  ["on-accent", "accent-hover"],
  ["accent", "bg"],
  ["accent", "surface"],
  ["sale", "bg"],
  ["sale", "surface"],
  ["ok", "bg"],
];

// Photo tiles stay light in both themes, so text on a tile is always dark.
export const PAIRS_ON_TILE = ["#111418", "#5B6170", "#C8102E"];

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** WCAG contrast ratio between two #RRGGBB colours (1 to 21). */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
