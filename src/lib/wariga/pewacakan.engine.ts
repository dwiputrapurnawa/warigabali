import {cycleDay,getValidWukusForPair,findNextOtonanFromPawukonIndex} from "./paweton-lookup"
import type {SaptawaraKey,PancawaraKey,WukuKey} from "./pewacakan.types"
import { resolveBirthDauh } from "./padewasan-dauh"
import { WRHASPATI_KALPA_PANCAWARA, WRHASPATI_KALPA_SAPTAWARA } from "./wrhaspati-kalpa.dataset"
import { DEFAULT_BAYUH_CONTEXT_OPTIONS, evaluateBayuhOton, findRecommendedBayuhDates, type BayuhContextOptions, type BayuhCalendarDayProbe, type BayuhBirthFlags } from "./bayuh-oton";
import { getNextOtonanDates } from "./otonan";
import { getRainan } from "./rainan";
import { dayNumberToISO, getPawukon, witaDayNumber } from "./pawukon";
import { LINTANG_DATASET } from "./lintang-profiles.dataset";
import {
  getIngkelByWukuIndex, getPengiderIder, getPratitiForDate, getSasihBirthProfile,
  getWatekAlitByUrip, getWatekMadyaByUrip,
} from "./pewacakan-elements.dataset";
import { evaluatePetemon, type PetemonPersonInput } from "./petemon.dataset";
import { firstSupportedDate, getSaka } from "./saka";
import { getWukuProfileByIndex } from "./wuku-profiles.dataset";
import {
  EKAJALARESI_210_TABLE, EKAJALARESI_CATALOG, LINTANG_BY_WEWARAN, PAL_SRI_SEDANA_BRACKETS,
  PAL_SRI_SEDANA_MATRIX, PANCASUDA, PANCASUDA_SAPTAWARA_WEIGHTS, PANCAWARA_KEYS, PARARASAN,
  PETEMON_CYCLE, RAKAM, RAKAM_PANCAWARA_WEIGHTS, RAKAM_SAPTAWARA_WEIGHTS, SAPTAWARA_KEYS,
  WUKU_GEDONG_BY_NAME,
} from "./pewacakan.datasets";
import type {
  KandaPatReference, PalSriSedanaBracket, PetemonResult, GregorianReading, UripTotal, WarigaAttributeEntry,
} from "./pewacakan.types";

export { evaluatePetemon };

const KANDA_PAT_REFERENCE: KandaPatReference = {
  name: "Kanda Pat (Kanda Empat)",
  overview: {
    id: "Dalam salah satu penuturan Hindu Bali, empat saudara menyertai kelahiran dan dilambangkan oleh unsur-unsur yang hadir saat bayi lahir.",
    en: "In one Balinese Hindu account, four siblings accompany a birth and are symbolized by elements present when the baby is born.",
  },
  birthSymbols: [
    { id: "Darah", en: "Blood" },
    { id: "Air ketuban", en: "Amniotic fluid" },
    { id: "Verniks", en: "Vernix" },
    { id: "Ari-ari", en: "Placenta" },
  ],
  source: {
    title: "Journal of Indian and Buddhist Studies, vol. 64, no. 3, note 8",
    url: "https://www.jstage.jst.go.jp/article/ibk/64/3/64_KJ00010258004/_pdf#page=7",
  },
};

function isUripTotal(value: number): value is UripTotal {
  return Number.isInteger(value) && value >= 7 && value <= 18;
}

