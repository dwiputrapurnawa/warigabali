import { describe, expect, test } from "vitest";
import { getPawukon, getWarigaForDate } from "@/lib/wariga";
import { WUKU } from "@/lib/wariga/constants";

const date = (iso: string) => new Date(`${iso}T12:00:00+08:00`);
const ids = (iso: string) => getWarigaForDate(date(iso)).rainan.map(({ id }) => id);

describe("Pawukon", () => {
  test("anchors Buda Kliwon Dungulan and its Urip to Galungan", () => {
    expect(getPawukon(date("2024-02-28"))).toMatchObject({
      pawukonDay: 73, wuku: { index: 10, name: "Dungulan", urip: 4 }, totalUrip: 15,
      wewaran: {
        ekawara: { name: "Luang" }, dwiwara: { name: "Pepet" }, triwara: { name: "Beteng" },
        caturwara: { name: "Menala" }, pancawara: { name: "Kliwon", urip: 8 },
        sadwara: { name: "Aryang" }, saptawara: { name: "Buda", urip: 7 },
        astawara: { name: "Uma" }, sangawara: { name: "Tulus" }, dasawara: { name: "Manuh" },
      },
    });
  });

  test.each([
    ["2024-02-28", "galungan"], ["2024-03-09", "kuningan"],
    ["2024-07-13", "saraswati"], ["2024-07-17", "pagerwesi"],
    ["2024-09-25", "galungan"], ["2024-10-05", "kuningan"],
    ["2025-04-23", "galungan"], ["2025-05-03", "kuningan"],
    ["2025-09-06", "saraswati"], ["2025-09-10", "pagerwesi"],
    ["2025-11-19", "galungan"], ["2025-11-29", "kuningan"],
    ["2026-04-04", "saraswati"], ["2026-04-08", "pagerwesi"],
    ["2026-06-17", "galungan"], ["2026-06-27", "kuningan"],
    ["2026-10-31", "saraswati"], ["2026-11-04", "pagerwesi"],
  ])("%s observes %s", (iso, event) => {
    expect(ids(iso)).toContain(event);
  });

  test("preserves simultaneous Kajeng Kliwon and Tumpek Wayang", () => {
    expect(ids("2024-06-22")).toEqual(expect.arrayContaining(["kajeng-kliwon", "tumpek-wayang"]));
    expect(ids("2026-10-25")).toEqual(expect.arrayContaining(["kajeng-kliwon", "purnama"]));
    expect(ids("2024-06-21")).not.toContain("kajeng-kliwon");
  });

  test("checks all positions in a 210-day cycle, including negative offsets and wrap", () => {
    const start = date("2023-12-17").getTime();
    const cycle = Array.from({ length: 210 }, (_, i) => getPawukon(new Date(start + i * 86_400_000)));
    expect(cycle.map((day) => day.pawukonDay)).toEqual(Array.from({ length: 210 }, (_, i) => i));
    expect(new Set(cycle.map(({ wuku }) => wuku.index)).size).toBe(30);
    expect(cycle[0].wewaran.pancawara.name).toBe("Paing");
    expect(cycle[209].wewaran.pancawara.name).toBe("Umanis");
    expect(cycle.slice(69, 74).map(({ wewaran }) => wewaran.caturwara.name)).toEqual(["Laba", "Jaya", "Jaya", "Jaya", "Menala"]);
    expect(cycle.slice(69, 74).map(({ wewaran }) => wewaran.astawara.name)).toEqual(["Brahma", "Kala", "Kala", "Kala", "Uma"]);
    expect(cycle.slice(0, 5).map(({ wewaran }) => wewaran.sangawara.name)).toEqual(["Dangu", "Dangu", "Dangu", "Dangu", "Jangur"]);
    expect(cycle.filter(({ wewaran }) => wewaran.triwara.name === "Kajeng" && wewaran.pancawara.name === "Kliwon")).toHaveLength(14);
    expect(getPawukon(new Date(start - 86_400_000)).pawukonDay).toBe(209);
    expect(getPawukon(new Date(start + 210 * 86_400_000)).pawukonDay).toBe(0);
    expect(WUKU).toHaveLength(30);
    for (const wuku of WUKU) expect([wuku.dewa, wuku.kayu, wuku.burung, wuku.watak.id, wuku.watak.en].every(Boolean)).toBe(true);
  });

  test("rolls at WITA midnight through Gregorian leap day without mutating input", () => {
    const before = new Date("2024-02-28T15:59:59.999Z");
    const after = new Date("2024-02-28T16:00:00.000Z");
    expect(getPawukon(before)).toMatchObject({ dateISO: "2024-02-28", pawukonDay: 73 });
    expect(getPawukon(after)).toMatchObject({ dateISO: "2024-02-29", pawukonDay: 74 });
    expect(getPawukon(new Date("2024-02-29T16:00:00Z"))).toMatchObject({ dateISO: "2024-03-01", pawukonDay: 75 });
    expect(after.toISOString()).toBe("2024-02-28T16:00:00.000Z");
    expect(() => getPawukon(new Date(NaN))).toThrow(RangeError);
  });

  test("keeps result mutations away from future engine output", () => {
    const input = date("2024-09-17");
    const result = getWarigaForDate(input);
    const expected = getWarigaForDate(input);
    result.wuku.watak.en = "changed";
    result.wewaran.pancawara.name = "changed";
    result.rainan[0].description.en = "changed";
    result.dewasa[0].categories.length = 0;
    expect(getWarigaForDate(input)).toEqual(expected);
  });
});
