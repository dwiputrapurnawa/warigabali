import { expect, test } from "vitest";
import { getNextOtonanDates, getOtonanProfile } from "@/lib/wariga";
import { createIcs } from "@/lib/utils/ics";

const date = (iso: string) => new Date(`${iso}T00:00:00+08:00`);

test("returns five exact Pawukon recurrences across leap and calendar years", () => {
  const birth = date("2024-02-28");
  const next = getNextOtonanDates(birth, birth);
  expect(next).toEqual(["2024-09-25", "2025-04-23", "2025-11-19", "2026-06-17", "2027-01-13"]);
  const profile = getOtonanProfile(birth);
  let previous = birth;
  for (const iso of next) {
    const occurrence = date(iso);
    expect((occurrence.getTime() - previous.getTime()) / 86_400_000).toBe(210);
    expect(getOtonanProfile(occurrence)).toEqual({ ...profile, dateISO: iso });
    previous = occurrence;
  }
});

test("handles birth on leap day, historical Pawukon profiles, and day-exclusive filtering", () => {
  const birth = date("2024-02-29");
  expect(getNextOtonanDates(birth, date("2024-09-25"), 1)).toEqual(["2024-09-26"]);
  expect(getNextOtonanDates(birth, date("2024-09-26"), 1)).toEqual(["2025-04-24"]);
  expect(getNextOtonanDates(birth, date("2024-01-01"), 1)).toEqual(["2024-09-26"]);
  expect(getNextOtonanDates(birth, birth, 0)).toEqual([]);
  expect(() => getNextOtonanDates(birth, birth, -1)).toThrow(RangeError);
  expect(() => getNextOtonanDates(date("9999-12-31"), birth)).toThrow(RangeError);
  expect(getOtonanProfile(date("1996-02-29")).dateISO).toBe("1996-02-29");
});

test("exports all-day WITA dates with explicit UTC timestamp, escaped text and UTF-8 folds", () => {
  const stamp = new Date("2024-02-29T02:03:04Z");
  const event = { uid: "otonan-20240925@example.test", dateISO: "2024-09-25", summary: "Otonan, Dungulan; Bali", description: "Baris satu\n" + "ᬩᬮᬶ ".repeat(25) };
  const ics = createIcs([event], stamp);
  expect(ics).toContain("DTSTAMP:20240229T020304Z\r\n");
  expect(ics).toContain("DTSTART;VALUE=DATE:20240925\r\n");
  expect(ics).toContain("SUMMARY:Otonan\\, Dungulan\\; Bali\r\n");
  expect(ics.replace(/\r\n /g, "")).toContain("DESCRIPTION:Baris satu\\n" + "ᬩᬮᬶ ".repeat(25));
  expect(ics.split("\r\n").every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true);
  expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  expect(() => createIcs([{ ...event, dateISO: "2025-02-29" }], stamp)).toThrow(RangeError);
  expect(() => createIcs([event, event], stamp)).toThrow(RangeError);
  expect(() => createIcs([], stamp)).toThrow(RangeError);
});

test("keeps historical leap births and far-future references on the same Pawukon cycle across WITA midnight", () => {
  const birth = date("1896-02-29");
  expect(getNextOtonanDates(birth, birth, 1)).toEqual(["1896-09-26"]);
  const beforeMidnight = new Date("2100-02-28T15:59:59Z");
  const next = getNextOtonanDates(birth, beforeMidnight);
  expect(next).toEqual(["2100-04-10", "2100-11-06", "2101-06-04", "2101-12-31", "2102-07-29"]);
  expect(getNextOtonanDates(birth, new Date("2100-04-09T15:59:59Z"), 1)).toEqual(next.slice(0, 1));
  expect(getNextOtonanDates(birth, new Date("2100-04-09T16:00:00Z"), 1)).toEqual(next.slice(1, 2));
});
