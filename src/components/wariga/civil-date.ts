import { dayNumberToISO, witaDayNumber } from "@/lib/wariga/pawukon";
import { firstSupportedDate } from "@/lib/wariga/saka";

const DAY_MS = 86_400_000;
export { firstSupportedDate };
export type Language = "id" | "en";

export function todayInBali() {
  return dayNumberToISO(witaDayNumber(new Date()));
}

export function civilDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

export function civilISO(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function formatDayFirst(iso: string) {
  const [year, month, day] = iso.split("-");
  return iso ? `${day}/${month}/${year}` : "DD/MM/YYYY";
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY_MS);
}

export function daysBetween(from: string, to: string) {
  return (civilDate(to).getTime() - civilDate(from).getTime()) / DAY_MS;
}

export function supportedDate(iso: unknown): iso is string {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso < firstSupportedDate) return false;
  const date = civilDate(iso);
  return Number.isFinite(date.getTime()) && civilISO(date) === iso;
}

// The views reuse a fixed set of formats when rendering calendars and result lists.
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

export function formatDate(date: Date, lang: Language, options: Intl.DateTimeFormatOptions) {
  const key = lang + JSON.stringify(options);
  let formatter = dateFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { ...options, timeZone: "UTC" });
    dateFormatters.set(key, formatter);
  }
  return formatter.format(date);
}

export const longDate = { weekday: "long", day: "numeric", month: "long", year: "numeric" } as const;
