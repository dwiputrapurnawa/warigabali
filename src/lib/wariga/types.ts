export type WewaranItem = { index: number; name: string; urip: number };
export type WukuInfo = {
  index: number;
  name: string;
  urip: number;
  dewa: string;
  kayu: string;
  burung: string;
  watak: { id: string; en: string };
};
export type LunarPhaseType = "PENANGGAL" | "PANGELONG";
export type SakaInfo = {
  year: number;
  sasihIndex: number;
  sasihName: string;
  isNampih: boolean;
  phase: LunarPhaseType;
  day: number;
  isPurnama: boolean;
  isTilem: boolean;
  isNgunaratri: boolean;
};
export type DewasaCategory =
  | "DEWA_YADNYA" | "PITRA_YADNYA" | "MANUSA_YADNYA" | "RSI_YADNYA"
  | "BHUTA_YADNYA" | "AGRICULTURE" | "CONSTRUCTION" | "BUSINESS";
export type DewasaItem = {
  id: string;
  name: string;
  type: "AYU" | "ALA";
  categories: DewasaCategory[];
  description: { id: string; en: string };
};
export type RainanItem = {
  id: string;
  name: string;
  importance: "MAJOR" | "REGULAR";
  description: { id: string; en: string };
};
export type WarigaDay = {
  dateISO: string;
  pawukonDay: number;
  wuku: WukuInfo;
  wewaran: {
    ekawara: WewaranItem;
    dwiwara: WewaranItem;
    triwara: WewaranItem;
    caturwara: WewaranItem;
    pancawara: WewaranItem;
    sadwara: WewaranItem;
    saptawara: WewaranItem;
    astawara: WewaranItem;
    sangawara: WewaranItem;
    dasawara: WewaranItem;
  };
  totalUrip: number;
  ingkel: string;
  jejepan: string;
  watekAlit: string;
  watekMadya: string;
  lintang: string;
  pancasuda: string;
  pararasan: string;
  rakam: string;
  saka: SakaInfo;
  rainan: RainanItem[];
  dewasa: DewasaItem[];
};

export type PawukonInfo = Omit<WarigaDay, "saka" | "rainan" | "dewasa">;
