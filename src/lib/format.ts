import { Brand } from "@/constants/brand";

const group = (n: number) => Math.floor(Math.abs(n)).toLocaleString("en-NG");

/** ₦12,345 */
export function formatMoney(value: number) {
  return `${value < 0 ? "-" : ""}${Brand.currency}${group(value)}`;
}

const DAY = 86_400_000;
export const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export function dayLabel(ts: number, now = Date.now()) {
  const diff = Math.round((startOfDay(ts) - startOfDay(now)) / DAY);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return new Date(ts).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export function timeLabel(ts: number) {
  return new Date(ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function shortDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function fullDate(ts: number) {
  return `${shortDate(ts)} · ${timeLabel(ts)}`;
}

/** { day: "02", month: "DEC", weekday: "TUE" } for the big date blocks. */
export function dateParts(ts: number) {
  const d = new Date(ts);
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
    weekday: d.toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase(),
  };
}

export function initials(name: string) {
  return name
    .replace(/^(dr|mr|mrs|ms|barr)\.?\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function timeAgo(ts: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return "Just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d} days ago`;
  return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** "in 2 days", "in 3h", "today" for upcoming things. */
export function untilLabel(ts: number, now = Date.now()) {
  const diff = ts - now;
  if (diff <= 0) return "Now";
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return `in ${Math.max(1, Math.round(diff / 60_000))} min`;
  if (h < 24) return `in ${h}h`;
  const d = Math.round(h / 24);
  return `in ${d} day${d === 1 ? "" : "s"}`;
}
