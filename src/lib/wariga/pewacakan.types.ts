import type { BayuhOtonResult } from "./bayuh-oton";
import type {
  IngkelEntry, PengiderIderEntry, PratitiEntry, SasihBirthEntry,
  WatekAlitKey, WatekEntry, WatekMadyaKey,
} from "./pewacakan-elements.dataset";
import type { PetemonPersonSummary, PetemonResult as MultiMethodPetemonResult } from "./petemon.dataset";
import type { SakaInfo, WarigaDay, WukuInfo } from "./types";

export type SaptawaraKey = "REDITE" | "SOMA" | "ANGGARA" | "BUDA" | "WRASPATI" | "SUKRA" | "SANISCARA";
export type PancawaraKey = "UMANIS" | "PAING" | "PON" | "WAGE" | "KLIWON";
export type UripTotal = 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18;
export type LintangKey = `${SaptawaraKey}_${PancawaraKey}`;
export type SentimentTone = "positif" | "netral" | "waspada";

export interface BilingualText {
  id: string;
  en: string;
}

export interface LintangEntry {
  key: LintangKey;
  name: string;
  saptawara: SaptawaraKey;
  pancawara: PancawaraKey;
  summary: BilingualText;
}

export interface LintangProfileEntry extends Omit<LintangEntry, "summary"> {
  summary: string;
  strengths: readonly string[];
  challenges: readonly string[];
  relationshipStyle: string;
  careerTendencies: readonly string[];
}

export interface WarigaAttributeEntry {
  id: string;
  name: string;
  tone: SentimentTone;
  description: BilingualText;
}

export interface WukuBirthProfile extends WukuInfo {
  gedong: BilingualText;
  profile: WukuProfileEntry;
}

export type WukuKey =
  | 'SINTA'
  | 'LANDEP'
  | 'UKIR'
  | 'KULANTIR'
  | 'TOLU'
  | 'GUMBREG'
  | 'WARIGA'
  | 'WARIGADEAN'
  | 'JULUNGWANGI'
  | 'SUNGSANG'
  | 'DUNGULAN'
  | 'KUNINGAN'
  | 'LANGKIR'
  | 'MEDANGSIA'
  | 'PUJUT'
  | 'PAHANG'
  | 'KRULUT'
  | 'MERAKIH'
  | 'TAMBIR'
  | 'MEDANGKUNGAN'
  | 'MATAL'
  | 'UYE'
  | 'MENAIL'
  | 'PRANGBAKAT'
  | 'BALA'
  | 'UGU'
  | 'WAYANG'
  | 'KELAWU'
  | 'DUKUT'
  | 'WATUGUNUNG';

export interface WukuProfileEntry extends Omit<WukuInfo, "watak"> {
  key: WukuKey;
  gedong: string;
  simbol: string;
  watak: string;
  pantangan: string;
  catatanTradisi: string;
  hasSpecialTradition?: boolean;
}

export type PalSriSedanaScore = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface PalSriSedanaBracket {
  index: number;
  minAge: number;
  maxAge: number;
  label: string;
  score: PalSriSedanaScore | null;
  level: "sangat_rendah" | "rendah" | "sedang" | "baik" | "sangat_baik" | "belum_terisi";
  isCurrentAge: boolean;
}

export interface SpecialBirthDays {
  isWukuWayang: boolean;
  sapuhLegerNote: string | null;
  isKajengKliwon: boolean;
  isTumpek: boolean;
  isPurnama: boolean | null;
  isTilem: boolean | null;
  isBudaCemeng: boolean;
  isAnggaraKasih: boolean;
}

export interface KandaPatReference {
  name: string;
  overview: BilingualText;
  birthSymbols: readonly BilingualText[];
  source: { title: string; url: string };
}

export interface GregorianReading {
  birthTimeHHmm?: string | null;
  dauh: ReturnType<typeof import("./padewasan-dauh").resolveBirthDauh>
  wrhaspatiKalpa: {
    pancawara: typeof import("./wrhaspati-kalpa.dataset").WRHASPATI_KALPA_PANCAWARA[PancawaraKey]
    saptawara: typeof import("./wrhaspati-kalpa.dataset").WRHASPATI_KALPA_SAPTAWARA[SaptawaraKey]
  }
  bayuhOton: BayuhOtonResult;
  nextOtonan:string|null;
  pawukonDayIndex:number;
  wewaranFull:GregorianReading["wewaran"]|null;
  kalaGra:GregorianReading["bayuhOton"]["penebusan"]["kalaGra"];
  sakaYear:number|null;
  sasih:string|null;
  lunarPhase:GregorianReading["baseElements"]["lunarPhase"];
  inputMode: "gregorian";
  birthDateISO: string;
  ageYears: number;
  saptawara: SaptawaraKey;
  pancawara: PancawaraKey;
  pawukonDay: number;
  wewaran: WarigaDay["wewaran"];
  saka: SakaInfo | null;
  uripSaptawara: number;
  uripPancawara: number;
  uripTotal: UripTotal;
  wuku: WukuBirthProfile;
  lintang: LintangEntry & { profile: LintangProfileEntry };
  baseElements: {
    saptawara: WarigaDay["wewaran"]["saptawara"];
    pengiderIder: PengiderIderEntry;
    sasih: (SasihBirthEntry & { isNampih: boolean }) | null;
    lunarPhase: SakaInfo["phase"] | null;
  };
  pararasan: WarigaAttributeEntry;
  pancasuda: WarigaAttributeEntry;
  rakam: WarigaAttributeEntry;
  ekajalaresi: WarigaAttributeEntry | null;
  pewatekan: { alit: string; madya: string };
  watekAlit: WatekEntry<WatekAlitKey>;
  watekMadya: WatekEntry<WatekMadyaKey>;
  ingkel: IngkelEntry;
  pratiti: PratitiEntry | null;
  palSriSedana: {
    uripTotal: UripTotal;
    currentBracketIndex: number;
    isWrappedCycle: boolean;
    hasVerifiedData: boolean;
    brackets: PalSriSedanaBracket[];
  };
  specialBirthDays: SpecialBirthDays;
  kandaPat: KandaPatReference;
}

export interface PetemonResult extends MultiMethodPetemonResult {
  personA: PetemonPersonSummary & { dateISO: string | null; lintangName: string };
  personB: PetemonResult["personA"];
  cycleMod4: { index: number; name: string; tone: SentimentTone; description: BilingualText };
}


export type PewacakanResult = GregorianReading | ReturnType<typeof import("./pewacakan.engine").calculatePewacakanFromPaweton>;
