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
      ["#4B5058", "dgrey dgry dgray darkgrey dg"],
      ["#C9CCD1", "lgrey lgry lightgrey"],
      ["#71797E", "steelgrey"],
      ["#8C8279", "mouse"],
      ["#66717E", "slate slt sl"],
      ["#2F6FD6", "blue blu bl bue bll"],
      ["#2446B8", "rblue royalblue"],
      ["#1F7A8C", "tblue tblu tbl tlb"],
      ["#1F2F5C", "nblue nblu nbl navy navyblue navi"],
      ["#5D8AA8", "afblue afblu airforce airforceblue aforce"],
      ["#8CC4EA", "sky skyblue sblue sbl sly"],
      ["#374F72", "darkslate dslate"],
      ["#6FC7CF", "aqua aquamarine"],
      ["#1E7F80", "teal"],
      ["#12677A", "peacock"],
      ["#3C8D4F", "green grn"],
      ["#4FA383", "cgreen cgrn"],
      ["#4C9A7D", "seagreen"],
      ["#23563A", "bgreen bgrn"],
      // These shades were picked from the shop's own shoes in that colour.
      ["#2B4038", "btgreen bottlegreen"],
      ["#2B3D38", "militarygrn militarygreen military"],
      ["#A6D13C", "ngreen neongreen neon"],
      ["#8ED13A", "flgreen fluorescentgreen"],
      ["#A3B59A", "sage"],
      ["#7DBB3C", "parrot prt pgreen pgrn tpt"],
      ["#A9DCC3", "mint"],
      ["#6B7A3A", "olive"],
      ["#A8C99A", "pista"],
      ["#7E7A3E", "mhd mehendi mehndi mehandi mahndi mahandi"],
      ["#C8323C", "red"],
      ["#A3182F", "cherry"],
      ["#A8502A", "rust"],
      ["#7A1F2B", "maroon mehroon mehroom mhrn mahroon"],
      ["#5E1F2D", "wine"],
      ["#8A2B41", "burgundy"],
      ["#F2A7C3", "pink"],
      ["#F7C6D6", "babypink lpink"],
      ["#D9578A", "dpink darkpink"],
      ["#E5B5B0", "blush"],
      ["#C98B8F", "onion oni"],
      ["#F4B998", "peach"],
      ["#E89A76", "dpeach"],
      ["#7B4FA8", "purple purpal purpel parpl ppl voilet parple"],
      ["#6A3358", "plum"],
      ["#B9A7E0", "lavender lavander lavendar"],
      ["#C3A6D8", "lilac"],
      ["#A88599", "mauve muave mouve"],
      ["#BFA0A8", "tulip"],
      ["#6B4428", "brown brn"],
      ["#5A3A28", "coffee coffy"],
      ["#C08A57", "tan"],
      ["#BFA088", "camel"],
      ["#D9C7A7", "beige bg"],
      ["#B5A290", "mushroom"],
      ["#F1E6CC", "cream crm"],
      ["#B4693C", "copper"],
      ["#D9A49B", "rosegold rosegoldd"],
      ["#C9A646", "gold golden gldn"],
      ["#BFC3C8", "silver"],
      ["#E9C33B", "yellow ylw ylo ylow"],
      ["#F0DC5A", "lemon"],
      ["#CF9B2B", "mstd mst"],
      ["#E8813A", "orange org orng or ong"],
      // Picked from the shop's own shoes in that colour.
      ["#AD7284", "fig"],
      ["#8A8F7A", "ghiya"],
      ["#9A3D6E", "rani"],
      ["#A8707A", "brick"],
      ["#AA9495", "rose"],
      ["#5A6E8A", "denim"],
      ["#794259", "garnet"],
      ["#A89A82", "brass"],
      ["#CDA88E", "wood"],
      ["#D6DCE0", "ice"],
      ["#41A7C0", "turquoise"],
      ["#85705C", "mos"],
      ["#7FA070", "softmoss moss"],
      ["#2FA6E0", "seablue"],
      ["#CA4D36", "res"],
      ["#6E4A4A", "nud nude"],
    ] as const
  ).flatMap(([colour, names]) => names.split(" ").map((name) => [name, colour])),
);

const lettersOnly = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

/** Names that stand for several colours. */
const MULTI: Record<string, string[]> = { mix: [COLOURS.blue, COLOURS.red, BLACK] };

const known = (text: string): string[] | undefined => {
  const key = lettersOnly(text);
  return MULTI[key] ?? (COLOURS[key] ? [COLOURS[key]] : undefined);
};

/** A known colour; for an unknown prefix ("S.Grn", "Kon.Bl", "G/White") the colour after the dot. */
function partColours(part: string): string[] | undefined {
  const dot = part.lastIndexOf(".");
  return known(part) ?? (dot >= 0 ? known(part.slice(dot + 1)) : undefined);
}

export function swatchColours(name: string): string[] | null {
  // One colour written with a separator: "Air-Force", "Rose/Gold", "Full-Black".
  const whole = known(name);
  if (whole) return whole;
  // A one-letter prefix ("N-Blue", "D.Grey", "T/Blue") is shorthand for Navy, Dark…, not a second colour.
  const joined = name.replace(/\b([A-Za-z])[./-](?=[A-Za-z])/g, "$1.");
  const parts = joined.split(/[/-]/).filter((p) => lettersOnly(p));
  if (parts.length === 0) return null;
  const colours = parts.map(partColours);
  return colours.every(Boolean) ? (colours as string[][]).flat() : null;
}

/** CSS background for a swatch: solid, a diagonal half-and-half, or equal slices. */
export function swatchBackground(colours: string[]): string {
  if (colours.length === 1) return colours[0];
  if (colours.length === 2) return `linear-gradient(135deg, ${colours[0]} 50%, ${colours[1]} 50%)`;
  const slices = colours.map((c, i) => `${c} 0 ${(((i + 1) * 100) / colours.length).toFixed(1)}%`);
  return `conic-gradient(from 45deg, ${slices.join(", ")})`;
}
