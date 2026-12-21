/**
 * Turns the shop's colour names ("Blk/Wht", "N-Blue", "Wht/Af.Blu") into swatch
 * colours. Names are split on "/" and "-"; each part must be known, otherwise the
 * whole name gives null and the picker shows the colour's photo instead.
 */
const BLACK = "#1F1F1F";
const WHITE = "#F7F7F5";

/** Each colour with every way the shop writes it (lower case, letters only). */
const COLOURS: Record<string, string> = Object.fromEntries(
  (
    [
      [BLACK, "black blk bk blck blak fullblack fullblk"],
      [WHITE, "white wht wh wt"],
      ["#FBF8F0", "fwhite offwhite"],
      ["#8A8F98", "grey gry gray"],
      ["#4B5058", "dgrey dgry dgray darkgrey"],
      ["#C9CCD1", "lgrey lgry lightgrey"],
      ["#71797E", "steelgrey"],
      ["#8C8279", "mouse"],
      ["#66717E", "slate"],
      ["#2F6FD6", "blue blu bl bue"],
      ["#2446B8", "rblue"],
      ["#1F7A8C", "tblue tblu tbl"],
      ["#1F2F5C", "nblue nblu nbl navy navyblue"],
      ["#5D8AA8", "afblue afblu airforce airforceblue aforce"],
      ["#8CC4EA", "sky skyblue"],
      ["#6FC7CF", "aqua aquamarine"],
      ["#1E7F80", "teal"],
      ["#12677A", "peacock"],
      ["#3C8D4F", "green grn"],
      ["#4FA383", "cgreen cgrn"],
      ["#4C9A7D", "seagreen"],
      ["#23563A", "bgreen bgrn"],
      ["#7DBB3C", "parrot prt pgreen pgrn"],
      ["#A9DCC3", "mint"],
      ["#6B7A3A", "olive"],
      ["#A8C99A", "pista"],
      ["#7E7A3E", "mhd mehendi mehndi"],
      ["#C8323C", "red"],
      ["#A3182F", "cherry"],
      ["#A8502A", "rust"],
      ["#7A1F2B", "maroon mehroon mehroom mhrn"],
      ["#5E1F2D", "wine"],
      ["#F2A7C3", "pink"],
      ["#F7C6D6", "babypink lpink"],
      ["#D9578A", "dpink darkpink"],
      ["#E5B5B0", "blush"],
      ["#C98B8F", "onion"],
      ["#F4B998", "peach"],
      ["#E89A76", "dpeach"],
      ["#7B4FA8", "purple purpal purpel parpl ppl voilet"],
      ["#6A3358", "plum"],
      ["#B9A7E0", "lavender"],
      ["#C3A6D8", "lilac"],
      ["#A88599", "mauve muave"],
      ["#6B4428", "brown brn"],
      ["#5A3A28", "coffee"],
      ["#C08A57", "tan"],
      ["#D9C7A7", "beige"],
      ["#B5A290", "mushroom"],
      ["#F1E6CC", "cream crm"],
      ["#B4693C", "copper"],
      ["#D9A49B", "rosegold rosegoldd"],
      ["#C9A646", "gold"],
      ["#BFC3C8", "silver"],
      ["#E9C33B", "yellow ylw ylo"],
      ["#F0DC5A", "lemon"],
      ["#CF9B2B", "mstd"],
      ["#E8813A", "orange org orng"],
    ] as const
  ).flatMap(([colour, names]) => names.split(" ").map((name) => [name, colour])),
);

const lettersOnly = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

export function swatchColours(name: string): string[] | null {
  // One colour written with a separator: "Air-Force", "Rose/Gold", "Full-Black".
  const whole = COLOURS[lettersOnly(name)];
  if (whole) return [whole];
  // A one-letter prefix ("N-Blue", "D.Grey", "T/Blue") is shorthand for Navy, Dark…, not a second colour.
  const joined = name.replace(/\b([A-Za-z])[./-](?=[A-Za-z])/g, "$1");
  const parts = joined.split(/[/-]/).map(lettersOnly).filter(Boolean);
  if (parts.length === 0) return null;
  const colours = parts.map((p) => COLOURS[p]);
  return colours.every(Boolean) ? colours : null;
}

/** CSS background for a swatch: solid, a diagonal half-and-half, or equal slices. */
export function swatchBackground(colours: string[]): string {
  if (colours.length === 1) return colours[0];
  if (colours.length === 2) return `linear-gradient(135deg, ${colours[0]} 50%, ${colours[1]} 50%)`;
  const slices = colours.map((c, i) => `${c} 0 ${(((i + 1) * 100) / colours.length).toFixed(1)}%`);
  return `conic-gradient(from 45deg, ${slices.join(", ")})`;
}
