// Size list text for descriptions. Kids' sizes wrap (… 12, 13, 1, 2), so a
// "first – last" range is only used when the sizes really run upward.
// No imports: tested with node --test.

export function sizeListText(sizes: string[]): string {
  if (sizes.length === 0) return "";
  if (sizes.length === 1) return `size ${sizes[0]}`;
  const nums = sizes.map(Number);
  const ascending = nums.every((n, i) => !Number.isNaN(n) && (i === 0 || n > nums[i - 1]));
  return ascending ? `sizes ${sizes[0]} – ${sizes[sizes.length - 1]}` : `sizes ${sizes.join(", ")}`;
}
