export function rupees(n: number | null | undefined): string {
  if (n === null || n === undefined) return "";
  const v = Number(n);
  // Whole rupees stay whole; any paise show as two digits so lines add up to the total.
  const digits = Number.isInteger(v) ? 0 : 2;
  return "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function priceLabel(min: number | null, max: number | null): string {
  if (min === null) return "";
  if (max === null || max === min) return rupees(min);
  return `${rupees(min)} – ${rupees(max)}`;
}

export function percentOff(price: number | null, mrp: number | null): number | null {
  if (!price || !mrp || mrp <= price) return null;
  const off = Math.round((1 - price / mrp) * 100);
  return off >= 5 ? off : null;
}

export function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
