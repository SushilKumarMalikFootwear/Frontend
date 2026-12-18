/**
 * Reads the store timings text from the API ("Open every day, 4:30 pm – 9:30 pm",
 * "Saturday, Sunday and national holidays, 11:00 am – 9:30 pm") and says whether a
 * store is open now. Text it can't read gives null, and the page shows the text only.
 * National holidays can't be known here, so on a weekday holiday the weekend store
 * shows "Closed now"; the timings text under it still says holidays.
 */
export type ShopTime = { day: number; minutes: number };

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const IST_OFFSET_MIN = 5 * 60 + 30;

/** Day (0 = Sunday) and minutes since midnight in India, where the stores are. */
export function shopNow(now: Date = new Date()): ShopTime {
  const t = new Date(now.getTime() + IST_OFFSET_MIN * 60_000);
  return { day: t.getUTCDay(), minutes: t.getUTCHours() * 60 + t.getUTCMinutes() };
}

function toMinutes(h: string, m: string | undefined, ampm: string): number {
  return ((Number(h) % 12) + (ampm.toLowerCase() === "pm" ? 12 : 0)) * 60 + Number(m ?? 0);
}

export function openStatus(hours: string | null | undefined, at: ShopTime): "open" | "closed" | null {
  if (!hours) return null;
  const range = hours.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*[–—-]\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  if (!range) return null;
  const text = hours.toLowerCase();
  const days = /every day|daily/.test(text) ? DAYS.map((_, i) => i) : DAYS.flatMap((d, i) => (text.includes(d) ? [i] : []));
  if (days.length === 0) return null;
  const from = toMinutes(range[1], range[2], range[3]);
  const to = toMinutes(range[4], range[5], range[6]);
  return days.includes(at.day) && at.minutes >= from && at.minutes < to ? "open" : "closed";
}
