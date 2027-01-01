import { describe, expect, test } from "vitest";
import { getPawukon, getSaka } from "@/lib/wariga";
import { LINTANG_DATASET } from "@/lib/wariga/lintang-profiles.dataset";
import { WUKU_ORDER, WUKU_PROFILES_DATASET } from "@/lib/wariga/wuku-profiles.dataset";
import {
  getIngkelByWukuIndex, getPratitiForDate, PENGIDER_IDER_PANCAWARA, INGKEL_DATASET,
  WATEK_ALIT_DATASET, WATEK_MADYA_DATASET, SASIH_BIRTH_DATASET, PRATITI_DATASET,
} from "@/lib/wariga/pewacakan-elements.dataset";
import { BAYUH_CONTEXT_LABELS, BAYUH_DESA_KALA_PATRA_NOTE, SAPTAWARA_SESAYUT_DATASET } from "@/lib/wariga/bayuh-oton";
import {
  EKAJALARESI_210_TABLE, EKAJALARESI_CATALOG, LINTANG_BY_WEWARAN, PAL_SRI_SEDANA_BRACKETS,
  PAL_SRI_SEDANA_MATRIX, PAL_SRI_SEDANA_SCORE_LEGEND,
} from "@/lib/wariga/pewacakan.datasets";
import { calculatePalSriSedana, calculatePetemon, calculatePewacakan, evaluatePetemon } from "@/lib/wariga/pewacakan.engine";
import { PETEMON_CULTURAL_DISCLAIMER } from "@/lib/wariga/petemon.dataset";

const date = (iso: string) => new Date(`${iso}T00:00:00+08:00`);
const reading = (birth: string, reference = birth) => calculatePewacakan(date(birth), date(reference));

