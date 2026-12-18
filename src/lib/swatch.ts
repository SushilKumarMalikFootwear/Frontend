/**
 * Turns the shop's colour names ("Blk/Wht", "N-Blue", "Wht/Af.Blu") into swatch
 * colours. Names are split on "/" and "-"; each part must be known, otherwise the
 * whole name gives null and the picker shows the colour's photo instead.
 */
const BLACK = "#1F1F1F";
const WHITE = "#F7F7F5";

const COLOURS: Record<string, string> = {
  black: BLACK, blk: BLACK, bk: BLACK, blck: BLACK,
  white: WHITE, wht: WHITE, wh: WHITE, fwhite: "#FBF8F0",
  grey: "#8A8F98", gry: "#8A8F98", gray: "#8A8F98",
  dgrey: "#4B5058", lgrey: "#C9CCD1",
  blue: "#2F6FD6", rblue: "#2446B8", tblue: "#1F7A8C", nblue: "#1F2F5C", nblu: "#1F2F5C", navy: "#1F2F5C", navyblue: "#1F2F5C",
  afblue: "#5D8AA8", afblu: "#5D8AA8", airforce: "#5D8AA8", aforce: "#5D8AA8",
  green: "#3C8D4F", grn: "#3C8D4F", cgreen: "#4FA383", olive: "#6B7A3A", pista: "#A8C99A",
  red: "#C8323C", rust: "#A8502A", maroon: "#7A1F2B",
  pink: "#F2A7C3", babypink: "#F7C6D6", onion: "#C98B8F", peach: "#F4B998", dpeach: "#E89A76",
  purple: "#7B4FA8", purpal: "#7B4FA8", lavender: "#B9A7E0",
  brown: "#6B4428", brn: "#6B4428", tan: "#C08A57", beige: "#D9C7A7", cream: "#F1E6CC", crm: "#F1E6CC",
  mhd: "#7E7A3E", mehendi: "#7E7A3E",
  rosegold: "#D9A49B", rosegoldd: "#D9A49B", gold: "#C9A646", silver: "#BFC3C8",
  yellow: "#E9C33B", orange: "#E8813A",
};

export function swatchColours(name: string): string[] | null {
  // A one-letter prefix ("N-Blue", "D.Grey") is shorthand for Navy, Dark…, not a second colour.
  const joined = name.replace(/\b([A-Za-z])[.-](?=[A-Za-z])/g, "$1");
  const parts = joined.split(/[/-]/).map((p) => p.toLowerCase().replace(/[^a-z]/g, "")).filter(Boolean);
  if (parts.length === 0) return null;
  const colours = parts.map((p) => COLOURS[p]);
  return colours.every(Boolean) ? colours : null;
}

/** CSS background for a swatch: solid, a diagonal half-and-half, or thirds. */
export function swatchBackground(colours: string[]): string {
  if (colours.length === 1) return colours[0];
  if (colours.length === 2) return `linear-gradient(135deg, ${colours[0]} 50%, ${colours[1]} 50%)`;
  const [a, b, c] = colours;
  return `conic-gradient(from 45deg, ${a} 0 33.3%, ${b} 0 66.6%, ${c} 0)`;
}
