import {
  INGKEL, JEJEPAN, KERTA_AJI, LINTANG, PANCA_KUPIH, PANCASUDA, PARARASAN,
  RAKAM, SAPTA_KUPIH, WATEK_ALIT, WATEK_MADYA, WEWARAN, WUKU,
} from "./constants";
import type { PawukonInfo } from "./types";

const DAY_MS = 86_400_000;
const WITA_OFFSET_MS = 8 * 3_600_000;
export const PAWUKON_LENGTH = 210;
const GALUNGAN_EPOCH = Date.UTC(2024, 1, 28) / DAY_MS;
const MIN_ISO_DAY = Date.parse("0001-01-01T00:00:00Z") / DAY_MS;
const MAX_ISO_DAY = Date.UTC(9999, 11, 31) / DAY_MS;

export const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;

export function witaDayNumber(date: Date): number {
  const day = Math.floor((date.getTime() + WITA_OFFSET_MS) / DAY_MS);
  if (!Number.isInteger(day) || day < MIN_ISO_DAY || day > MAX_ISO_DAY) {
    throw new RangeError("Date must have a valid WITA year from 0001 to 9999");
  }
  return day;
}

export function dayNumberToISO(day: number): string {
  if (!Number.isInteger(day) || day < MIN_ISO_DAY || day > MAX_ISO_DAY) {
    throw new RangeError("Civil day must have a year from 0001 to 9999");
  }
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

export function getPawukon(date: Date): PawukonInfo {
  const civilDay = witaDayNumber(date);
  const pawukonDay = mod(civilDay - GALUNGAN_EPOCH + 73, PAWUKON_LENGTH);
  const wukuIndex = Math.floor(pawukonDay / 7);
  const wuku = WUKU[wukuIndex];
  const sapta = pawukonDay % 7;
  // Sinta opens on Paing. The public Pancawara table is indexed from Umanis.
  const panca = (pawukonDay + 1) % 5;
  const totalUrip = WEWARAN.saptawara[sapta].urip + WEWARAN.pancawara[panca].urip;
  // Day 70 already lands on Jaya and Kala. Hold that position through day 72.
  const caturAstaDay = pawukonDay - Math.min(2, Math.max(0, pawukonDay - 70));
  const sangaDay = Math.max(0, pawukonDay - 3);

  return {
    dateISO: dayNumberToISO(civilDay),
    pawukonDay,
    wuku: { ...wuku, watak: { ...wuku.watak } },
    totalUrip,
    wewaran: {
      ekawara: { ...WEWARAN.ekawara[totalUrip % 2] },
      dwiwara: { ...WEWARAN.dwiwara[totalUrip % 2] },
      triwara: { ...WEWARAN.triwara[pawukonDay % 3] },
      caturwara: { ...WEWARAN.caturwara[caturAstaDay % 4] },
      pancawara: { ...WEWARAN.pancawara[panca] },
      sadwara: { ...WEWARAN.sadwara[pawukonDay % 6] },
      saptawara: { ...WEWARAN.saptawara[sapta] },
      astawara: { ...WEWARAN.astawara[caturAstaDay % 8] },
      sangawara: { ...WEWARAN.sangawara[sangaDay % 9] },
      // Pandita is remainder zero in the zero-based table (entry one in the plan).
      dasawara: { ...WEWARAN.dasawara[totalUrip % 10] },
    },
    ingkel: INGKEL[wukuIndex % 6],
    jejepan: JEJEPAN[pawukonDay % 6],
    watekAlit: WATEK_ALIT[totalUrip % 4],
    watekMadya: WATEK_MADYA[totalUrip % 5],
    lintang: LINTANG[pawukonDay % 35],
    pancasuda: PANCASUDA[(KERTA_AJI[sapta] + WEWARAN.pancawara[panca].urip) % 7],
    pararasan: PARARASAN[totalUrip % 10],
    rakam: RAKAM[(SAPTA_KUPIH[sapta] + PANCA_KUPIH[panca]) % 6],
  };
}