describe("Pewacakan birth profiles", () => {
  test("has complete element and Bayuh reference catalogs", () => {
    expect([
      PENGIDER_IDER_PANCAWARA, INGKEL_DATASET, WATEK_ALIT_DATASET, WATEK_MADYA_DATASET,
      SASIH_BIRTH_DATASET, PRATITI_DATASET, BAYUH_CONTEXT_LABELS, SAPTAWARA_SESAYUT_DATASET,
    ].map((catalog) => Object.keys(catalog).length)).toEqual([5, 6, 4, 5, 12, 12, 5, 7]);
    expect(BAYUH_DESA_KALA_PATRA_NOTE).toContain("Desa Kala Patra");
  });

  test.each(["2024-02-28", "2024-06-21", "2024-06-22", "2025-03-29"])(
    "agrees at UTC noon and WITA midnight for %s, including Otonan recommendations", (iso) => {
      const noon = new Date(iso + "T12:00:00Z");
      const midnight = date(iso);
      expect(calculatePewacakan(noon, noon)).toEqual(calculatePewacakan(midnight, midnight));
    },
  );
  test("returns all eight layers across the Pawukon and Sasih cycles", () => {
    const start = date("2023-12-17").getTime();
    const sasihKeys = new Set<string>();
    const pratitiKeys = new Set<string>();
    const ingkelKeys = new Set<string>();
    for (let offset = 0; offset < 400; offset += 1) {
      const birth = new Date(start + offset * 86_400_000);
      const result = calculatePewacakan(birth, birth);
      const { wewaran, saka, wuku, lintang, baseElements, ingkel, pratiti } = result;
      expect(result).toStrictEqual(JSON.parse(JSON.stringify(result)));
      expect(wewaran).toEqual(getPawukon(birth).wewaran);
      expect(Object.keys(wewaran)).toHaveLength(10);
      expect(saka).toEqual(getSaka(birth));
      expect(wuku.profile).toEqual(WUKU_PROFILES_DATASET[WUKU_ORDER[wuku.index]]);
      expect(lintang.profile).toEqual(LINTANG_DATASET[lintang.key]);
      expect(baseElements).toMatchObject({
        saptawara: wewaran.saptawara,
        pengiderIder: { pancawara: result.pancawara, urip: result.uripPancawara },
        sasih: { number: saka?.sasihIndex, isNampih: saka?.isNampih },
        lunarPhase: saka?.phase,
      });
      expect(result.ekajalaresi).toEqual(EKAJALARESI_CATALOG[EKAJALARESI_210_TABLE[result.pawukonDay]]);
      expect(result.watekAlit.name).toBe(result.pewatekan.alit);
      expect(result.watekMadya.name).toBe(result.pewatekan.madya);
      expect(pratiti).toEqual(getPratitiForDate(birth));
      expect(result.palSriSedana.brackets.map(({ score }) => score)).toEqual(PAL_SRI_SEDANA_MATRIX[result.uripTotal]);
      expect(result.specialBirthDays).toMatchObject({ isPurnama: saka?.isPurnama, isTilem: saka?.isTilem });
      expect(result.kandaPat.birthSymbols).toHaveLength(4);
      expect(result.kandaPat.source.url).toMatch(/^https:/);
      sasihKeys.add(baseElements.sasih?.key ?? "");
      pratitiKeys.add(pratiti?.key ?? "");
      ingkelKeys.add(ingkel.key);
    }
    expect(sasihKeys.size).toBe(12);
    expect(pratitiKeys.size).toBe(12);
    expect(ingkelKeys.size).toBe(6);
  });

  test.each([
    ["2024-06-21", "SADHA", "Nampih Sada"],
    ["2027-05-20", "JYESTHA", "Nampih Desta"],
  ] as const)("uses the base Sasih profile and keeps Nampih on %s", (iso, key, sasihName) => {
    expect(reading(iso)).toMatchObject({
      saka: { sasihName, isNampih: true },
      baseElements: { sasih: { key, isNampih: true } },
    });
  });

  test("keeps Pawukon readings before the supported Saka era at the WITA boundary", () => {
    const before = new Date("2000-01-05T15:59:59.999Z");
    const after = new Date("2000-01-05T16:00:00Z");
    expect(calculatePewacakan(before, after)).toMatchObject({
      birthDateISO: "2000-01-05",
      wewaran: getPawukon(before).wewaran,
      saka: null,
      baseElements: { sasih: null, lunarPhase: null },
      pratiti: null,
      specialBirthDays: { isPurnama: null, isTilem: null },
    });
    expect(calculatePewacakan(after, after).saka).toEqual(getSaka(after));
  });

  test.each([
    ["2024-06-21", { isWukuWayang: true, isTumpek: false, isPurnama: true, isTilem: false }],
    ["2024-06-22", { isWukuWayang: true, isTumpek: true }],
    ["2024-01-10", { isPurnama: false, isTilem: true }],
    ["2024-03-09", { isWukuWayang: false, sapuhLegerNote: null, isTumpek: true }],
    ["2027-03-09", { isKajengKliwon: true, isAnggaraKasih: true }],
    ["2027-07-21", { isBudaCemeng: true, isAnggaraKasih: false }],
  ] as const)("detects independent special birth-day flags on %s", (iso, flags) => {
    const { specialBirthDays } = reading(iso);
    expect(specialBirthDays).toMatchObject(flags);
    if (specialBirthDays.isWukuWayang) expect(specialBirthDays.sapuhLegerNote).toContain("Sapuh Leger");
  });
  // Calendar readings use the feature plan spellings and the generated Ekajalaresi names.
  test.each([
    ["2026-05-24", 49, "Warigadean", "REDITE_UMANIS", 10, "Kala Sungsang", "Laku Pandita Sakti", "Sumur Sinaba", "Macan Katawan", "Bahu Putra"],
    ["2026-06-14", 70, "Dungulan", "REDITE_PAING", 14, "Gajah", "Laku Bulan", "Wisesa Segara", "Nuju Pati", "Luwih Bagia"],
    ["2026-06-17", 73, "Dungulan", "BUDA_KLIWON", 15, "Tiwa-tiwa", "Laku Surya", "Lebu Katiup Angin", "Kala Tinantang", "Buat Suka"],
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

  test("uses the reference Pancasuda remainders five and six", () => {
    expect(reading("2026-07-14").pancasuda.name).toBe("Satria Wirang");
    expect(reading("2026-06-29").pancasuda.name).toBe("Bumi Kapetak");
  });

  test("covers every Pararasan, Pancasuda and Rakam remainder", () => {
    const cases = {
      pararasan: [
        ["2023-12-29", "Laku Pandita Sakti"], ["2023-12-18", "Aras Tuding"],
        ["2023-12-25", "Aras Kembang"], ["2023-12-21", "Laku Bintang"],
        ["2023-12-17", "Laku Bulan"], ["2023-12-20", "Laku Surya"],
        ["2023-12-23", "Laku Air"], ["2023-12-19", "Laku Bumi"],
        ["2023-12-26", "Laku Api"], ["2023-12-24", "Laku Angin"],
      ],
      pancasuda: [
        ["2023-12-19", "Lebu Katiup Angin"], ["2023-12-17", "Wisesa Segara"],
        ["2023-12-22", "Tunggak Semi"], ["2023-12-21", "Satria Wibawa"],
        ["2023-12-18", "Sumur Sinaba"], ["2023-12-25", "Satria Wirang"],
        ["2024-01-01", "Bumi Kapetak"],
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
      const { gedong, profile, ...baseWuku } = wuku;
      expect(baseWuku).toEqual(pawukon.wuku);
      expect(profile).toEqual(WUKU_PROFILES_DATASET[WUKU_ORDER[pawukon.wuku.index]]);
      expect([wuku.dewa, wuku.kayu, wuku.burung, gedong.id, gedong.en, wuku.watak.id, wuku.watak.en].every(Boolean)).toBe(true);
      expect(result.uripTotal).toBe(pawukon.totalUrip);
      expect(result.uripSaptawara).toBe(pawukon.wewaran.saptawara.urip);
      expect(result.uripPancawara).toBe(pawukon.wewaran.pancawara.urip);
      expect(pewatekan).toEqual({ alit: pawukon.watekAlit, madya: pawukon.watekMadya });
      expect(lintang.key).toBe(`${pawukon.wewaran.saptawara.name.toUpperCase()}_${pawukon.wewaran.pancawara.name.toUpperCase()}`);
      expect(lintang).toEqual({ ...LINTANG_BY_WEWARAN[lintang.key], profile: LINTANG_DATASET[lintang.key] });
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
    expect(new Set(EKAJALARESI_210_TABLE)).toEqual(new Set(Object.keys(EKAJALARESI_CATALOG)));
    for (const key of EKAJALARESI_210_TABLE) {
      expect(Object.hasOwn(EKAJALARESI_CATALOG, key)).toBe(true);
      expect(EKAJALARESI_CATALOG[key].description.id.trim()).not.toBe("");
    }
  });

  test("covers all 30 Wuku reference profiles in Pawukon order", () => {
    expect(new Set(WUKU_ORDER)).toEqual(new Set(Object.keys(WUKU_PROFILES_DATASET)));
    expect(WUKU_ORDER).toHaveLength(30);
    WUKU_ORDER.forEach((key, index) => expect(WUKU_PROFILES_DATASET[key]).toMatchObject({ key, index }));
  });

  test("has all 35 expanded Lintang profiles with their original descriptions", () => {
    expect(Object.keys(LINTANG_DATASET)).toHaveLength(35);
    expect(Object.keys(LINTANG_DATASET).sort()).toEqual(Object.keys(LINTANG_BY_WEWARAN).sort());
    for (const { key, saptawara, pancawara, summary, strengths, challenges, relationshipStyle, careerTendencies } of Object.values(LINTANG_DATASET)) {
      expect(key).toBe(`${saptawara}_${pancawara}`);
      expect(summary.trim()).not.toBe("");
      expect(relationshipStyle.trim()).not.toBe("");
      for (const descriptions of [strengths, challenges, careerTendencies]) {
        expect(descriptions.length).toBeGreaterThan(0);
        expect(descriptions.every((description) => description.trim())).toBe(true);
      }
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

describe("Calendar reference anchors from balinese-date-js-lib 0.4.3", () => {
  test.each([
    ["2024-01-09", "PANGELONG", 13, true, "Aras Tuding", "Sumur Sinaba", "Nuju Pati", "Depat", "Lembu", "Gajah", "Manuk", "JATI"],
    ["2024-01-10", "PANGELONG", 15, false, "Aras Kembang", "Sumur Sinaba", "Demang Kandhuruwan", "Tangis", "Lintah", "Watu", "Manuk", "BHAWA"],
    ["2024-01-11", "PENANGGAL", 1, false, "Laku Bumi", "Lebu Katiup Angin", "Mantri Sinaroja", "Salah Ukur", "Uler", "Watu", "Manuk", "WIJNANA"],
    ["2024-01-25", "PENANGGAL", 15, false, "Laku Bintang", "Satria Wibawa", "Sanggar Waringin", "Sangka Tikel", "Uler", "Buta", "Buku", "WIJNANA"],
    ["2024-01-26", "PANGELONG", 1, false, "Laku Surya", "Tunggak Semi", "Mantri Sinaroja", "Bubu Bolong", "Lembu", "Wong", "Buku", "WIJNANA"],
  ] as const)("matches UTC noon on %s", (iso, phase, day, isNgunaratri, pararasan, pancasuda, rakam, lintang, alit, madya, ingkel, pratiti) => {
    const birth = new Date(`${iso}T12:00:00Z`);
    const pawukon = getPawukon(birth);
    expect(getSaka(birth)).toMatchObject({ phase, day, isNgunaratri });
    expect(pawukon).toMatchObject({ pararasan, pancasuda, rakam, lintang, watekAlit: alit, watekMadya: madya, ingkel });
    expect(calculatePewacakan(birth, birth)).toMatchObject({
      pararasan: { name: pararasan }, pancasuda: { name: pancasuda }, rakam: { name: rakam }, pewatekan: { alit, madya },
    });
    expect(getIngkelByWukuIndex(pawukon.wuku.index).name).toBe(ingkel);
    expect(getPratitiForDate(birth).key).toBe(pratiti);
  });

  test.each([
    ["2024-09-17", "BHAWA"],
    ["2025-05-27", "WEDANA"],
  ] as const)("handles Nguna Ratri at a phase boundary on %s", (iso, key) => {
    const birth = new Date(`${iso}T12:00:00Z`);
    expect(getSaka(birth).isNgunaratri).toBe(true);
    expect(getPratitiForDate(birth).key).toBe(key);
  });
});

describe("WITA birthday and Pal Sri Sedana", () => {
  test("defines all age labels and score meanings", () => {
    expect(PAL_SRI_SEDANA_BRACKETS).toHaveLength(18);
    expect(PAL_SRI_SEDANA_BRACKETS[0].label).toBe("0–6 th");
    expect(PAL_SRI_SEDANA_BRACKETS[17].label).toBe("103–108 th");
    expect(Object.keys(PAL_SRI_SEDANA_SCORE_LEGEND)).toEqual(["0", "1", "2", "3", "4", "5", "6", "7", "8"]);
  });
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

  test("advances an age bracket at WITA midnight on the seventh birthday", () => {
    const birth = new Date("2019-08-11T16:00:00Z");
    const before = calculatePewacakan(birth, new Date("2026-08-11T15:59:59.999Z"));
    const after = calculatePewacakan(birth, new Date("2026-08-11T16:00:00Z"));
    expect(before).toMatchObject({ birthDateISO: "2019-08-12", ageYears: 6, palSriSedana: { currentBracketIndex: 0 } });
    expect(after).toMatchObject({ birthDateISO: "2019-08-12", ageYears: 7, palSriSedana: { currentBracketIndex: 1 } });
    expect(birth.toISOString()).toBe("2019-08-11T16:00:00.000Z");
  });

  test.each([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18] as const)(
    "uses %i verified scores and wraps after the last full bracket",
    (urip) => {
      const scores = PAL_SRI_SEDANA_MATRIX[urip];
      expect(scores).toHaveLength(urip);
      expect(scores.every((score) => Number.isInteger(score) && score >= 0 && score <= 8)).toBe(true);
      const last = calculatePalSriSedana(urip, urip * 6);
      expect(last).toMatchObject({ currentBracketIndex: urip - 1, hasVerifiedData: true, isWrappedCycle: false });
      expect(last.brackets.map(({ score }) => score)).toEqual(scores);
      expect(last.brackets[urip - 1].label).toBe(`${urip * 6 - 5}–${urip * 6} th`);
      expect(calculatePalSriSedana(urip, urip * 6 + 1)).toMatchObject({ currentBracketIndex: 0, isWrappedCycle: true });
      expect(calculatePalSriSedana(urip, urip * 12 + 7)).toMatchObject({ currentBracketIndex: 1, isWrappedCycle: true });
    },
  );

  test.each([
    [6, 0, "0–6 th", 1],
    [7, 1, "7–12 th", 0],
    [30, 4, "25–30 th", 4],
  ])("maps age %i to the expected Urip 14 bracket", (age, index, label, score) => {
    const result = calculatePalSriSedana(14, age);
    expect(result.currentBracketIndex).toBe(index);
    expect(result.brackets.filter(({ isCurrentAge }) => isCurrentAge)).toEqual([
      expect.objectContaining({ index, label, score }),
    ]);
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
    expect(reverse).toEqual({
      ...report,
      personA: report.personB,
      personB: report.personA,
      pancawaraHarmony: {
        ...report.pancawaraHarmony,
        directionPairLabel: report.pancawaraHarmony.directionPairLabel.split(" × ").reverse().join(" × "),
        elementPairLabel: report.pancawaraHarmony.elementPairLabel.split(" × ").reverse().join(" × "),
      },
    });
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
    expect(() => calculatePetemon(new Date(NaN), b)).toThrow(RangeError);
  });

  test("counts both people when they share the same civil birth date", () => {
    const birth = date("2024-02-28");
    const result = calculatePetemon(birth, birth);
    expect(result.personA).toEqual(result.personB);
    expect(result).toMatchObject({ combinedUrip: 30, cycleMod4: { index: 2, name: "Dana" } });
    expect(result).toMatchObject({
      bagi4: { entry: { key: "DANA" } },
      bagi5: { entry: { key: "PATI" } },
      pancawaraHarmony: { entry: { key: "SEIRAMA" } },
      overall: { tier: "selaras_dinamis" },
      disclaimer: PETEMON_CULTURAL_DISCLAIMER,
    });
  });

  test("evaluates both remainder tables for every combined Urip from 14 to 36", () => {
    const start = date("2023-12-17").getTime();
    const people = Array.from({ length: 35 }, (_, offset) => {
      const birth = new Date(start + offset * 86_400_000);
      return calculatePewacakan(birth, birth);
    });
    const totals = new Set<number>();
    const tiers = new Set<string>();
    for (const a of people) {
      for (const b of people) {
        const total = a.uripTotal + b.uripTotal;
        const result = evaluatePetemon(a, b);
        expect(result).toMatchObject({
          combinedUrip: total,
          bagi4: { divisor: 4, remainder: total % 4, entry: { key: ["PATI", "SRI", "DANA", "LARA"][total % 4], remainder: total % 4 } },
          bagi5: { divisor: 5, remainder: total % 5, entry: { key: ["PATI", "SRI", "LUNGGUH", "GEDONG", "LARA"][total % 5], remainder: total % 5 } },
          disclaimer: PETEMON_CULTURAL_DISCLAIMER,
        });
        totals.add(total);
        tiers.add(result.overall.tier);
      }
    }
    expect([...totals].sort((a, b) => a - b)).toEqual(Array.from({ length: 23 }, (_, index) => index + 14));
    expect(tiers).toEqual(new Set(["sangat_selaras", "selaras_dinamis", "perlu_penyelarasan"]));
  });

  test.each([
    ["2023-12-17", "2023-12-22", "SEIRAMA"],
    ["2023-12-17", "2023-12-20", "PENYEIMBANG_TENGAH"],
    ["2023-12-17", "2023-12-18", "SALING_MELENGKAPI"],
    ["2023-12-17", "2023-12-19", "POROS_KONTRAS"],
    ["2023-12-21", "2023-12-18", "POROS_KONTRAS"],
  ] as const)("classifies Pengider-ider harmony for %s and %s as %s", (a, b, key) => {
    const direct = evaluatePetemon(reading(a), reading(b));
    expect(direct.pancawaraHarmony.entry.key).toBe(key);
    expect(calculatePetemon(date(a), date(b))).toMatchObject({
      bagi4: direct.bagi4,
      bagi5: direct.bagi5,
      pancawaraHarmony: direct.pancawaraHarmony,
      overall: direct.overall,
    });
    expect(evaluatePetemon(reading(b), reading(a)).pancawaraHarmony.entry.key).toBe(key);
  });
});
