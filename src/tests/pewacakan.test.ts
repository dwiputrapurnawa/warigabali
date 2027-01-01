import { describe, expect, test } from "vitest";
import { getPawukon } from "@/lib/wariga";
import {
  EKAJALARESI_210_TABLE, EKAJALARESI_CATALOG, LINTANG_BY_WEWARAN, PAL_SRI_SEDANA_MATRIX,
} from "@/lib/wariga/pewacakan.datasets";
import { calculatePalSriSedana, calculatePetemon, calculatePewacakan } from "@/lib/wariga/pewacakan.engine";

const date = (iso: string) => new Date(`${iso}T00:00:00+08:00`);
const reading = (birth: string, reference = birth) => calculatePewacakan(date(birth), date(reference));

describe("Pewacakan birth profiles", () => {
  // Calendar readings use the feature plan spellings and the generated Ekajalaresi names.
  test.each([
    ["2026-05-24", 49, "Warigadean", "REDITE_UMANIS", 10, "Kala Sungsang", "Laku Pandita Sakti", "Sumur Sinaba", "Macan Katawan", "Bahu Putra"],
    ["2026-06-14", 70, "Dungulan", "REDITE_PAING", 14, "Gajah", "Laku Bulan", "Wisesa Segara", "Nuju Pati", "Luwih Bagia"],
    ["2026-06-17", 73, "Dungulan", "BUDA_KLIWON", 15, "Tiwa-tiwa", "Laku Surya", "Lebu Katiub Angin", "Kala Tinantang", "Buat Suka"],
    ["2026-06-27", 83, "Kuningan", "SANISCARA_KLIWON", 17, "Pagelangan", "Laku Bumi", "Tunggak Semi", "Sanggar Waringin", "Werdhi Putra"],
    ["2026-07-29", 115, "Krulut", "BUDA_PAING", 16, "Gajah Mina", "Laku Air", "Wisesa Segara", "Sanggar Waringin", "Buat Suka"],
    ["2026-08-12", 129, "Tambir", "BUDA_UMANIS", 12, "Tangis", "Aras Kembang", "Sumur Sinaba", "Demang Kandhuruwan", "Kinasihan Jana"],
  ] as const)("matches the calendar reference for %s", (iso, day, wuku, key, urip, lintang, pararasan, pancasuda, rakam, ekajalaresi) => {
    const result = reading(iso);
    expect(result).toMatchObject({
      birthDateISO: iso, pawukonDay: day, ageYears: 0, uripTotal: urip, wuku: { name: wuku },
      lintang: { key, name: lintang }, pararasan: { name: pararasan }, pancasuda: { name: pancasuda }, rakam: { name: rakam },
    });
    expect(result.ekajalaresi?.name ?? null).toBe(ekajalaresi);
  });

  test("uses the feature plan's Pancasuda remainders five and six", () => {
    // The legacy calendar assigns these two labels in the opposite order.
    expect(reading("2026-07-14").pancasuda.name).toBe("Bumi Kepetak");
    expect(reading("2026-06-29").pancasuda.name).toBe("Satria Wirang");
  });

  test("covers every Pararasan, Pancasuda and Rakam remainder", () => {
    const cases = {
      pararasan: [
        ["2023-12-29", "Laku Pandita Sakti"], ["2023-12-18", "Aras Tuding"],
        ["2023-12-25", "Aras Kembang"], ["2023-12-21", "Laku Bintang"],
        ["2023-12-17", "Laku Bulan"], ["2023-12-20", "Laku Surya"],
        ["2023-12-23", "Laku Air"], ["2023-12-19", "Laku Bumi"],
        ["2023-12-26", "Laku Geni"], ["2023-12-24", "Laku Angin"],
      ],
      pancasuda: [
        ["2023-12-19", "Lebu Katiub Angin"], ["2023-12-17", "Wisesa Segara"],
        ["2023-12-22", "Tunggak Semi"], ["2023-12-21", "Satria Wibawa"],
        ["2023-12-18", "Sumur Sinaba"], ["2023-12-25", "Bumi Kepetak"],
        ["2024-01-01", "Satria Wirang"],
      ],
      rakam: [
        ["2023-12-17", "Nuju Pati"], ["2023-12-20", "Kala Tinantang"],
        ["2023-12-18", "Demang Kandhuruwan"], ["2023-12-21", "Sanggar Waringin"],
        ["2023-12-19", "Mantri Sinaroja"], ["2023-12-25", "Macan Katawan"],
      ],
    } as const;
    for (const rule of ["pararasan", "pancasuda", "rakam"] as const) {
      for (const [iso, name] of cases[rule]) expect(reading(iso)[rule].name).toBe(name);
    }
  });

  test("resolves 35 keyed Lintang, all 30 Wuku and both Pewatekan across an entire cycle", () => {
    const start = date("2023-12-17").getTime();
    const names = new Set<string>();
    const keys = new Set<string>();
    const totals = new Set<number>();
    const alit = new Set<string>();
    const madya = new Set<string>();
    for (let i = 0; i < 210; i++) {
      const birth = new Date(start + i * 86_400_000);
      const pawukon = getPawukon(birth);
      const result = calculatePewacakan(birth, birth);
      const { wuku, lintang, pewatekan } = result;
      const { gedong, ...baseWuku } = wuku;
      expect(baseWuku).toEqual(pawukon.wuku);
      expect([wuku.dewa, wuku.kayu, wuku.burung, gedong.id, gedong.en, wuku.watak.id, wuku.watak.en].every(Boolean)).toBe(true);
      expect(result.uripTotal).toBe(pawukon.totalUrip);
      expect(result.uripSaptawara).toBe(pawukon.wewaran.saptawara.urip);
      expect(result.uripPancawara).toBe(pawukon.wewaran.pancawara.urip);
      expect(pewatekan).toEqual({ alit: pawukon.watekAlit, madya: pawukon.watekMadya });
      expect(lintang.key).toBe(`${pawukon.wewaran.saptawara.name.toUpperCase()}_${pawukon.wewaran.pancawara.name.toUpperCase()}`);
      expect(lintang).toEqual(LINTANG_BY_WEWARAN[lintang.key]);
      expect(lintang.summary.id && lintang.summary.en).toBeTruthy();
      keys.add(lintang.key);
      names.add(wuku.name);
      totals.add(result.uripTotal);
      alit.add(pewatekan.alit);
      madya.add(pewatekan.madya);
    }
    expect(keys).toEqual(new Set(Object.keys(LINTANG_BY_WEWARAN)));
    expect(keys.size).toBe(35);
    expect(names.size).toBe(30);
    expect(totals.size).toBe(12);
    expect(alit).toEqual(new Set(["Lintah", "Uler", "Gajah", "Lembu"]));
    expect(madya).toEqual(new Set(["Wong", "Gajah", "Watu", "Buta", "Suku"]));
    expect(reading("2024-02-28").wuku.gedong).toEqual({ id: "Terkunci", en: "Locked" });
    expect(LINTANG_BY_WEWARAN.SANISCARA_PAING.name).toBe("Ru");
  });

  test("covers all 210 Pawukon days with catalog entries", () => {
    expect(Object.keys(EKAJALARESI_CATALOG)).toHaveLength(28);
    expect(EKAJALARESI_210_TABLE).toHaveLength(210);
    for (const key of EKAJALARESI_210_TABLE) {
      expect(Object.hasOwn(EKAJALARESI_CATALOG, key)).toBe(true);
      expect(EKAJALARESI_CATALOG[key].description.id.trim()).not.toBe("");
    }
  });

  test.each([
    ["2023-12-17", 0, "Suka Pinanggih", "suka_pinanggih"],
    ["2024-02-28", 73, "Buat Suka", "buat_suka"],
    ["2024-07-13", 209, "Manggih Suka", "manggih_suka"],
    ["2024-07-14", 0, "Suka Pinanggih", "suka_pinanggih"],
  ] as const)("resolves the verified Ekajalaresi for %s", (iso, index, name, key) => {
    const result = reading(iso);
    expect(result.pawukonDay).toBe(index);
    expect(EKAJALARESI_210_TABLE[index]).toBe(key);
    expect(result.ekajalaresi).toEqual(EKAJALARESI_CATALOG[key]);
    expect(result.ekajalaresi?.name).toBe(name);
  });

  test("keeps result mutations away from subsequent calls", () => {
    const result = reading("2026-06-17");
    const expected = reading("2026-06-17");
    result.lintang.summary.en = "edited";
    result.wuku.watak.en = "edited";
    result.wuku.gedong.en = "edited";
    result.pancasuda.description.en = "edited";
    if (result.ekajalaresi) result.ekajalaresi.description.en = "edited";
    result.palSriSedana.brackets[0].label = "edited";
    expect(reading("2026-06-17")).toEqual(expected);
  });
});

