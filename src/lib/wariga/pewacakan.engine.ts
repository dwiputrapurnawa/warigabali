import { dayNumberToISO, getPawukon, witaDayNumber } from "./pawukon";
import {
  EKAJALARESI_210_TABLE, EKAJALARESI_CATALOG, LINTANG_BY_WEWARAN, PAL_SRI_SEDANA_BRACKET_COUNT,
  PAL_SRI_SEDANA_MATRIX, PANCASUDA, PANCASUDA_SAPTAWARA_WEIGHTS, PANCAWARA_KEYS, PARARASAN,
  PETEMON_CYCLE, RAKAM, RAKAM_PANCAWARA_WEIGHTS, RAKAM_SAPTAWARA_WEIGHTS, SAPTAWARA_KEYS,
  WUKU_GEDONG_BY_NAME,
} from "./pewacakan.datasets";
import type {
  PalSriSedanaBracket, PetemonResult, PewacakanResult, UripTotal, WarigaAttributeEntry,
} from "./pewacakan.types";

function isUripTotal(value: number): value is UripTotal {
  return Number.isInteger(value) && value >= 7 && value <= 18;
}

function getBirthClassification(date: Date) {
  const pawukon = getPawukon(date);
  const { saptawara, pancawara } = pawukon.wewaran;
  const saptaKey = SAPTAWARA_KEYS[saptawara.index];
  const pancaKey = PANCAWARA_KEYS[pancawara.index];
  const urip = pawukon.totalUrip;
  if (!isUripTotal(urip)) throw new RangeError("Pawukon Urip total must be between 7 and 18");
  return { pawukon, saptawara, pancawara, urip, lintang: LINTANG_BY_WEWARAN[`${saptaKey}_${pancaKey}`] };
}

function completedYears(birthISO: string, referenceISO: string) {
  if (birthISO > referenceISO) throw new RangeError("Birth date is after the WITA reference date");
  const yearDifference = Number(referenceISO.slice(0, 4)) - Number(birthISO.slice(0, 4));
  // A 29 February birthday is reached on 1 March in a non-leap year.
  return yearDifference - Number(referenceISO.slice(5) < birthISO.slice(5));
}

const scoreLevels = ["sangat_rendah", "rendah", "sedang", "baik", "sangat_baik"] as const;

export function calculatePalSriSedana(uripTotal: UripTotal, ageYears: number): PewacakanResult["palSriSedana"] {
  if (!Number.isSafeInteger(ageYears) || ageYears < 0) {
    throw new RangeError("Age must be a non-negative whole number of years");
  }

  const lastBracketIndex = PAL_SRI_SEDANA_BRACKET_COUNT - 1;
  const currentBracketIndex = Math.min(Math.floor(ageYears / 6), lastBracketIndex);
  const row = PAL_SRI_SEDANA_MATRIX[uripTotal];
  const brackets = Array.from({ length: PAL_SRI_SEDANA_BRACKET_COUNT }, (_, index): PalSriSedanaBracket => {
    const score = row[index] ?? null;
    const minAge = index * 6;
    const maxAge = minAge + 6;
    return {
      index, minAge, maxAge, score,
      label: `${minAge}–${maxAge}${index === lastBracketIndex ? "+" : ""}`,
      level: score === null ? "belum_terisi" : scoreLevels[Math.floor(score / 2)],
      isCurrentAge: index === currentBracketIndex,
    };
  });

  return {
    uripTotal,
    currentBracketIndex,
    hasVerifiedData: Object.values(PAL_SRI_SEDANA_MATRIX).every((scores) =>
      scores.length === PAL_SRI_SEDANA_BRACKET_COUNT &&
      Array.from(scores).every((score) => score !== null && score !== undefined)),
    brackets,
  };
}

function copyAttribute(entry: WarigaAttributeEntry): WarigaAttributeEntry {
  return { ...entry, description: { ...entry.description } };
}

export function calculatePewacakan(birthDate: Date, referenceDate: Date): PewacakanResult {
  const { pawukon, saptawara, pancawara, urip, lintang } = getBirthClassification(birthDate);
  const ageYears = completedYears(pawukon.dateISO, dayNumberToISO(witaDayNumber(referenceDate)));
  const gedong = WUKU_GEDONG_BY_NAME[pawukon.wuku.name];
  if (!gedong) throw new RangeError(`Missing Gedong reference for Wuku ${pawukon.wuku.name}`);
  const pancasudaIndex = (PANCASUDA_SAPTAWARA_WEIGHTS[saptawara.index] + pancawara.urip) % 7;
  const rakamIndex = (RAKAM_SAPTAWARA_WEIGHTS[saptawara.index] + RAKAM_PANCAWARA_WEIGHTS[pancawara.index]) % 6;
  const ekajalaresiKey = EKAJALARESI_210_TABLE[pawukon.pawukonDay];
  return {
    birthDateISO: pawukon.dateISO,
    ageYears,
    saptawara: lintang.saptawara,
    pancawara: lintang.pancawara,
    pawukonDay: pawukon.pawukonDay,
    uripSaptawara: saptawara.urip,
    uripPancawara: pancawara.urip,
    uripTotal: urip,
    wuku: { ...pawukon.wuku, gedong: { ...gedong } },
    lintang: { ...lintang, summary: { ...lintang.summary } },
    pararasan: copyAttribute(PARARASAN[urip % 10]),
    pancasuda: copyAttribute(PANCASUDA[pancasudaIndex]),
    rakam: copyAttribute(RAKAM[rakamIndex]),
    ekajalaresi: ekajalaresiKey ? copyAttribute(EKAJALARESI_CATALOG[ekajalaresiKey]) : null,
    pewatekan: { alit: pawukon.watekAlit, madya: pawukon.watekMadya },
    palSriSedana: calculatePalSriSedana(urip, ageYears),
  };
}

function petemonPerson(date: Date): PetemonResult["personA"] {
  const { pawukon, urip, lintang } = getBirthClassification(date);
  return { dateISO: pawukon.dateISO, uripTotal: urip, lintangName: lintang.name };
}

export function calculatePetemon(dateA: Date, dateB: Date): PetemonResult {
  const personA = petemonPerson(dateA);
  const personB = petemonPerson(dateB);
  const combinedUrip = personA.uripTotal + personB.uripTotal;
  const index = combinedUrip % 4;
  const { name, tone, description } = PETEMON_CYCLE[index];
  return { personA, personB, combinedUrip, cycleMod4: { index, name, tone, description: { ...description } } };
}
