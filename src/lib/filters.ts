import type { AgeGroup, Podium, ProductCard } from "./types";

export type Chip = { key: string; label: string };

// Filters a shopper can remove one by one, in the order they show.
const CHIP_KEYS = ["category", "tag", "age", "size", "q"] as const;

/**
 * The removable chips for the filters chosen in the address. Page and sort are
 * not filters; a category fixed by the page address (/school-shoes/) can't be removed.
 */
export function activeChips(params: URLSearchParams, fixedCategory?: string, ages: AgeGroup[] = []): Chip[] {
  const chips: Chip[] = [];
  for (const key of CHIP_KEYS) {
    const value = params.get(key)?.trim();
    if (!value) continue;
    if (key === "category" && fixedCategory) continue;
    if (key === "size") chips.push({ key, label: `Size ${value}` });
    else if (key === "age") chips.push({ key, label: `Age ${ages.find((a) => a.id === value)?.label ?? value}` });
    else if (key === "q") chips.push({ key, label: `Search: ${value}` });
    else chips.push({ key, label: value });
  }
  return chips;
}

export type CategoryGroup = { label: string; items: { value: string; label: string }[] };

// Who each category is for, read from how the shop names them.
const GROUPS: { label: string; match: RegExp; strip?: RegExp }[] = [
  { label: "Kids", match: /^(child|girl'?s|boy'?s|kids?|school)\b/i, strip: /^child\s+/i },
  { label: "Men", match: /^(gents|men'?s?|hawai)\b/i, strip: /^(gents|men'?s?)\s+/i },
  { label: "Women", match: /^(ladies|women'?s?)\b/i, strip: /^(ladies|women'?s?)\s+/i },
];

/** Categories grouped for the filter list; labels drop the group word ("Gents Sandal" → "Sandal"). */
// "More" only appears if a new category fits none of the groups, so it can still be found.
export function groupCategories(categories: string[]): CategoryGroup[] {
  const groups: CategoryGroup[] = [...GROUPS.map((g) => ({ label: g.label, items: [] as CategoryGroup["items"] })), { label: "More", items: [] }];
  for (const value of categories) {
    const i = GROUPS.findIndex((g) => g.match.test(value));
    const label = i >= 0 && GROUPS[i].strip ? value.replace(GROUPS[i].strip!, "") : value;
    groups[i >= 0 ? i : groups.length - 1].items.push({ value, label });
  }
  return groups.filter((g) => g.items.length > 0);
}

export type CategoryCover = { image: string | null; thumb: string | null; podium: Podium | boolean; count: number };

/** A cover photo (first in-stock one, else any) and the number of styles for each category. */
export function categoryCovers(cards: ProductCard[]): Record<string, CategoryCover> {
  const covers: Record<string, CategoryCover & { inStock: boolean }> = {};
  for (const card of cards) {
    const cover = (covers[card.category] ??= { image: null, thumb: null, podium: false, count: 0, inStock: false });
    cover.count++;
    if (cover.inStock) continue;
    const photo = card.colors.find((c) => c.image && c.in_stock) ?? card.colors.find((c) => c.image);
    if (!photo?.image) continue;
    if (photo.in_stock) cover.inStock = true;
    if (photo.in_stock || !cover.image) {
      cover.image = photo.image;
      cover.thumb = photo.thumb ?? null;
      cover.podium = photo.podium ?? false;
    }
  }
  return Object.fromEntries(Object.entries(covers).map(([k, { image, thumb, podium, count }]) => [k, { image, thumb, podium, count }]));
}