describe("WITA birthday and Pal Sri Sedana", () => {
  test.each([
    ["2024-02-29", "2024-02-29", 0],
    ["2024-02-29", "2025-02-28", 0],
    ["2024-02-29", "2025-03-01", 1],
    ["2024-02-29", "2028-02-28", 3],
    ["2024-02-29", "2028-02-29", 4],
    ["2004-02-29", "2100-02-28", 95],
    ["2004-02-29", "2100-03-01", 96],
    ["0004-02-29", "0005-03-01", 1],
  ] as const)("birth %s and WITA reference %s yield age %i", (birth, reference, age) => {
    expect(reading(birth, reference).ageYears).toBe(age);
  });

  test("advances an age bracket at WITA midnight on the sixth birthday", () => {
    const birth = new Date("2019-08-11T16:00:00Z");
    const before = calculatePewacakan(birth, new Date("2025-08-11T15:59:59.999Z"));
    const after = calculatePewacakan(birth, new Date("2025-08-11T16:00:00Z"));
    expect(before).toMatchObject({ birthDateISO: "2019-08-12", ageYears: 5, palSriSedana: { currentBracketIndex: 0 } });
    expect(after).toMatchObject({ birthDateISO: "2019-08-12", ageYears: 6, palSriSedana: { currentBracketIndex: 1 } });
    expect(birth.toISOString()).toBe("2019-08-11T16:00:00.000Z");
  });

  test("includes all 14 brackets and keeps the final bracket active after age 84", () => {
    const { brackets, hasVerifiedData } = calculatePalSriSedana(15, 84);
    expect(hasVerifiedData).toBe(false);
    expect(brackets.map(({ label }) => label)).toEqual([
      "0–6", "6–12", "12–18", "18–24", "24–30", "30–36", "36–42", "42–48",
      "48–54", "54–60", "60–66", "66–72", "72–78", "78–84+",
    ]);
    expect(brackets.filter(({ isCurrentAge }) => isCurrentAge)).toEqual([
      { index: 13, minAge: 78, maxAge: 84, label: "78–84+", score: null, level: "belum_terisi", isCurrentAge: true },
    ]);
    for (let i = 0; i < 14; i++) expect(calculatePalSriSedana(15, i * 6).currentBracketIndex).toBe(i);
    expect(calculatePalSriSedana(15, 77).currentBracketIndex).toBe(12);
    expect(calculatePalSriSedana(15, 102).currentBracketIndex).toBe(13);
    expect(brackets.every(({ score, level }) => score === null && level === "belum_terisi")).toBe(true);
    expect(Object.values(PAL_SRI_SEDANA_MATRIX)).toEqual(Array.from({ length: 12 }, () => Array<null>(14).fill(null)));
  });

  test("rejects invalid timestamps, later births and invalid bracket ages", () => {
    expect(() => reading("2024-03-01", "2024-02-29")).toThrow(RangeError);
    expect(() => calculatePewacakan(new Date(NaN), date("2024-02-29"))).toThrow(RangeError);
    expect(() => calculatePewacakan(date("2024-02-29"), new Date(NaN))).toThrow(RangeError);
    for (const age of [-1, 1.1, NaN, Infinity]) expect(() => calculatePalSriSedana(15, age)).toThrow(RangeError);
  });
});

