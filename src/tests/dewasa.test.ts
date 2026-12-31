import { describe, expect, test } from "vitest";
import { getDewasa, searchDewasa } from "@/lib/wariga/dewasa";
import { getPawukon, getSaka, getWarigaForDate } from "@/lib/wariga";

const date = new Date("2024-02-29T00:00:00+08:00");
const pawukon = getPawukon(date);
const saka = getSaka(date);

describe("Dewasa rules", () => {
  test("requires all fields in an alternative and accepts either Amerta Bumi alternative", () => {
    const matches = (saptawara: string, pancawara: string, day: number, phase = "PENANGGAL" as const) => {
      const wewaran = {
        ...pawukon.wewaran,
        saptawara: { ...pawukon.wewaran.saptawara, name: saptawara },
        pancawara: { ...pawukon.wewaran.pancawara, name: pancawara },
      };
      return getDewasa({ ...pawukon, wewaran }, { ...saka, phase, day }, "MANUSA_YADNYA")
        .some(({ id }) => id === "amerta-bumi");
    };
    expect(matches("Soma", "Wage", 1)).toBe(true);
    expect(matches("Buda", "Pon", 10)).toBe(true);
    expect(matches("Soma", "Pon", 10)).toBe(false);
    expect(matches("Buda", "Pon", 11)).toBe(false);
    expect(getDewasa(pawukon, { ...saka, day: 5, phase: "PANGELONG" }))
      .not.toEqual(expect.arrayContaining([expect.objectContaining({ id: "dewasa-mentas" })]));
  });

  test("Wraspati day six triggers Rarung Pagelangan in either lunar phase and only in its categories", () => {
    expect(pawukon.wewaran.saptawara.name).toBe("Wraspati");
    for (const phase of ["PENANGGAL", "PANGELONG"] as const) {
      const lunarDate = { ...saka, phase, day: 6 };
      expect(getDewasa(pawukon, lunarDate, "PITRA_YADNYA")).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: "rarung-pagelangan", type: "ALA" })]),
      );
      expect(getDewasa(pawukon, lunarDate, "DEWA_YADNYA")).toEqual([]);
    }
  });
});

describe("Dewasa search", () => {
  test.each([
    ["", "2024-02-29", "invalid-date"],
    ["2023-02-29", "2023-03-01", "invalid-date"],
    ["2000-01-05", "2000-01-06", "invalid-date"],
    ["2024-03-01", "2024-02-29", "reversed-range"],
    ["2024-01-01", "2025-01-01", "range-too-long"],
  ])("validates %s through %s", (from, to, error) => {
    expect(searchDewasa(from, to)).toEqual({ error });
  });

  test("returns chronological, unique WITA dates with category-specific matches and all three statuses", () => {
    const { results } = searchDewasa("2024-01-01", "2024-12-31", "BUSINESS");
    expect(results).toBeDefined();
    if (!results) throw new Error("Expected valid search results");
    const dates = results.map(({ dateISO }) => dateISO);
    expect(dates).toEqual([...new Set(dates)].sort());
    expect(new Set(results.map(({ status }) => status))).toEqual(new Set(["recommended", "caution", "avoid"]));
    expect(results.flatMap(({ matches }) => matches.map(({ id }) => id))).toEqual(
      expect.arrayContaining(["amerta-gati", "kala-mangap", "kala-ngunya", "kala-pager"]),
    );
    for (const { dateISO, matches, status } of results) {
      const day = getWarigaForDate(new Date(`${dateISO}T00:00:00+08:00`));
      expect(matches.map(({ id }) => id)).toEqual(day.dewasa.filter(({ categories }) => categories.includes("BUSINESS")).map(({ id }) => id));
      expect(matches.every(({ conditions }) => conditions.length > 0)).toBe(true);
      const types = new Set(matches.map(({ type }) => type));
      expect(status).toBe(types.size === 2 ? "caution" : types.has("AYU") ? "recommended" : "avoid");
    }
    expect(searchDewasa(dates[0], dates[0], "BUSINESS").results).toEqual([results[0]]);
    expect(searchDewasa("2024-02-29", "2024-02-29", "MANUSA_YADNYA").results).toBeDefined();
  });
});
