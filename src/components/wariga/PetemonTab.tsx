"use client";
import {PawetonFields} from "./PawetonFields"
import type {PawetonInput} from "@/lib/wariga/pewacakan.engine"


import { comparisonLines } from "./KalpaCard";
import { PENGELUKATAN_NOTE } from "@/lib/wariga/wrhaspati-kalpa.dataset";
import { ArrowLeftRight, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { PETEMON_CULTURAL_DISCLAIMER } from "@/lib/wariga/petemon.dataset";
import { calculatePetemon } from "@/lib/wariga/pewacakan.engine";
import type { PetemonResult } from "@/lib/wariga/pewacakan.types";
import { attributeTones } from "./ClassicalAttributesGrid";
import { birthError, birthErrorMessage, useBirthProfiles } from "./birth-profiles";
import { civilDate, formatDayFirst, todayInBali, type Language } from "./civil-date";

export function PetemonTab({ initialPair,birth, today, lang, first, setFirst, result, setResult }: {
  initialPair?:PawetonInput|null;
  birth: string;
  today: string;
  lang: Language;
  first: string | undefined;
  setFirst: (date: string | undefined) => void;
  result: PetemonResult | null;
  setResult: (result: PetemonResult | null) => void;
}) {
  const profiles = useBirthProfiles().filter((profile) => !birthError(profile.birth, today));
  const [pairA,setA]=useState<PawetonInput|null>(initialPair??null)
  const [pairB,setB]=useState<PawetonInput|null>(null)
  const [second, setSecond] = useState("");
  const [errors, setErrors] = useState<[ReturnType<typeof birthError>, ReturnType<typeof birthError>]>([null, null]);
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const firstDate = first ?? birth;
  const labels = [t("Orang A", "First person"), t("Orang B", "Second person")];

  function compare(a: string, b: string) {
    const reference = todayInBali();
    const errorA = pairA?null:birthError(a, reference);
    const errorB = pairB?null:birthError(b, reference);
    setErrors([errorA, errorB]);
    setResult(errorA || errorB ? null : calculatePetemon(pairA??civilDate(a), pairB??civilDate(b)));
  }

  function updateFirst(value: string | undefined) {
    setFirst(value);
    setErrors(([, b]) => [null, b]);
    setResult(null);
  }

  const current = result?.personA.dateISO === (pairA?null:firstDate) && result.personB.dateISO === (pairB?null:second) ? result : null;

  return <div className="pewacakan-stack">
    <Card className="pewacakan-panel">
      <h2>{t("Bandingkan dua profil", "Compare two profiles")}</h2>
      <form className="pewacakan-stack" noValidate onSubmit={(event) => {
        event.preventDefault();
        compare(firstDate, second);
      }}>
        <div className="pewacakan-petemon-fields">
          <fieldset className="pewacakan-stack min-w-0"><legend>{labels[0]}</legend><PawetonFields lang={lang} today={today} value={pairA} onChange={v=>{setA(v);setResult(null)}}/>
          {!pairA&&<DatePicker label={labels[0]} lang={t("id-ID", "en-GB")} min="0001-01-01" max={today || undefined} required
            value={firstDate} displayValue={formatDayFirst(firstDate)} error={birthErrorMessage(errors[0], lang)}
            onChange={(event) => updateFirst(event.target.value)} />}</fieldset>
          <Button type="button" disabled={!!pairA||!!pairB} className="pewacakan-swap" onClick={() => {
            setFirst(second);
            setSecond(firstDate);
            if (current) compare(second, firstDate);
            else setErrors([null, null]);
          }}><ArrowLeftRight size={16} aria-hidden />{t("Tukar tanggal", "Swap dates")}</Button>
          <fieldset className="pewacakan-stack min-w-0"><legend>{labels[1]}</legend><PawetonFields lang={lang} today={today} value={pairB} onChange={v=>{setB(v);setResult(null)}}/>
          {!pairB&&<DatePicker label={labels[1]} lang={t("id-ID", "en-GB")} min="0001-01-01" max={today || undefined} required
            value={second} displayValue={formatDayFirst(second)} error={birthErrorMessage(errors[1], lang)}
            onChange={(event) => {
              setSecond(event.target.value);
              setErrors(([a]) => [a, null]);
              setResult(null);
            }} />}</fieldset>
        </div>
        <div className="pewacakan-controls">
          <label className="ui-field">
            {t("Profil Orang A", "First person profile")}
            <select disabled={!!pairA} className="ui-input" value={first === undefined ? "active" : profiles.some((p) => p.birth === first) ? first : "manual"}
              onChange={(event) => updateFirst(event.target.value === "active" ? undefined : event.target.value)}>
              <option value="active">{t("Profil kelahiran aktif", "Active birth profile")}</option>
              <option value="manual" disabled>{t("Tanggal pilihan", "Custom date")}</option>
              {[...new Set(profiles.map((profile) => profile.birth))].map((date) => <option key={date} value={date}>
                {profiles.filter((profile) => profile.birth === date).map((profile) => profile.name).join(", ")} · {formatDayFirst(date)}
              </option>)}
            </select>
          </label>
          <Button variant="primary" type="submit">{t("Hitung Petemon", "Calculate Petemon")}<ArrowRight size={16} aria-hidden /></Button>
        </div>
      </form>
    </Card>
    {current && <>
      <Card className="pewacakan-panel">
        <h2>{t("Rincian Urip", "Urip breakdown")}</h2>
        <div className="pewacakan-pair">
          {[current.personA, current.personB].map((person, index) => <div className="pewacakan-notice" key={index}>
            <h3>{labels[index]}</h3>
            <p>{person.dateISO?formatDayFirst(person.dateISO):"Paweton"} · {person.lintangName}</p>
            <p className="pewacakan-wewaran">{person.saptawara.toLowerCase()} ({person.uripSaptawara}) + {person.pancawara.toLowerCase()} ({person.uripPancawara}) = <strong>{person.uripTotal} Urip</strong></p>
          </div>)}
        </div>
        <p className="font-mono">{current.personA.uripTotal} + {current.personB.uripTotal} = {current.combinedUrip} Urip</p>
        {!pairA&&!pairB&&firstDate === second && <p className="wariga-muted">{t("Kedua tanggal sama. Perhitungan menggunakan Urip kelahiran yang sama untuk kedua orang.", "The dates match. Both people contribute the same birth Urip.")}</p>}
        <div className="pewacakan-notice" lang="id" role="status">
          <Badge tone={attributeTones[current.overall.tone]}>{current.overall.label}</Badge>
          <p>{current.overall.summary}</p>
        </div>
      </Card>
      <div className="pewacakan-trio evaluation-grid">
        {[current.bagi4, current.bagi5].map(({ divisor, remainder, entry }) => <Card key={divisor} className="pewacakan-panel">
          <h2>Tenung Urip Bagi {divisor}</h2>
          <div><Badge tone={attributeTones[entry.tone]}>{entry.name}</Badge></div>
          <p className="font-mono">{t("Sisa", "Remainder")} · {remainder}</p>
          <p lang="id"><strong>{entry.shortMeaning}</strong></p>
          <p lang="id">{entry.description}</p>
          <p className="pewacakan-notice" lang="id">{entry.advice}</p>
        </Card>)}
        <Card className="pewacakan-panel">
          <h2>{t("Keselarasan Pengider-ider Pancawara", "Pengider-ider Pancawara Harmony")}</h2>
          <div><Badge tone={attributeTones[current.pancawaraHarmony.entry.tone]}>{current.pancawaraHarmony.entry.name}</Badge></div>
          <p lang="id">{current.pancawaraHarmony.directionPairLabel} · {current.pancawaraHarmony.elementPairLabel}</p>
          <p lang="id">{current.pancawaraHarmony.entry.description}</p>
          <p className="pewacakan-notice" lang="id">{current.pancawaraHarmony.entry.advice}</p>
        </Card>
        {current.triPremana ? <Card className="pewacakan-panel" lang="id">
        <h2>Tenung Tri Premana · Sisa 1–16</h2>
        <p>Pancawara + Sadwara + Saptawara</p>
        {[current.personA, current.personB].map((person, index) => <p key={labels[index]}>
          {labels[index]} · {person.uripPancawara} + {person.uripSadwara} ({person.sadwara}) + {person.uripSaptawara} = {person.totalTriPremana}
        </p>)}
        <strong>{comparisonLines(current)[0]}</strong>
        <p>{current.triPremana.meaning}</p>
        <p className="pewacakan-notice">Pengelukatan · {current.triPremana.pengelukatan}. {PENGELUKATAN_NOTE}</p>
      </Card> : <p>Tri Premana · Pilih Wuku untuk kedua orang.</p>}
        </div>
      <Card className="pewacakan-panel" lang="id">
        <h2>Siklus 5 Tahunan Pernikahan</h2>
        <ol className="pewacakan-pair marriage-cycle">
          {current.fiveYearCycle.map(period => <li className="pewacakan-notice" key={period.start}>
            <strong><span>{period.start}–{period.end} tahun</span> <span className="period-position">· {period.name}</span></strong>
            <p>{period.current} ÷ 5 = {period.quotient} · Sisa {period.remainder}</p>
            <p>{period.meaning}</p>
          </li>)}
        </ol>
      </Card>

    </>}
    <p className="pewacakan-notice" lang="id">{PETEMON_CULTURAL_DISCLAIMER}</p>
  </div>;
}
