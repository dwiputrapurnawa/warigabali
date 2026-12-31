import { getDewasa } from "./dewasa";
import { getPawukon } from "./pawukon";
import { getRainan } from "./rainan";
import { getSaka } from "./saka";
import type { WarigaDay } from "./types";

export function getWarigaForDate(date: Date): WarigaDay {
  const pawukon = getPawukon(date);
  const saka = getSaka(date);
  return { ...pawukon, saka, rainan: getRainan(pawukon, saka), dewasa: getDewasa(pawukon, saka) };
}

export { getPawukon, getSaka, getDewasa, getRainan };
export { getNextOtonanDates, getOtonanProfile } from "./otonan";
export type * from "./types";
