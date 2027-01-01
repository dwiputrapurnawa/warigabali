import { it, expect } from "vitest";
import { getValidWukusForPair, resolvePawukonDayIndex, findNextOtonanFromPawukonIndex, findGregorianCandidatesByPaweton } from "../lib/wariga/paweton-lookup";
import { getPawukon, witaDayNumber } from "../lib/wariga/pawukon";
import { SAPTAWARA_KEYS, PANCAWARA_KEYS } from "../lib/wariga/pewacakan.datasets";
import { WUKU_ORDER } from "../lib/wariga/wuku-profiles.dataset";
import { calculatePewacakanFromPaweton } from "../lib/wariga/pewacakan.engine";
import { getSaka } from "../lib/wariga/saka";
it("partitions the verified cycle into 35 groups of six", () => {
    const seen = new Set<number>();
    const ref = new Date("2025-01-01T12:00Z");
    for (const s of SAPTAWARA_KEYS)
        for (const p of PANCAWARA_KEYS) {
            const entries = getValidWukusForPair(s, p);
            expect(new Set(entries.map(x => x.wuku)).size).toBe(6);
            for (const w of WUKU_ORDER)
                expect(resolvePawukonDayIndex(s, p, w)).toBe(entries.find(x => x.wuku === w)?.pawukonDayIndex ?? null);
            for (const { pawukonDayIndex: i } of entries) {
                seen.add(i);
                const next = new Date(findNextOtonanFromPawukonIndex(i, ref) + "T12:00Z");
                expect(getPawukon(next).pawukonDay).toBe(i);
                expect(witaDayNumber(next) - witaDayNumber(ref)).toBeGreaterThanOrEqual(0);
                expect(witaDayNumber(next) - witaDayNumber(ref)).toBeLessThan(210);
            }
        }
    expect(seen.size).toBe(210);
    for (let i = 0; i < 210; i++) {
        const d = getPawukon(new Date(Date.UTC(2024, 0, i + 1, 12)));
        expect(resolvePawukonDayIndex(SAPTAWARA_KEYS[d.wewaran.saptawara.index], PANCAWARA_KEYS[d.wewaran.pancawara.index], WUKU_ORDER[d.wuku.index])).toBe(d.pawukonDay);
    }
});
it("checks remembered lunar days and partial readings", () => {
    const pair = { saptawara: SAPTAWARA_KEYS[0], pancawara: PANCAWARA_KEYS[0] };
    const partial = calculatePewacakanFromPaweton(pair);
    expect(partial.wuku).toBeNull();
    expect(partial.nextOtonan).toBeNull();
    const full = calculatePewacakanFromPaweton({ ...pair, wuku: getValidWukusForPair(pair.saptawara, pair.pancawara)[0].wuku, approxAge: 65, lunarMemory: "purnama" });
    expect(full.kalaGra).toBeTruthy();
    expect(full.palSriSedana.brackets.find(b => b.isCurrentAge)?.index).toBe(10 % full.uripTotal);
    for (const lunarFilter of ["purnama", "tilem"] as const) {
        const ref = Array.from({ length: 40 }, (_, i) => new Date(Date.UTC(2024, 0, i + 1, 12))).find(d => getSaka(d)[lunarFilter === "purnama" ? "isPurnama" : "isTilem"])!;
        const index = getPawukon(ref).pawukonDay;
        const matches = findGregorianCandidatesByPaweton({ pawukonDayIndex: index, startYear: 2001, endYear: 2025, lunarFilter });
        expect(matches.length).toBeGreaterThan(0);
        for (const m of matches) {
            const date = new Date(m.dateISO + "T12:00Z");
            expect(getPawukon(date).pawukonDay).toBe(index);
            expect(getSaka(date)[lunarFilter === "purnama" ? "isPurnama" : "isTilem"]).toBe(true);
        }
    }
});


it("keeps historical candidates and filters Sasih only where verified",()=>{
  const options={pawukonDayIndex:0,startYear:1955,endYear:1965}
  const historical=findGregorianCandidatesByPaweton(options)
  expect(historical.length).toBeGreaterThan(0)
  expect(historical.every(x=>x.saka===null&&x.isPurnama===null)).toBe(true)
  expect(()=>findGregorianCandidatesByPaweton({...options,endYear:1980})).toThrow(RangeError)
  const modern={...options,startYear:2020,endYear:2026}
  const all=findGregorianCandidatesByPaweton(modern)
  const key=all[0].sasih!.key
  expect(findGregorianCandidatesByPaweton({...modern,sasihFilter:key})).toEqual(all.filter(x=>x.sasih?.key===key))
})
