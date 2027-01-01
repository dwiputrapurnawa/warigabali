import { getPawukon, mod, PAWUKON_LENGTH, witaDayNumber, dayNumberToISO } from "./pawukon";
import { getSaka, firstSupportedDate } from "./saka";
import { SAPTAWARA_KEYS, PANCAWARA_KEYS } from "./pewacakan.datasets";
import { WUKU_ORDER } from "./wuku-profiles.dataset";
import { getSasihBirthProfile, type SasihKey } from "./pewacakan-elements.dataset";
import type { SaptawaraKey, PancawaraKey, WukuKey } from "./pewacakan.types";
const cycle = Array.from({ length: PAWUKON_LENGTH }, (_, i) => getPawukon(new Date(Date.UTC(2024, 0, i + 1, 12)))).sort((a, b) => a.pawukonDay - b.pawukonDay);
export function getValidWukusForPair(s: SaptawaraKey, p: PancawaraKey) {
    return cycle.filter(({ wewaran: w }) => SAPTAWARA_KEYS[w.saptawara.index] === s && PANCAWARA_KEYS[w.pancawara.index] === p)
        .map(d => ({ wuku: WUKU_ORDER[d.wuku.index], pawukonDayIndex: d.pawukonDay }));
}
export function resolvePawukonDayIndex(s: SaptawaraKey, p: PancawaraKey, w: WukuKey) {
    return getValidWukusForPair(s, p).find(x => x.wuku === w)?.pawukonDayIndex ?? null;
}
export function cycleDay(index: number) {
    if (!Number.isInteger(index) || !cycle[index])
        throw new RangeError("Invalid Pawukon index");
    return structuredClone(cycle[index]);
}
export function findNextOtonanFromPawukonIndex(index: number, referenceDate = new Date()) {
    cycleDay(index);
    return dayNumberToISO(witaDayNumber(referenceDate) + mod(index - getPawukon(referenceDate).pawukonDay, PAWUKON_LENGTH));
}
export function findGregorianCandidatesByPaweton({ pawukonDayIndex, startYear, endYear, lunarFilter = "any", sasihFilter = "any" }: {
    pawukonDayIndex: number;
    startYear: number;
    endYear: number;
    lunarFilter?: "any" | "purnama" | "tilem";
    sasihFilter?: SasihKey | "any";
}) {
    if (!Number.isInteger(startYear) || !Number.isInteger(endYear) || startYear < 1000 || endYear > 9999 || endYear < startYear || endYear - startYear >= 25)
        throw new RangeError("Invalid year range");
    const first = findNextOtonanFromPawukonIndex(pawukonDayIndex, new Date(Date.UTC(startYear, 0, 1, 12)));
    const matches = [];
    for (let ms = Date.parse(first + "T12:00:00Z"); ms < Date.UTC(endYear + 1, 0, 1, 12); ms += PAWUKON_LENGTH * 86400000) {
        const date = new Date(ms);
        const dateISO = getPawukon(date).dateISO;
        const saka = dateISO >= firstSupportedDate ? getSaka(date) : null;
        const sasih = saka ? getSasihBirthProfile(saka.sasihIndex, saka.isNampih) : null;
        if (sasihFilter !== "any" && sasih?.key !== sasihFilter)
            continue;
        if (lunarFilter === "purnama" && !saka?.isPurnama || lunarFilter === "tilem" && !saka?.isTilem)
            continue;
        matches.push({ dateISO, saka, sasih, isPurnama: saka?.isPurnama ?? null, isTilem: saka?.isTilem ?? null });
    }
    return matches;
}
