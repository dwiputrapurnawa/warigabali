import { SASIH } from "./constants";
import { mod, witaDayNumber } from "./pawukon";
import type { SakaInfo } from "./types";

export const firstSupportedDate = "2000-01-06";
const PAING_START = witaDayNumber(new Date(`${firstSupportedDate}T00:00:00+08:00`));
const KAPITU_PIVOT = witaDayNumber(new Date("2000-01-18T00:00:00+08:00"));
const NGUNARATRI_INTERVAL = 63;

// Modern Eka Sungsang Paing chronology. The 2000–2002 Kesinambungan transition,
// Kapitu pivot, and Saka 1925 exception come from the BalineseDate reference.
// https://github.com/peradnya/balinese-date-js-lib/tree/master/src
function repeatsSasih(year: number, month: number): boolean {
  const residue = year % 19;
  if (year < 1924 || (year === 1924 && month < 8)) {
    return (month === 11 && [2, 10].includes(residue))
      || (month === 3 && residue === 4)
      || (month === 1 && residue === 7)
      || (month === 10 && residue === 13)
      || (month === 2 && residue === 15)
      || (month === 12 && residue === 18);
  }

  return (month === 11 && [0, 6, 11].includes(residue) && year !== 1925)
    || (month === 12 && [3, 8, 14, 16].includes(residue));
}

export function getSaka(date: Date): SakaInfo {
  const civilDay = witaDayNumber(date);
  if (civilDay < PAING_START) {
    throw new RangeError("Saka in the Eka Sungsang Paing era is supported from 2000-01-06 WITA");
  }

  const delta = civilDay - KAPITU_PIVOT;
  const tithiCount = 12 + delta + Math.ceil(delta / NGUNARATRI_INTERVAL);
  const lunation = Math.floor((tithiCount - 1) / 30);
  let year = 1921;
  let month = lunation < 0 ? 6 : 7;
  let isNampih = false;

  for (let index = 0; index < lunation; index += 1) {
    if (!isNampih && repeatsSasih(year, month)) {
      isNampih = true;
    } else {
      isNampih = false;
      month = month % 12 + 1;
      if (month === 10) year += 1;
    }
  }

  const tithi = mod(tithiCount - 1, 30) + 1;
  const isNgunaratri = mod(delta, NGUNARATRI_INTERVAL) === 0;
  // If 14 and 15 fall on one civil date, keep the observance visible.
  const observedTithi = isNgunaratri && (tithi === 14 || tithi === 29) ? tithi + 1 : tithi;
  return {
    year,
    sasihIndex: month,
    sasihName: isNampih ? `Nampih ${SASIH[month - 1]}` : SASIH[month - 1],
    isNampih,
    phase: observedTithi <= 15 ? "PENANGGAL" : "PANGELONG",
    day: mod(observedTithi - 1, 15) + 1,
    isPurnama: observedTithi === 15,
    isTilem: observedTithi === 30,
    isNgunaratri,
  };
}
