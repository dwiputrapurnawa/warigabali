import { expect, test } from "vitest";
import { getDewasa, getSaka, getWarigaForDate } from "@/lib/wariga";

const date = (iso: string) => new Date(`${iso}T12:00:00+08:00`);

test.each([
  ["2024-03-11", 1946, "2024-03-10"],
  ["2025-03-29", 1947, "2025-03-28"],
  ["2026-03-19", 1948, "2026-03-18"],
] as const)("Nyepi %s begins Saka %i after Tilem Kasanga", (iso, year, tilem) => {
  const day = getWarigaForDate(date(iso));
  expect(day.saka).toMatchObject({ year, sasihIndex: 10, sasihName: "Kedasa", phase: "PENANGGAL", day: 1, isNampih: false });
  expect(day.rainan.map(({ id }) => id)).toContain("nyepi");
  expect(getSaka(date(tilem))).toMatchObject({ year: year - 1, sasihIndex: 9, phase: "PANGELONG", day: 15, isTilem: true });
});

test.each([
  ["2024-03-24", "PENANGGAL", 10], ["2024-06-06", "PANGELONG", 12],
  ["2025-04-12", "PENANGGAL", 10], ["2025-04-27", "PANGELONG", 10],
  ["2026-02-02", "PENANGGAL", 8], ["2026-02-16", "PANGELONG", 8],
  ["2026-04-02", "PENANGGAL", 10], ["2026-04-16", "PANGELONG", 10],
  ["2026-06-14", "PANGELONG", 12], ["2026-06-29", "PENANGGAL", 1],
  ["2026-10-25", "PENANGGAL", 5], ["2026-11-09", "PANGELONG", 5],
] as const)("matches the published lunar observance on %s", (iso, phase, sasihIndex) => {
  const result = getWarigaForDate(date(iso));
  const purnama = phase === "PENANGGAL";
  expect(result.saka).toMatchObject({ phase, sasihIndex, day: 15, isPurnama: purnama, isTilem: !purnama });
  expect(result.rainan.map(({ id }) => id)).toContain(purnama ? "purnama" : "tilem");
});

test("inserts Nampih Sada in 1946 without shifting the Saka year", () => {
  expect(getSaka(date("2024-06-06"))).toMatchObject({ year: 1946, sasihName: "Sada", isNampih: false, isTilem: true });
  expect(getSaka(date("2024-06-21"))).toMatchObject({ year: 1946, sasihName: "Nampih Sada", isNampih: true, isPurnama: true });
  expect(getSaka(date("2024-07-06"))).toMatchObject({ year: 1946, sasihName: "Nampih Sada", isNampih: true, isTilem: true });
  expect(getSaka(date("2024-07-07"))).toMatchObject({ year: 1946, sasihName: "Kasa", isNampih: false, day: 1 });
});

test("inserts Nampih Desta in 1949 before Sada", () => {
  expect(getSaka(date("2027-05-20"))).toMatchObject({ year: 1949, sasihName: "Nampih Desta", isNampih: true, isPurnama: true });
  expect(getSaka(date("2027-06-04"))).toMatchObject({ year: 1949, sasihName: "Nampih Desta", isNampih: true, isTilem: true });
  expect(getSaka(date("2027-06-05"))).toMatchObject({ year: 1949, sasihName: "Sada", isNampih: false });
});

test("advances by two after Ngunaratri and retains Purnama on a joined date", () => {
  expect(getSaka(date("2026-08-10"))).toMatchObject({ day: 12, isNgunaratri: false });
  expect(getSaka(date("2026-08-11"))).toMatchObject({ phase: "PANGELONG", day: 13, isNgunaratri: true });
  expect(getSaka(date("2026-08-12"))).toMatchObject({ day: 15, isTilem: true });
  expect(getSaka(date("2024-09-17"))).toMatchObject({ phase: "PENANGGAL", day: 15, isPurnama: true, isNgunaratri: true });
  expect(getSaka(date("2024-09-18"))).toMatchObject({ phase: "PANGELONG", day: 1, isPurnama: false });
});

test("observes Nyepi after Tilem Kasanga even when Ngunaratri joins the first tithi", () => {
  expect(getSaka(date("2020-03-24"))).toMatchObject({ isTilem: true, isNgunaratri: true });
  expect(getWarigaForDate(date("2020-03-25")).rainan.map(({ id }) => id)).toContain("nyepi");
  expect(getWarigaForDate(date("2020-03-26")).rainan.map(({ id }) => id)).toContain("ngembak-geni");
});

test("validates the supported era boundary using WITA", () => {
  expect(() => getSaka(new Date("2000-01-05T15:59:59Z"))).toThrow(RangeError);
  expect(getSaka(new Date("2000-01-05T16:00:00Z"))).toMatchObject({ year: 1921, isTilem: true });
  expect(() => getSaka(new Date(NaN))).toThrow(RangeError);
});

test("matches bilingual Dewasa rules by phase and activity without discarding conflicting results", () => {
  const day = getWarigaForDate(date("2024-09-17"));
  expect(day.dewasa).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: "amerta-akasa", type: "AYU" }),
    expect.objectContaining({ id: "agni-agung-doyan-basmi", type: "ALA" }),
  ]));
  expect(getDewasa(day, day.saka, "CONSTRUCTION").map(({ id }) => id)).toContain("agni-agung-doyan-basmi");
  expect(getDewasa(day, day.saka, "CONSTRUCTION").map(({ id }) => id)).not.toContain("amerta-akasa");
});
