import { describe, expect, test } from "vitest";
import {
  evaluateBayuhOton, findRecommendedBayuhDates, type BayuhBirthFlags, type BayuhOtonInput,
} from "@/lib/wariga/bayuh-oton";
import { dayNumberToISO, witaDayNumber } from "@/lib/wariga/pawukon";
import { calculatePewacakan } from "@/lib/wariga/pewacakan.engine";
import { WUKU_PROFILES_DATASET } from "@/lib/wariga/wuku-profiles.dataset";
import type { WarigaAttributeEntry } from "@/lib/wariga/pewacakan.types";

const neutral: WarigaAttributeEntry = {
  id: "fixture", name: "Fixture", tone: "netral", description: { id: "Catatan uji.", en: "Test note." },
};
const flags: BayuhBirthFlags = {
  isWukuWayang: false, isTumpekWayang: false, isKajengKliwon: false,
  isTumpek: false, isPurnama: false, isTilem: false, isBudaCemeng: false, isAnggaraKasih: false,
};
const input: BayuhOtonInput = {
  wuku: WUKU_PROFILES_DATASET.SINTA, saptawara: "REDITE", pancawara: "PAING",
  flags, ekajalaresi: null, rakam: neutral, pancasuda: neutral,
};
const civil = (iso: string) => new Date(iso + "T00:00:00+08:00");

describe("Bayuh Oton levels", () => {
  test.each([false, true])("uses Sapuh Leger for Wuku Wayang (Tumpek: %s)", (isTumpekWayang) => {
    const result = evaluateBayuhOton({
      ...input, wuku: WUKU_PROFILES_DATASET.WAYANG,
      flags: { ...flags, isWukuWayang: true, isTumpekWayang, isTumpek: isTumpekWayang },
    });
    expect(result.level).toBe("SAPUH_LEGER");
    expect(result.triggers.map(({ id }) => id)).toEqual([isTumpekWayang ? "tumpek_wayang" : "wuku_wayang"]);
    expect(result.upakaraOutline).toHaveLength(4);
  });

  test.each([
    "isKajengKliwon", "isTumpek", "isPurnama", "isTilem", "isGalungan", "isSaraswati",
    "isKuningan", "isPagerwesi", "isBudaCemeng", "isAnggaraKasih",
  ] as const)("uses Bayuh Khusus for %s", (flag) => {
    const result = evaluateBayuhOton({ ...input, flags: { ...flags, [flag]: true } });
    expect(result.level).toBe("BAYUH_KHUSUS");
    expect(result.triggers[0].tier).toBe(2);
    expect(result.upakaraOutline).toHaveLength(flag === "isPurnama" ? 4 : 3);
  });

  test.each(["ekajalaresi", "rakam", "pancasuda"] as const)("uses Bayuh Penyeimbang for waspada %s", (attribute) => {
    const result = evaluateBayuhOton({ ...input, [attribute]: { ...neutral, tone: "waspada" } });
    expect(result.level).toBe("BAYUH_PENYEIMBANG");
    expect(result.triggers[0]).toMatchObject({ tier: 3, detail: expect.stringContaining("Catatan uji.") });
  });

  test("uses regular Otonan with only the core upakara when there are no triggers", () => {
    const result = evaluateBayuhOton(input);
    expect(result.level).toBe("OTONAN_REGULER");
    expect(result.triggers).toEqual([]);
    expect(result.upakaraOutline).toHaveLength(1);
  });

  test.each(["isOtonMatemu", "isBornDuringEclipse", "hasFamilySpecialBirth"] as const)(
    "elevates a regular Otonan with %s", (key) => {
      const result = evaluateBayuhOton({ ...input, contextOptions: { [key]: true } });
      expect(result.contextApplied[key]).toBe(true);
      expect(result.level).toBe("BAYUH_KHUSUS");
      expect(result.triggers[0].tier).toBe("KONTEKS");
    },
  );

  test("adds the adult execution note for a flagged reading with no prior Bayuh", () => {
    const contextOptions = { hasNeverDoneBayuhOton: true };
    expect(evaluateBayuhOton({ ...input, contextOptions }).level).toBe("OTONAN_REGULER");
    const result = evaluateBayuhOton({ ...input, flags: { ...flags, isTilem: true }, contextOptions });
    expect(result.contextApplied.hasNeverDoneBayuhOton).toBe(true);
    expect(result.summary).toContain("usia dewasa");
  });
});

