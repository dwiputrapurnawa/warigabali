"use client";

import { penebusanChecklist } from "./Penebusan";

import Link from "next/link";
import { ArrowRight, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import { PAL_SRI_SEDANA_SCORE_LEGEND } from "@/lib/wariga/pewacakan.datasets";
import { birthError, birthErrorMessage, selectBirth, useBirthProfiles } from "./birth-profiles";
import { civilDate, formatDate, formatDayFirst, longDate, type Language } from "./civil-date";
import { classicalAttributes } from "./ClassicalAttributesGrid";
import { PengiderIderChip } from "./PengiderIderCard";
import { traditionNotes } from "./PewacakanTraditions";

import { birthLine, ritualLines, kalpaSource, comparisonLines } from "./KalpaCard";
import type { PetemonResult } from "@/lib/wariga/pewacakan.types";

type SummaryProps = { petemon: PetemonResult | null };

function sakaLabel(reading: PewacakanResult) {
  const { saka } = reading;
  if (!saka) return null;
  return `${saka.phase === "PENANGGAL" ? "Penanggal" : "Pangelong"} ${saka.day} · Sasih ${saka.sasihName} · Saka ${saka.year}`;
}

function CopyPewacakanSummary({ reading, lang, printAction, petemon }: SummaryProps & { reading: PewacakanResult; lang: Language; printAction: ReactNode }) {
  const [status, setStatus] = useState<"copied" | "manual">();
  const { birthDateISO, wuku, lintang, ageYears, palSriSedana, baseElements, bayuhOton } = reading;
  const bracket = palSriSedana.brackets[palSriSedana.currentBracketIndex];
  const score = bracket?.score ?? null;
  const { dewa, arah, warna } = baseElements.pengiderIder;
  const summary = [
    "Identitas Kelahiran",
    birthDateISO ? formatDate(civilDate(birthDateISO), "id", longDate) : pawetonLabel(reading),
    birthDateISO ? birthLine(reading) : "Sasih, Penanggal/Pangelong, Pratiti — Butuh tgl. Masehi",
    sakaLabel(reading) ?? "Data Saka tidak tersedia untuk tanggal ini.",
    `Total Urip ${reading.uripTotal} (${reading.uripSaptawara} + ${reading.uripPancawara})`,
    `Pengider-ider Pancawara · ${dewa} · ${arah} · ${warna}`,
    "",
    "Wuku & Lintang",
    wuku ? `Wuku ${wuku.name} · ${wuku.profile.watak}` : "Wuku belum diketahui",
    `Lintang ${lintang.name} · ${lintang.profile.summary}`,
    "",
    "Atribut Klasik",
    ...classicalAttributes(reading, "id").map(({ label, name, text }) => `${label} · ${name}${text ? ` — ${text}` : ""}`),
    "",
    "Skor Pal Sri Sedana usia aktif",
    ageYears === null ? "Usia belum diketahui" : `Usia ${ageYears} tahun · ${bracket.label}${score === null ? "" : ` · ${score}/8 · ${PAL_SRI_SEDANA_SCORE_LEGEND[score].id}`}`,
    ...(palSriSedana.isWrappedCycle ? ["Siklus utama telah berulang dari rentang pertama."] : []),
    "",
    "Catatan Tradisi Khusus",
    ...traditionNotes(reading, "id").map(({ title, text }) => `${title} · ${text}`),
    "",
    "Indikasi Bayuh Oton",
    bayuhOton.badgeLabel,
    bayuhOton.summary,
    ...bayuhOton.triggers.map(({ title, detail }) => `• ${title} · ${detail}`),
    `Sesayut utama · ${bayuhOton.sesayutRef.primarySesayut}`,
    !birthDateISO && !wuku && "Otonan · Butuh Wuku",
    ...bayuhOton.recommendedDates.slice(0, 2).map(({ label, isoDate }) =>
      `${label} · ${formatDate(civilDate(isoDate), "id", longDate)} · WITA`),
    `Desa Kala Patra · ${bayuhOton.desaKalaPatraNote}`,
    ...ritualLines(reading),
    penebusanChecklist(bayuhOton.penebusan),
    ...(petemon ? comparisonLines(petemon) : []),
    kalpaSource,
  ].filter(Boolean).join("\n");
  const t = (id: string, en: string) => lang === "id" ? id : en;

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return <>
    <div className="pewacakan-actions profile-actions">
      <Button type="button" onClick={copy}><Copy size={16} aria-hidden />{t("Salin Ringkasan", "Copy full summary")}</Button>
      <Link className="ui-button" href="/otonan">{t("Lihat Otonan", "View Otonan schedule")}<ArrowRight size={16} aria-hidden /></Link>
      {printAction}
      <p role="status">{status === "copied" ? t("Ringkasan disalin.", "Summary copied.")
        : status === "manual" ? t("Pilih teks ringkasan untuk menyalinnya.", "Select the summary text to copy it.") : ""}</p>
    </div>
    {status === "manual" && <label className="ui-field">
      {t("Ringkasan Pewacakan", "Pewacakan summary")}
      <textarea lang="id" className="ui-input" rows={6} readOnly value={summary} onFocus={(event) => event.currentTarget.select()} />
    </label>}
  </>;
}

export function PewacakanProfileHeader({ birth, today, reading, lang, printAction, birthTime, onTimeChange, petemon }: SummaryProps & {
  birthTime: string;
  onTimeChange: (value: string) => void;
  birth: string;
  today: string;
  reading: PewacakanResult | null;
  printAction: ReactNode;
  lang: Language;
}) {
  const [editedDate, setEditedDate] = useState<{ selection: string; value: string }>();
  const [error, setError] = useState<ReturnType<typeof birthError>>(null);
  const profiles = useBirthProfiles().filter((profile) => !birthError(profile.birth, today));
  const draft = editedDate?.selection === birth ? editedDate.value : birth;
  const [savedProfile, setSavedProfile] = useState("");
  const t = (id: string, en: string) => lang === "id" ? id : en;

  function calculate(value: string) {
    const issue = birthError(value);
    setError(issue);
    if (issue) return;
    selectBirth(value);
    setEditedDate(undefined);
  }

  return (
    <Card className="pewacakan-panel pewacakan-screen">
      {reading?.inputMode?.startsWith("paweton") ? <p>{pawetonLabel(reading)}</p> : <form className="pewacakan-controls" noValidate onSubmit={(event) => {
        event.preventDefault();
        calculate(draft);
      }}>
        <DatePicker label={t("Tanggal lahir", "Birth date")} required min="0001-01-01" max={today || undefined}
          value={draft} displayValue={formatDayFirst(draft)}
          lang={t("id-ID", "en-GB")} error={birthErrorMessage(error, lang)}
          onChange={(event) => {
            setEditedDate({ selection: birth, value: event.target.value });
            setSavedProfile("");
            setError(null);
          }} />
        <label className="ui-field">
          <span>{t("Profil Otonan tersimpan", "Saved Otonan profile")}</span>
          <select className="ui-input" value={profiles.some((profile) => profile.birth === birth && JSON.stringify(profile) === savedProfile) ? savedProfile : ""}
            disabled={profiles.length === 0} onChange={(event) => {
              const profile = profiles.find((entry) => JSON.stringify(entry) === event.target.value);
              setSavedProfile(event.target.value);
              if (profile) { onTimeChange(""); calculate(profile.birth); }
            }}>
            <option value="">{profiles.length ? t("Pilih profil", "Choose a profile") : t("Belum ada profil", "No saved profiles")}</option>
            {profiles.map((profile) => <option key={JSON.stringify(profile)} value={JSON.stringify(profile)}>
              {profile.name} · {formatDayFirst(profile.birth)}
            </option>)}
          </select>
        </label>
        <label className="ui-field">
          <span>{t("Jam lahir (opsional)", "Birth time (optional)")} · WITA</span>
          <input className="ui-input" type="time" value={birthTime}
            onChange={(event) => onTimeChange(event.target.value)} />
        </label>
        <Button type="submit" variant="primary">{t("Hitung", "Calculate")}</Button>
      </form>}
      <div aria-live="polite" className="empty:hidden">
        {reading?.dauh?.dauhLabel && <strong className="inline-block rounded-full bg-elevated px-3 py-1">{reading.dauh.dauhLabel}</strong>}
        {reading?.dauh?.isShiftedToPreviousDay && <p className="pewacakan-notice">
          {t("Lahir Dina Wengi sebelum 06:00 WITA. Wariga menggunakan hari sebelumnya", "Born during Dina Wengi before 06:00 WITA. Wariga uses the previous day")} · {reading.dauh.effectiveWarigaDateISO}
        </p>}
      </div>
      {reading && <><dl className="pewacakan-profile-values">
        <div><dt>{t("Tanggal kelahiran", "Date of birth")}</dt><dd>{reading.birthDateISO ? <time dateTime={birth}>{formatDate(civilDate(birth), lang, longDate)}</time> : "Paweton"}</dd>
          <dd className="wariga-muted">{sakaLabel(reading) ?? t("Data Saka tidak tersedia.", "Saka data unavailable.")}</dd></div>
        <div><dt>Wuku</dt><dd>{reading.wuku?.name ?? "—"}{!reading.birthDateISO && reading.nextOtonan && <p>Otonan · {formatDayFirst(reading.nextOtonan)}</p>}</dd></div>
        <div><dt>Lintang</dt><dd>{reading.lintang.name}</dd></div>
        <div><dt>Total Urip</dt><dd className="font-mono">{reading.uripTotal}</dd></div>
        <div><dt>Pengider-ider Pancawara</dt><dd><PengiderIderChip entry={reading.baseElements.pengiderIder} /></dd></div>
      </dl>
        <CopyPewacakanSummary petemon={petemon} key={birth + birthTime} reading={reading} lang={lang} printAction={printAction} />
      </>}
    </Card>
  );
}


export function pawetonLabel(r:PewacakanResult){
 return ["Dasar Perhitungan: Paweton",r.saptawara,r.pancawara,r.wuku?.name,"(Tanpa Tanggal Masehi)",r.ageYears!=null && "· ±"+r.ageYears+" tahun","lunarMemory" in r && r.lunarMemory!=="unknown" && (r.lunarMemory==="purnama"?"Purnama":"Tilem")].filter(Boolean).join(" ")
}
