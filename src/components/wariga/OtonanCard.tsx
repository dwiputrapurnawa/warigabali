"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowRight, Bookmark, Copy, Download } from "lucide-react";
import { useLanguage } from "@/components/layout/preferences";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { Input } from "@/components/ui/Input";
import { createIcs } from "@/lib/utils/ics";
import { getNextOtonanDates, getOtonanProfile } from "@/lib/wariga/otonan";
import { WewaranGrid } from "./WewaranGrid";
import { civilDate, civilISO, daysBetween, formatDate, formatDayFirst, longDate, todayInBali } from "./civil-date";

const storageKey = "wariga.otonan.profiles";
type Profile = { name: string; birth: string };

function validBirth(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "0001-01-01") return false;
  const date = civilDate(value);
  return Number.isFinite(date.getTime()) && civilISO(date) === value;
}

function readProfiles() {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function parseProfiles(raw: string | null): Profile[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (Array.isArray(data)) {
      return data.filter((item): item is Profile =>
        item && typeof item.name === "string" && item.name.trim() && validBirth(item.birth));
    }
  } catch {
    // Ignore malformed saved data so the calculator remains usable.
  }
  return [];
}

function subscribeProfiles(refresh: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) refresh();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(storageKey, refresh);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(storageKey, refresh);
  };
}

