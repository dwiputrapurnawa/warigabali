import { dayNumberToISO, getPawukon, witaDayNumber } from "./pawukon";
import { LINTANG_DATASET } from "./lintang-profiles.dataset";
import { getWatekAlitByUrip, getWatekMadyaByUrip } from "./pewacakan-elements.dataset";
import { getWukuProfileByIndex } from "./wuku-profiles.dataset";
import {
  EKAJALARESI_210_TABLE, EKAJALARESI_CATALOG, LINTANG_BY_WEWARAN, PAL_SRI_SEDANA_BRACKETS,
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

  const scores = PAL_SRI_SEDANA_MATRIX[uripTotal];
  const ageBracketIndex = ageYears <= 6 ? 0 : Math.floor((ageYears - 1) / 6);
  const currentBracketIndex = ageBracketIndex % scores.length;
  const brackets = scores.map((score, index): PalSriSedanaBracket => ({
    ...PAL_SRI_SEDANA_BRACKETS[index],
    score,
    level: scoreLevels[Math.floor(score / 2)],
    isCurrentAge: index === currentBracketIndex,
  }));

  return {
    uripTotal,
    currentBracketIndex,
    isWrappedCycle: ageYears > uripTotal * 6,
    hasVerifiedData: scores.length === uripTotal,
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
  const profile = LINTANG_DATASET[lintang.key];
  return {
    birthDateISO: pawukon.dateISO,
    ageYears,
    saptawara: lintang.saptawara,
    pancawara: lintang.pancawara,
    pawukonDay: pawukon.pawukonDay,
    uripSaptawara: saptawara.urip,
    uripPancawara: pancawara.urip,
    uripTotal: urip,
    wuku: { ...pawukon.wuku, gedong: { ...gedong }, profile: { ...getWukuProfileByIndex(pawukon.wuku.index) } },
    lintang: {
      ...lintang,
      summary: { ...lintang.summary },
      profile: {
        ...profile,
        strengths: [...profile.strengths],
        challenges: [...profile.challenges],
        careerTendencies: [...profile.careerTendencies],
      },
    },
    pararasan: copyAttribute(PARARASAN[urip % 10]),
    pancasuda: copyAttribute(PANCASUDA[pancasudaIndex]),
    rakam: copyAttribute(RAKAM[rakamIndex]),
    ekajalaresi: ekajalaresiKey ? copyAttribute(EKAJALARESI_CATALOG[ekajalaresiKey]) : null,
    pewatekan: { alit: getWatekAlitByUrip(urip).name, madya: getWatekMadyaByUrip(urip).name },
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