function getBirthClassification(date: Date | ReturnType<typeof getPawukon>) {
  const pawukon = date instanceof Date ? getPawukon(date) : date;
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

export function calculatePalSriSedana(uripTotal: UripTotal, ageYears: number): GregorianReading["palSriSedana"] {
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

function probeBayuhDay(date: Date): BayuhCalendarDayProbe {
  const pawukon = getPawukon(date);
  const saka = pawukon.dateISO >= firstSupportedDate ? getSaka(date) : null;
  const rainan = getRainan(pawukon, saka);
  return {
    isPurnama: saka?.isPurnama ?? false,
    isTilem: saka?.isTilem ?? false,
    isKajengKliwon: rainan.some(({ id }) => id === "kajeng-kliwon"),
    isBanyuPinaruh: rainan.some(({ id }) => id === "banyu-pinaruh"),
  };
}

export function calculatePewacakan(
  birthDate: Date,
  referenceDate: Date,
  bayuhContext: Partial<BayuhContextOptions> = DEFAULT_BAYUH_CONTEXT_OPTIONS,
  birthTimeHHmm?: string | null,
): GregorianReading {
  const birthDateISO = dayNumberToISO(witaDayNumber(birthDate))
  const dauh = resolveBirthDauh(birthDateISO, birthTimeHHmm)
  birthDate = new Date(dauh.effectiveWarigaDateISO + "T12:00:00Z")
  const ageYears = completedYears(birthDateISO, dayNumberToISO(witaDayNumber(referenceDate)));
  return {...buildReading(getPawukon(birthDate),referenceDate,ageYears,bayuhContext,birthDate),inputMode:"gregorian",ageYears,birthDateISO, ...(birthTimeHHmm && { birthTimeHHmm }), dauh};
}

export interface PawetonInput {
 saptawara:SaptawaraKey
 pancawara:PancawaraKey
 wuku?:WukuKey|null
 approxAge?:number|null
 lunarMemory?:"unknown"|"purnama"|"tilem"
 bayuhContext?:Partial<BayuhContextOptions>
}
export function calculatePewacakanFromPaweton(input:PawetonInput,referenceDate=new Date()){
 const entries=getValidWukusForPair(input.saptawara,input.pancawara)
 const match=input.wuku?entries.find(x=>x.wuku===input.wuku):entries[0]
 if(!match)throw new RangeError("Invalid Paweton")
 const full=Boolean(input.wuku)
 const memory=input.lunarMemory??"unknown"
 const result=buildReading(cycleDay(match.pawukonDayIndex),referenceDate,input.approxAge??null,input.bayuhContext, null,full,memory)
 return {...result,isPurnama:result.specialBirthDays.isPurnama,isTilem:result.specialBirthDays.isTilem,pawukonDayIndex:full?result.pawukonDay:null,inputMode:full?"paweton_full" as const:"paweton_day_pair" as const,birthDateISO:null,birthTimeHHmm:undefined,dauh:null,lunarMemory:memory,
 wuku:full?result.wuku:null,ingkel:full?result.ingkel:null,wewaran:full?result.wewaran:null,pawukonDay:full?result.pawukonDay:null}
}

function buildReading(day:ReturnType<typeof getPawukon>,referenceDate:Date,ageYears:number|null,bayuhContext:Partial<BayuhContextOptions>={},birthDate:Date|null=null,full=true,memory:PawetonInput["lunarMemory"]="unknown"){
 const {pawukon,saptawara,pancawara,urip,lintang}=getBirthClassification(day)
 const gedong = WUKU_GEDONG_BY_NAME[pawukon.wuku.name];
  if (!gedong) throw new RangeError(`Missing Gedong reference for Wuku ${pawukon.wuku.name}`);
  const pancasudaIndex = (PANCASUDA_SAPTAWARA_WEIGHTS[saptawara.index] + pancawara.urip) % 7;
  const rakamIndex = (RAKAM_SAPTAWARA_WEIGHTS[saptawara.index] + RAKAM_PANCAWARA_WEIGHTS[pancawara.index]) % 6;
  const ekajalaresiKey = EKAJALARESI_210_TABLE[pawukon.pawukonDay];
  const profile = LINTANG_DATASET[lintang.key];
  const wukuProfile = getWukuProfileByIndex(pawukon.wuku.index);
  const saka = birthDate && pawukon.dateISO >= firstSupportedDate ? getSaka(birthDate) : null;
  const watekAlit = getWatekAlitByUrip(urip);
  const watekMadya = getWatekMadyaByUrip(urip);
  const rainanIds = new Set(full ? getRainan(pawukon, saka).map(({ id }) => id) : []);
  const flags: Required<BayuhBirthFlags> = {
    isWukuWayang: full && wukuProfile.key === "WAYANG",
    isTumpekWayang: rainanIds.has("tumpek-wayang"),
    isKajengKliwon: rainanIds.has("kajeng-kliwon"),
    isTumpek: lintang.saptawara === "SANISCARA" && lintang.pancawara === "KLIWON",
    isPurnama: saka?.isPurnama ?? memory === "purnama",
    isTilem: saka?.isTilem ?? memory === "tilem",
    isBudaCemeng: lintang.saptawara === "BUDA" && lintang.pancawara === "WAGE",
    isAnggaraKasih: lintang.saptawara === "ANGGARA" && lintang.pancawara === "KLIWON",
    isGalungan: rainanIds.has("galungan"),
    isKuningan: rainanIds.has("kuningan"),
    isSaraswati: rainanIds.has("saraswati"),
    isPagerwesi: rainanIds.has("pagerwesi"),
  };
  const pancasuda = copyAttribute(PANCASUDA[pancasudaIndex]);
  const rakam = copyAttribute(RAKAM[rakamIndex]);
  const ekajalaresi = full && ekajalaresiKey ? copyAttribute(EKAJALARESI_CATALOG[ekajalaresiKey]) : null;
  const nextOtonan = birthDate ? getNextOtonanDates(birthDate, referenceDate, 1)[0] : full ? findNextOtonanFromPawukonIndex(day.pawukonDay,referenceDate) : null;
  const bayuhOton = evaluateBayuhOton({
    wuku: full ? wukuProfile : null, saptawara: lintang.saptawara, pancawara: lintang.pancawara,
    flags, pancasuda, rakam, ekajalaresi, contextOptions: bayuhContext,
    recommendedDates: nextOtonan ? findRecommendedBayuhDates({
      referenceDate, nextOtonanDate: new Date(nextOtonan + "T00:00:00+08:00"), probeDay: probeBayuhDay,
    }) : [],
  });
  const pal = calculatePalSriSedana(urip,ageYears ?? 0)
  return {
    nextOtonan, pawukonDayIndex:day.pawukonDay,wewaranFull:full?day.wewaran:null, kalaGra:bayuhOton.penebusan.kalaGra,sakaYear:saka?.year??null,sasih:saka?.sasihName??null,lunarPhase:saka?.phase??null,
    wrhaspatiKalpa: {
      pancawara: WRHASPATI_KALPA_PANCAWARA[lintang.pancawara],
      saptawara: WRHASPATI_KALPA_SAPTAWARA[lintang.saptawara],
    },
    ageYears,
    bayuhOton,
    saptawara: lintang.saptawara,
    pancawara: lintang.pancawara,
    pawukonDay: pawukon.pawukonDay,
    wewaran: pawukon.wewaran,
    saka,
    uripSaptawara: saptawara.urip,
    uripPancawara: pancawara.urip,
    uripTotal: urip,
    wuku: { ...pawukon.wuku, gedong: { ...gedong }, profile: { ...wukuProfile } },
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
    baseElements: {
      saptawara: { ...saptawara },
      pengiderIder: { ...getPengiderIder(lintang.pancawara) },
      sasih: saka ? getSasihBirthProfile(saka.sasihIndex, saka.isNampih) : null,
      lunarPhase: saka?.phase ?? null,
    },
    pararasan: copyAttribute(PARARASAN[urip % 10]),
    pancasuda,
    rakam,
    ekajalaresi,
    pewatekan: { alit: watekAlit.name, madya: watekMadya.name },
    watekAlit: { ...watekAlit },
    watekMadya: { ...watekMadya },
    ingkel: { ...getIngkelByWukuIndex(pawukon.wuku.index) },
    pratiti: saka && birthDate ? { ...getPratitiForDate(birthDate) } : null,
    palSriSedana: ageYears===null?{...pal,currentBracketIndex:-1,brackets:pal.brackets.map(b=>({...b,isCurrentAge:false}))}:pal,
    specialBirthDays: {
      isWukuWayang: flags.isWukuWayang,
      sapuhLegerNote: flags.isWukuWayang ? wukuProfile.catatanTradisi : null,
      isKajengKliwon: flags.isKajengKliwon,
      isTumpek: flags.isTumpek,
      isPurnama: saka?.isPurnama ?? (memory==="unknown"?null:flags.isPurnama),
      isTilem: saka?.isTilem ?? (memory==="unknown"?null:flags.isTilem),
      isBudaCemeng: flags.isBudaCemeng,
      isAnggaraKasih: flags.isAnggaraKasih,
    },
    kandaPat: structuredClone(KANDA_PAT_REFERENCE),
  };
}

function petemonPerson(date: Date | PawetonInput): PetemonPersonInput & { dateISO: string|null; lintangName: string } {
  const { pawukon, urip, lintang, saptawara, pancawara } = getBirthClassification(date instanceof Date ? date : cycleDay(getValidWukusForPair(date.saptawara,date.pancawara).find(x=>!date.wuku||x.wuku===date.wuku)?.pawukonDayIndex ?? -1));
  return {
    ...(date instanceof Date?{}:{rememberedSadwara:date.wuku?pawukon.wewaran.sadwara:null}),
    birthDateISO: date instanceof Date?pawukon.dateISO:null,
    dateISO: date instanceof Date?pawukon.dateISO:null,
    saptawara: lintang.saptawara,
    pancawara: lintang.pancawara,
    uripSaptawara: saptawara.urip,
    uripPancawara: pancawara.urip,
    uripTotal: urip,
    lintangName: lintang.name,
  };
}

export function calculatePetemon(dateA:Date,dateB:Date):PetemonResult & {triPremana:NonNullable<PetemonResult["triPremana"]>}
export function calculatePetemon(dateA:Date|PawetonInput,dateB:Date|PawetonInput):PetemonResult
export function calculatePetemon(dateA: Date | PawetonInput, dateB: Date | PawetonInput): PetemonResult {
  const personA = petemonPerson(dateA);
  const personB = petemonPerson(dateB);
  const result = structuredClone(evaluatePetemon(personA, personB));
  const { remainder: index, entry: { name } } = result.bagi4;
  const { tone, description } = PETEMON_CYCLE[index];
  return {
    ...result,
    personA: { ...result.personA, dateISO: personA.dateISO, lintangName: personA.lintangName },
    personB: { ...result.personB, dateISO: personB.dateISO, lintangName: personB.lintangName },
    cycleMod4: { index, name, tone, description: { ...description } },
  };
}