describe("Petemon", () => {
  test.each([
    ["2026-05-24", "2026-06-14", 24, 0, "Pati"],
    ["2026-05-24", "2026-06-17", 25, 1, "Sri"],
    ["2026-05-24", "2026-07-29", 26, 2, "Dana"],
    ["2026-05-24", "2026-06-27", 27, 3, "Lara"],
  ] as const)("maps %s and %s to total %i and cycle index %i (%s)", (a, b, total, index, name) => {
    const report = calculatePetemon(date(a), date(b));
    const reverse = calculatePetemon(date(b), date(a));
    expect(report).toMatchObject({ combinedUrip: total, cycleMod4: { index, name } });
    expect(reverse).toEqual({ ...report, personA: report.personB, personB: report.personA });
  });

  test("returns both WITA civil dates and their individual Lintang and Urip", () => {
    const a = new Date("2024-02-28T15:59:59.999Z");
    const b = new Date("2024-02-28T16:00:00Z");
    expect(calculatePetemon(a, b)).toMatchObject({
      personA: { dateISO: "2024-02-28", uripTotal: 15, lintangName: "Tiwa-tiwa" },
      personB: { dateISO: "2024-02-29", uripTotal: 13, lintangName: "Sangkatikel" },
      combinedUrip: 28,
    });
    expect(() => calculatePetemon(a, new Date(NaN))).toThrow(RangeError);
  });
});
