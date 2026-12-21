// Labels on products: two are automatic, the rest are the shop's own.
const AUTO = ["new arrival", "top selling"];
const isAuto = (tag: string) => AUTO.includes(tag.toLowerCase());

/** Labels for a product card: the shop's own first, at most two so they fit on a phone. */
export function cardLabels(tags: string[]): string[] {
  return [...tags.filter((t) => !isAuto(t)), ...tags.filter(isAuto)].slice(0, 2);
}

/** Labels for the filter list: New arrival, Top selling, then the shop's own. */
export function filterLabels(tags: string[]): string[] {
  const auto = AUTO.map((a) => tags.find((t) => t.toLowerCase() === a)).filter((t) => t !== undefined);
  return [...auto, ...tags.filter((t) => !isAuto(t))];
}