export function OtonanCard() {
  const lang = useLanguage();
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const [draft, setDraft] = useState("");
  const [birth, setBirth] = useState("");
  const [today, setToday] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<"invalid" | "future" | null>(null);
  const [notice, setNotice] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const rawProfiles = useSyncExternalStore(subscribeProfiles, readProfiles, () => null);
  const profiles = parseProfiles(rawProfiles);

  useEffect(() => {
    const update = () => setToday(todayInBali());
    const timer = window.setInterval(update, 1000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);

  const profile = birth ? getOtonanProfile(civilDate(birth)) : null;
  const dates = profile ? getNextOtonanDates(civilDate(birth), civilDate(today)) : [];
  const dayLabel = (iso: string) => formatDate(civilDate(iso), lang, longDate);
  const combination = profile ? [profile.wewaran.saptawara.name, profile.wewaran.pancawara.name, profile.wuku.name].join(" · ") : "";
  const summary = profile ? [
    `${t("Profil Pawukon", "Pawukon profile")} — ${dayLabel(birth)}`,
    combination,
    `Urip ${profile.totalUrip}`,
    `Watak — ${profile.wuku.watak[lang]}`,
    `${t("Otonan berikutnya", "Upcoming Otonan")}\n${dates.map(dayLabel).join("\n")}`,
  ].join("\n") : "";

  function calculate(value: string) {
    const reference = todayInBali();
    if (!validBirth(value) || value > reference) {
      setError(validBirth(value) ? "future" : "invalid");
      return;
    }
    setToday(reference);
    setBirth(value);
    setDraft(value);
    setError(null);
    setNotice("");
    setManualCopy(false);
  }

  function updateProfiles(next: Profile[]) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event(storageKey));
      return true;
    } catch {
      setNotice(t("Profil tidak dapat disimpan di perangkat ini.", "Profiles could not be updated on this device."));
      return false;
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!birth || !trimmed) return;
    const current = parseProfiles(readProfiles());
    if (current.some((entry) => entry.name === trimmed && entry.birth === birth)) {
      setNotice(t("Profil ini sudah tersimpan.", "This profile is already saved."));
      return;
    }
    if (updateProfiles([...current, { name: trimmed, birth }])) {
      setName("");
      setNotice(t("Profil tersimpan.", "Profile saved."));
    }
  }

  function remove(entry: Profile) {
    const current = parseProfiles(readProfiles());
    if (updateProfiles(current.filter((item) => item.name !== entry.name || item.birth !== entry.birth))) {
      setNotice(t("Profil dihapus.", "Profile removed."));
    }
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
      setNotice(t("Ringkasan disalin.", "Summary copied."));
      setManualCopy(false);
    } catch {
      setManualCopy(true);
      setNotice(t("Pilih teks ringkasan untuk menyalinnya.", "Select the summary text to copy it."));
    }
  }

  function download(selectedDates: string[]) {
    const calendar = createIcs(selectedDates.map((dateISO) => ({
      uid: `otonan-${birth}-${dateISO}@wariga-bali`,
      dateISO,
      remindOneDayBefore: true,
      summary: `Otonan · ${combination}`,
      description: `${t("Tanggal lahir", "Birth date")} ${birth}`,
    })), new Date());
    const link = document.createElement("a");
    link.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`;
    link.download = `otonan-${birth}${selectedDates.length === 1 ? `-${selectedDates[0]}` : ""}.ics`;
    link.click();
  }

  const facts = profile ? [
    ["Dewa", profile.wuku.dewa], ["Kayu", profile.wuku.kayu], ["Burung", profile.wuku.burung],
    ["Ingkel", profile.ingkel], ["Jejepan", profile.jejepan], ["Watek Alit", profile.watekAlit],
    ["Watek Madya", profile.watekMadya], ["Lintang", profile.lintang], ["Pancasuda", profile.pancasuda],
    ["Pararasan", profile.pararasan], ["Rakam", profile.rakam],
  ] : [];

  return (
    <div className="otonan-layout">
      <Card className="otonan-panel otonan-birth">
        <form className="otonan-form" noValidate onSubmit={(event) => { event.preventDefault(); calculate(draft); }}>
          <DatePicker
            label={t("Tanggal lahir", "Birth date")}
            lang={t("id-ID", "en-GB")}
            required min="0001-01-01" max={today || undefined} value={draft}
            displayValue={formatDayFirst(draft)}
            onChange={(event) => { setDraft(event.target.value); setError(null); }}
            error={error === "future" ? t("Tanggal lahir tidak boleh melewati hari ini (WITA).", "Birth date cannot be after today in Bali.")
              : error ? t("Masukkan tanggal lahir yang valid.", "Enter a valid birth date.") : undefined}
          />
          <Button type="submit" variant="primary"><ArrowRight size={16} aria-hidden />{t("Hitung", "Calculate")}</Button>
        </form>
      </Card>
      {profile && <div className="otonan-stack otonan-results">
        <Card className="otonan-panel">
          <div className="otonan-row">
            <p className="section-eyebrow">{t("Profil Pawukon", "Pawukon profile")}</p>
            <Button onClick={copySummary}><Copy size={16} aria-hidden />{t("Salin ringkasan", "Copy summary")}</Button>
          </div>
          {manualCopy && <textarea aria-label={t("Ringkasan Pawukon", "Pawukon summary")} className="ui-input" readOnly rows={6} value={summary} onFocus={(event) => event.currentTarget.select()} />}
          <div className="otonan-row">
            <h2>Wuku {profile.wuku.name}</h2>
            <span className="otonan-urip">Urip {profile.totalUrip}</span>
          </div>
          <p className="wariga-muted"><time dateTime={birth}>{dayLabel(birth)}</time> · {profile.wewaran.saptawara.name} · {profile.wewaran.pancawara.name}</p>
          <div className="otonan-watak"><h3>Watak</h3><p>{profile.wuku.watak[lang]}</p></div>
          <details>
            <summary>{t("Wewaran dan keterangan tradisional", "Wewaran and traditional details")}</summary>
            <WewaranGrid entries={Object.entries(profile.wewaran)} />
            <dl className="wariga-facts">
              {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </details>
        </Card>
        <section className="otonan-stack" aria-labelledby="otonan-upcoming">
          <div className="otonan-row">
            <h2 id="otonan-upcoming">{t("Otonan berikutnya", "Upcoming Otonan")}</h2>
            <Button onClick={() => download(dates)}><Download size={16} aria-hidden />{t("Ekspor semua", "Export all")}</Button>
          </div>
          <ol className="otonan-timeline">
            {dates.map((date, index) => {
              const remaining = daysBetween(today, date);
              return <li className="otonan-occurrence otonan-row" key={date}>
                <div><time dateTime={date}>{dayLabel(date)}</time><p className="wariga-muted">{combination}</p></div>
                <div className="otonan-actions">
                  {index === 0 && <span className="wariga-countdown">{t(`${remaining} hari lagi`, `In ${remaining} ${remaining === 1 ? "day" : "days"}`)}</span>}
                  <Button variant="ghost" aria-label={t(`Unduh .ics untuk ${dayLabel(date)}`, `Download .ics for ${dayLabel(date)}`)} onClick={() => download([date])}><Download size={16} aria-hidden /></Button>
                </div>
              </li>;
            })}
          </ol>
        </section>
      </div>}
      <Card className="otonan-panel otonan-family">
        <h2>{t("Profil keluarga", "Family profiles")}</h2>
        <p className="wariga-muted">{t("Simpan tanggal lahir keluarga di perangkat ini.", "Save family birth dates on this device.")}</p>
        {profile && <form className="otonan-form" onSubmit={save}>
          <Input label={t("Nama", "Name")} required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
          <Button type="submit" disabled={!name.trim()}><Bookmark size={16} aria-hidden />{t("Simpan", "Save")}</Button>
        </form>}
        {profiles.length > 0 && <ul className="otonan-stack">
          {profiles.map((entry) => <li className="otonan-row" key={JSON.stringify(entry)}>
            <Button variant="ghost" onClick={() => calculate(entry.birth)}>{entry.name} · {formatDayFirst(entry.birth)}</Button>
            <Button variant="ghost" aria-label={t(`Hapus ${entry.name}`, `Remove ${entry.name}`)} onClick={() => remove(entry)}>{t("Hapus", "Remove")}</Button>
          </li>)}
        </ul>}
        <p role="status" className="otonan-notice">{notice}</p>
      </Card>
    </div>
  );
}
