import { MobileDisclosure } from "./MobileDisclosure";
import { useState, useSyncExternalStore } from "react";
import { SAPTAWARA_KEYS, PANCAWARA_KEYS } from "@/lib/wariga/pewacakan.datasets";
import { getValidWukusForPair, findGregorianCandidatesByPaweton } from "@/lib/wariga/paweton-lookup";
import type { PawetonInput } from "@/lib/wariga/pewacakan.engine";
import { firstSupportedDate } from "@/lib/wariga/saka";
import { formatDayFirst } from "./civil-date";
export const defaultPair: PawetonInput = { saptawara: "REDITE", pancawara: "UMANIS" };
const days = ["Redite (Minggu)", "Soma (Senin)", "Anggara (Selasa)", "Buda (Rabu)", "Wraspati (Kamis)", "Sukra (Jumat)", "Saniscara (Sabtu)"];
const name = (key: string) => key[0] + key.slice(1).toLowerCase();
export function PawetonFields({ value, onChange, onPick, today, lang }: {
    value: PawetonInput | null;
    onChange: (v: PawetonInput | null) => void;
    onPick?: (date: string) => void;
    today: string;
    lang: "id" | "en";
}) {
    const t = (id: string, en: string) => lang === "id" ? id : en;
    const pair = value ?? defaultPair;
    const choices = getValidWukusForPair(pair.saptawara, pair.pancawara);
    const selected = choices.find(x => x.wuku === pair.wuku);
    const [range, setRange] = useState<number[]>();
    const year = Number(today.slice(0, 4)) - (pair.approxAge ?? 65);
    const [startYear, endYear] = range ?? [year - 3, year + 3];
    const valid = Number.isInteger(startYear) && Number.isInteger(endYear) && startYear >= 1000 && endYear >= startYear && endYear - startYear < 25 && endYear <= 9999;
    const matches = onPick && selected && valid ? findGregorianCandidatesByPaweton({
        pawukonDayIndex: selected.pawukonDayIndex, startYear, endYear
    }).filter(candidate => {
        if (candidate.dateISO > today) return false;
        if (!candidate.saka || !pair.lunarMemory || pair.lunarMemory === "unknown") return true;
        return pair.lunarMemory === "purnama" ? candidate.isPurnama : candidate.isTilem;
    }) : [];
    return <div className="paweton-fields pewacakan-stack min-w-0">
 <div className="pewacakan-actions">
 <button className="ui-button" type="button" aria-pressed={!value} onClick={() => onChange(null)}>{t("Tanggal Masehi", "Gregorian date")}</button>
 <button className="ui-button" type="button" aria-pressed={!!value} onClick={() => onChange(pair)}>{t("Lupa Tanggal (Pakai Otonan)", "Forgot the date (use Otonan)")}</button>
 </div>
 {value && <>
 <div className="paweton-days">
 <label className="ui-field">Saptawara<select className="ui-input min-h-12" value={pair.saptawara} onChange={e => onChange({ ...pair, saptawara: e.target.value as PawetonInput["saptawara"], wuku: null })}>{SAPTAWARA_KEYS.map((k, i) => <option key={k} value={k}>{days[i]}</option>)}</select></label>
 <label className="ui-field">Pancawara<select className="ui-input min-h-12" value={pair.pancawara} onChange={e => onChange({ ...pair, pancawara: e.target.value as PawetonInput["pancawara"], wuku: null })}>{PANCAWARA_KEYS.map(k => <option key={k} value={k}>{name(k)}</option>)}</select></label>
 <label className="ui-field">Wuku<select className="ui-input min-h-12" value={pair.wuku ?? ""} onChange={e => onChange({ ...pair, wuku: choices.find(x => x.wuku === e.target.value)?.wuku ?? null })}>
 <option value="">{t("Lupa / Tidak tahu Wuku", "Wuku unknown")}</option>
 {choices.map(x => <option key={x.wuku} value={x.wuku}>{name(x.wuku)}</option>)}</select></label>
 </div>
 {!selected && <section className="pewacakan-stack"><h3>6 {t("Kemungkinan Wuku untuk", "possible Wuku for")} {name(pair.saptawara)} {name(pair.pancawara)}</h3>
 <div className="paweton-wukus">{choices.map(x => <button className="ui-button min-h-12" type="button" key={x.wuku} onClick={() => onChange({ ...pair, wuku: x.wuku })}>{name(x.wuku)}</button>)}</div></section>}
 {onPick && <>
 <MobileDisclosure title={t("Perkiraan Usia & Ingatan Hari Bulan", "Approximate age & moon phase")}>
 <div className="paweton-memory">
 <label className="ui-field">{t("Perkiraan Usia (tahun)", "Approximate age (years)")}
 <input className="ui-input min-h-12" type="number" min={0} max={150} placeholder="65" value={pair.approxAge ?? ""} onChange={e => onChange({ ...pair, approxAge: e.target.value && e.target.validity.valid ? e.target.valueAsNumber : null })}/>
 {t("Opsional, untuk menandai periode usia saat ini di grafik Pal Sri Sedana", "Optional, highlights your current age on the chart")}</label>
 <fieldset className="pewacakan-actions"><legend>{t("Ingatan Hari Bulan", "Remembered moon phase")}</legend>
 {(["unknown", "purnama", "tilem"] as const).map(k => <button type="button" className="ui-button" key={k} aria-pressed={(pair.lunarMemory ?? "unknown") === k} onClick={() => onChange({ ...pair, lunarMemory: k })}>{k === "unknown" ? t("Tidak tahu", "Unknown") : k === "purnama" ? "Purnama" : "Tilem"}</button>)}</fieldset></div></MobileDisclosure>
 {selected && <details><summary className="ui-button min-h-12 max-w-full whitespace-normal">{t("Bantu Lacak Perkiraan Tanggal Masehi", "Find possible birth dates")}</summary>
 <div className="pewacakan-controls">{[startYear, endYear].map((y, i) => <label key={i} className="ui-field">{i ? t("Tahun akhir", "End year") : t("Tahun awal", "Start year")}<input className="ui-input min-h-12" type="number" value={y || ""} onChange={e => setRange(i ? [startYear, +e.target.value] : [+e.target.value, endYear])}/></label>)}</div>
 {!valid ? t("Pilih rentang 1–25 tahun.", "Choose 1–25 years.") : !matches.length ? t("Belum ada tanggal yang cocok.", "No matching dates.") : matches.map(m => <p className="pewacakan-actions py-2" key={m.dateISO}>{formatDayFirst(m.dateISO)} · {m.saka?.sasihName ?? t("Data bulan belum tersedia", "Moon data unavailable")} {m.isPurnama ? "Purnama" : m.isTilem ? "Tilem" : ""}
 <button type="button" className="ui-button min-h-12" onClick={() => onPick(m.dateISO)}>{t("Pakai Tanggal Ini", "Use this date")}</button></p>)}
 {startYear < Number(firstSupportedDate.slice(0, 4)) && <p>Data Saka tersedia mulai 6 Januari 2000.</p>}
 </details>}
 <p className="paweton-note"><strong className="block">Sasih · Penanggal/Pangelong · Pratiti</strong> {t("Tidak dihitung karena tanggal Masehi belum diketahui", "Unavailable until a birth date is known")}</p>
 </>}
 </>}
 </div>;
}
type Profile = {
    name: string;
    pair: PawetonInput;
};
const profileKey = "wariga.paweton.v1";
function readSaved() {
    try {
        return localStorage.getItem(profileKey);
    }
    catch {
        return null;
    }
}
function subscribe(refresh: () => void) {
    window.addEventListener("storage", refresh);
    window.addEventListener(profileKey, refresh);
    return () => { window.removeEventListener("storage", refresh); window.removeEventListener(profileKey, refresh); };
}
function parseSaved(raw: string | null): Profile[] {
    try {
        const list: unknown = JSON.parse(raw ?? "[]");
        if (!Array.isArray(list))
            return [];
        return list.filter(({ name, pair }) => typeof name === "string" && SAPTAWARA_KEYS.includes(pair.saptawara) && PANCAWARA_KEYS.includes(pair.pancawara) && (!pair.wuku || getValidWukusForPair(pair.saptawara, pair.pancawara).some(x => x.wuku === pair.wuku)) && (pair.approxAge == null || Number.isSafeInteger(pair.approxAge) && pair.approxAge >= 0));
    }
    catch {
        return [];
    }
}
export function PawetonProfiles({ value, onChange, lang }: {
    value: PawetonInput | null;
    onChange: (v: PawetonInput) => void;
    lang: "id" | "en";
}) {
    const profiles = parseSaved(useSyncExternalStore(subscribe, readSaved, () => null));
    const [name, setName] = useState("");
    const [message, setMessage] = useState("");
    function save(list: Profile[]) {
        try {
            localStorage.setItem(profileKey, JSON.stringify(list));
            window.dispatchEvent(new Event(profileKey));
            setName("");
            setMessage(lang === "id" ? "Profil diperbarui" : "Profiles updated");
        }
        catch {
            setMessage(lang === "id" ? "Gagal menyimpan profil" : "Could not save profiles");
        }
    }
    return <div className="pewacakan-stack empty:hidden">
 {profiles.map(({ name, pair }) => <div key={name} className="pewacakan-actions"><button type="button" className="ui-button min-h-12 max-w-full whitespace-normal break-all" onClick={() => onChange(pair)}>{name} — {namePair(pair)}</button><button type="button" className="ui-button min-h-12" onClick={() => save(profiles.filter(p => p.name !== name))}>{lang === "id" ? "Hapus" : "Delete"} {name}</button></div>)}
 {value && <div className="pewacakan-actions"><label className="ui-field">{lang === "id" ? "Nama profil Paweton" : "Paweton profile name"}<input className="ui-input" maxLength={50} value={name} onChange={e => setName(e.target.value)}/></label>
 <button type="button" className="ui-button min-h-12" disabled={!name.trim() || profiles.some(p => p.name === name.trim())} onClick={() => save([...profiles, { name: name.trim(), pair: value }])}>{lang === "id" ? "Simpan Paweton" : "Save Paweton"}</button></div>}
 {message && <p role="status">{message}</p>}
 </div>;
}
function namePair(pair: PawetonInput) {
    return [pair.saptawara, pair.pancawara, pair.wuku].filter((key): key is NonNullable<typeof key> => !!key).map(name).join(" ");
}