test("prioritizes Otonan, deduplicates overlapping dates and kinds, and probes in WITA", () => {
  const dates = findRecommendedBayuhDates({
    referenceDate: civil("2024-07-12"),
    nextOtonanDate: civil("2024-07-13"),
    maxAdditionalDates: 4,
    probeDay: (date) => {
      const day = dayNumberToISO(witaDayNumber(date));
      return {
        isBanyuPinaruh: day === "2024-07-13" || day === "2024-07-14",
        isPurnama: day === "2024-07-14" || day === "2024-07-15" || day === "2024-07-16",
        isTilem: day === "2024-07-17",
        isKajengKliwon: day === "2024-07-18",
      };
    },
  });
  expect(dates.map(({ kind, daysFromReference }) => [kind, daysFromReference])).toEqual([
    ["OTONAN_BERIKUTNYA", 1], ["BANYU_PINARUH", 2], ["PURNAMA", 3], ["TILEM", 5], ["KAJENG_KLIWON", 6],
  ]);
  expect(new Set(dates.map(({ isoDate }) => isoDate)).size).toBe(dates.length);
});

test.each([
  ["2024-02-28", "galungan"], ["2024-03-09", "kuningan"], ["2024-03-10", "tilem"],
  ["2024-01-25", "purnama"], ["2024-07-13", "saraswati"], ["2023-12-20", "pagerwesi"],
  ["2024-06-22", "tumpek_wayang"],
])("uses the existing Rainan and Saka markers for %s", (birth, trigger) => {
  const { bayuhOton } = calculatePewacakan(civil(birth), civil("2024-07-13"));
  expect(bayuhOton.triggers.map(({ id }) => id)).toContain(trigger);
});

test("finds Banyu Pinaruh after Saraswati through the calendar adapter", () => {
  const { bayuhOton } = calculatePewacakan(civil("2024-06-22"), civil("2024-07-13"));
  expect(bayuhOton.recommendedDates).toHaveLength(4);
  expect(bayuhOton.recommendedDates[0].kind).toBe("OTONAN_BERIKUTNYA");
  expect(bayuhOton.recommendedDates[1]).toMatchObject({
    kind: "BANYU_PINARUH", isoDate: "2024-07-14", daysFromReference: 1,
  });
});

test.each(Object.values(WUKU_PROFILES_DATASET))("Kala Gra follows $key", (wuku) => {
  const result = evaluateBayuhOton({ ...input, wuku, flags: { ...flags, isPurnama: true } })
  expect(result.penekGempel).toBe(wuku.urip)
  expect(result.triggers.filter(t => t.title === "Sesayut Kala Gra")).toHaveLength(1)
  expect(result.upakaraOutline.find(item => item.id === "kala_gra")?.role).toContain(wuku.urip + " penek gempel")
})

test("Melik raises the minimum and respects Sapuh Leger", () => {
  const contextOptions = { isKelahiranMelik: true }
  const regular = evaluateBayuhOton(input)
  expect(regular.penekGempel).toBeNull()
  expect(regular.melikOutline).toHaveLength(0)
  const melik = evaluateBayuhOton({ ...input, contextOptions })
  expect(melik.level).toBe("BAYUH_KHUSUS")
  expect(melik.melikOutline).toHaveLength(8)
  expect(evaluateBayuhOton({ ...input, contextOptions, wuku: WUKU_PROFILES_DATASET.WAYANG,
    flags: { ...flags, isWukuWayang: true } }).level).toBe("SAPUH_LEGER")
})
