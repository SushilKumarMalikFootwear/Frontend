// Labels on products: two are automatic, the rest are the shop's own.
const AUTO = ["new arrival", "top selling"];
const isAuto = (tag: string) => AUTO.includes(tag.toLowerCase());

// The one label a product card shows: the first of these it has, else its first own label.
const CARD_PRIORITY = ["top selling", "new arrival"];

export function cardLabel(tags: string[]): string | null {
  for (const wanted of CARD_PRIORITY) {
    const tag = tags.find((t) => t.toLowerCase() === wanted);
    if (tag) return tag;
  }
  return tags[0] ?? null;
}

export type LabelKind = "top" | "new" | "own";

/** Which look a card label gets: Top selling, New arrival, or one of the shop's own. */
export function labelKind(tag: string): LabelKind {
  const t = tag.toLowerCase();
  return t === "top selling" ? "top" : t === "new arrival" ? "new" : "own";
}

/** Labels for the filter list: New arrival, Top selling, then the shop's own. */
export function filterLabels(tags: string[]): string[] {
  const auto = AUTO.map((a) => tags.find((t) => t.toLowerCase() === a)).filter((t) => t !== undefined);
  return [...auto, ...tags.filter((t) => !isAuto(t))];
}
