import type { WukuInfo } from "./types";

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

export interface PewacakanResult {
  birthDateISO: string;
  ageYears: number;
  saptawara: SaptawaraKey;
  pancawara: PancawaraKey;
  pawukonDay: number;
  uripSaptawara: number;
  uripPancawara: number;
  uripTotal: UripTotal;
  wuku: WukuBirthProfile;
  lintang: LintangEntry & { profile: LintangProfileEntry };
  pararasan: WarigaAttributeEntry;
  pancasuda: WarigaAttributeEntry;
  rakam: WarigaAttributeEntry;
  ekajalaresi: WarigaAttributeEntry | null;
  pewatekan: { alit: string; madya: string };
  palSriSedana: {
    uripTotal: UripTotal;
    currentBracketIndex: number;
    isWrappedCycle: boolean;
    hasVerifiedData: boolean;
    brackets: PalSriSedanaBracket[];
  };
}

export interface PetemonResult {
  personA: { dateISO: string; uripTotal: UripTotal; lintangName: string };
  personB: { dateISO: string; uripTotal: UripTotal; lintangName: string };
  combinedUrip: number;
  cycleMod4: { index: number; name: string; tone: SentimentTone; description: BilingualText };
}
