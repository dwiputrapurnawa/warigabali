"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { getPawukon } from "@/lib/wariga/pawukon";
import { calculatePetemon } from "@/lib/wariga/pewacakan.engine";
import type { PetemonResult } from "@/lib/wariga/pewacakan.types";
import { attributeTones } from "./ClassicalAttributesGrid";
import { birthError, birthErrorMessage, useSelectedBirth } from "./birth-profiles";
import { civilDate, formatDayFirst, todayInBali, type Language } from "./civil-date";

export function PetemonTab({ today, lang }: { today: string; lang: Language }) {
  const birth = useSelectedBirth();
  const [first, setFirst] = useState<string>();
  const [second, setSecond] = useState("");
  const [errors, setErrors] = useState<[ReturnType<typeof birthError>, ReturnType<typeof birthError>]>([null, null]);
  const [result, setResult] = useState<PetemonResult | null>(null);
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const firstDate = first ?? birth;
  const labels = [t("Orang pertama", "First person"), t("Orang kedua", "Second person")];

  return <div className="pewacakan-stack">
    <Card className="pewacakan-panel">
      <h2>{t("Bandingkan dua profil", "Compare two profiles")}</h2>
      <form className="pewacakan-stack" noValidate onSubmit={(event) => {
        event.preventDefault();
        const reference = todayInBali();
        const errorA = birthError(firstDate, reference);
        const errorB = birthError(second, reference);
        setErrors([errorA, errorB]);
        setResult(errorA || errorB ? null : calculatePetemon(civilDate(firstDate), civilDate(second)));
      }}>
        <div className="pewacakan-pair">
          {[firstDate, second].map((value, index) => <DatePicker key={index} label={labels[index]}
            lang={t("id-ID", "en-GB")} min="0001-01-01" max={today || undefined} required
            value={value} displayValue={formatDayFirst(value)} error={birthErrorMessage(errors[index], lang)}
            onChange={(event) => {
              const next = event.target.value;
              if (index === 0) setFirst(next);
              else setSecond(next);
              setErrors(([a, b]) => index === 0 ? [null, b] : [a, null]);
              setResult(null);
            }} />)}
        </div>
        <Button className="justify-self-start" variant="primary" type="submit">
          {t("Hitung Petemon", "Calculate Petemon")}<ArrowRight size={16} aria-hidden />
        </Button>
      </form>
    </Card>
    {result && result.personA.dateISO === firstDate && <Card className="pewacakan-panel" aria-live="polite">
      <h2>{t("Rincian Urip", "Urip breakdown")}</h2>
      <div className="pewacakan-pair">
        {[result.personA, result.personB].map((person, index) => {
          const { saptawara, pancawara } = getPawukon(civilDate(person.dateISO)).wewaran;
          return <div className="pewacakan-notice" key={index}>
            <h3>{labels[index]}</h3>
            <p><time dateTime={person.dateISO}>{formatDayFirst(person.dateISO)}</time> · {person.lintangName}</p>
            <p>{saptawara.name} ({saptawara.urip}) + {pancawara.name} ({pancawara.urip}) = <strong>{person.uripTotal} Urip</strong></p>
          </div>;
        })}
      </div>
      <div className="pewacakan-notice">
        <Badge tone={attributeTones[result.cycleMod4.tone]}>{result.cycleMod4.name}</Badge>
        <p className="font-mono">{result.personA.uripTotal} + {result.personB.uripTotal} = {result.combinedUrip} · {t("Sisa bagi 4", "Remainder after dividing by 4")} = {result.cycleMod4.index}</p>
        <p>{result.cycleMod4.description[lang]}</p>
      </div>
    </Card>}
  </div>;
}
