"use client";
import {PawetonProfiles,PawetonFields} from "./PawetonFields"
import {calculatePewacakanFromPaweton,type PawetonInput} from "@/lib/wariga/pewacakan.engine"


import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Copy, Download } from "lucide-react";
import { useLanguage } from "@/components/layout/preferences";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { Input } from "@/components/ui/Input";
import { createIcs } from "@/lib/utils/ics";
import { getNextOtonanDates, getOtonanProfile } from "@/lib/wariga/otonan";
import { WewaranGrid } from "./WewaranGrid";
import { civilDate, daysBetween, formatDate, formatDayFirst, longDate } from "./civil-date";
import { birthError, birthErrorMessage, getBirthProfiles, selectBirth, useBaliToday, useBirthProfiles, useSelectedBirth, writeBirthProfiles, type BirthProfile } from "./birth-profiles";

export function OtonanCard() {
  const lang = useLanguage();
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const birth = useSelectedBirth();
  const today = useBaliToday();
  const [editedDate, setEditedDate] = useState<{ selection: string; value: string }>();
  const draft = editedDate?.selection === birth ? editedDate.value : birth;
  const [name, setName] = useState("");
  const [error, setError] = useState<"invalid" | "future" | null>(null);
  const [notice, setNotice] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const profiles = useBirthProfiles();
  const [pair,setPair]=useState<PawetonInput|null>(null)
  const remembered=pair?calculatePewacakanFromPaweton(pair):null

  const profile = birth && today ? getOtonanProfile(civilDate(birth)) : null;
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
    const issue = birthError(value);
    if (issue) {
      setError(issue);
      return;
    }
    selectBirth(value);
    setEditedDate(undefined);
    setError(null);
    setNotice("");
    setManualCopy(false);
  }

  function updateProfiles(next: BirthProfile[]) {
    try {
      writeBirthProfiles(next);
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
    const current = getBirthProfiles();
    if (current.some((entry) => entry.name === trimmed && entry.birth === birth)) {
      setNotice(t("Profil ini sudah tersimpan.", "This profile is already saved."));
      return;
    }
    if (updateProfiles([...current, { name: trimmed, birth }])) {
      setName("");
      setNotice(t("Profil tersimpan.", "Profile saved."));
    }
  }

  function remove(entry: BirthProfile) {
    const current = getBirthProfiles();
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
        <PawetonFields value={pair} onChange={setPair} lang={lang} today={today}/>
        <PawetonProfiles value={pair} onChange={setPair} lang={lang}/>
        {remembered ? <p>{remembered.lintang.name} · Urip {remembered.uripTotal} · Otonan {remembered.nextOtonan??"Pilih Wuku"}</p> : <form className="otonan-form" noValidate onSubmit={(event) => { event.preventDefault(); calculate(draft); }}>
          <DatePicker
            label={t("Tanggal lahir", "Birth date")}
            lang={t("id-ID", "en-GB")}
            required min="0001-01-01" max={today || undefined} value={draft}
            displayValue={formatDayFirst(draft)}
            onChange={(event) => { setEditedDate({ selection: birth, value: event.target.value }); setError(null); }}
            error={birthErrorMessage(error, lang)}
          />
          <Button type="submit" variant="primary"><ArrowRight size={16} aria-hidden />{t("Hitung", "Calculate")}</Button>
        </form>}
        <Link className="ui-button justify-self-start" href="/pewacakan">{t("Lihat Pewacakan", "View Pewacakan")}<ArrowRight size={16} aria-hidden /></Link>
      </Card>
      {!pair && profile && <div className="otonan-stack otonan-results">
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
        {!pair && profile && <form className="otonan-form" onSubmit={save}>
          <Input label={t("Nama", "Name")} required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
          <Button type="submit" disabled={!name.trim()}><Bookmark size={16} aria-hidden />{t("Simpan", "Save")}</Button>
        </form>}
        {profiles.length > 0 && <ul className="otonan-stack">
          {profiles.map((entry) => <li className="otonan-row" key={JSON.stringify(entry)}>
            <Button variant="ghost" onClick={() => {setPair(null);calculate(entry.birth)}}>{entry.name} · {formatDayFirst(entry.birth)}</Button>
            <Button variant="ghost" aria-label={t(`Hapus ${entry.name}`, `Remove ${entry.name}`)} onClick={() => remove(entry)}>{t("Hapus", "Remove")}</Button>
          </li>)}
        </ul>}
        <p role="status" className="otonan-notice">{notice}</p>
      </Card>
    </div>
  );
}
