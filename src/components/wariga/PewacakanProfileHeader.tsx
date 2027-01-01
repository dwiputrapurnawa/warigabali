"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import { birthError, birthErrorMessage, selectBirth, useBirthProfiles } from "./birth-profiles";
import { formatDayFirst, type Language } from "./civil-date";

export function PewacakanProfileHeader({ birth, today, reading, lang }: {
  birth: string;
  today: string;
  reading: PewacakanResult | null;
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
    <Card className="pewacakan-panel">
      <form className="pewacakan-controls" noValidate onSubmit={(event) => {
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
        <Button type="submit" variant="primary">{t("Hitung", "Calculate")}</Button>
        <label className="ui-field">
          <span>{t("Profil Otonan tersimpan", "Saved Otonan profile")}</span>
          <select className="ui-input" value={profiles.some((profile) => profile.birth === birth && JSON.stringify(profile) === savedProfile) ? savedProfile : ""}
            disabled={profiles.length === 0} onChange={(event) => {
              const profile = profiles.find((entry) => JSON.stringify(entry) === event.target.value);
              setSavedProfile(event.target.value);
              if (profile) calculate(profile.birth);
            }}>
            <option value="">{profiles.length ? t("Pilih profil", "Choose a profile") : t("Belum ada profil", "No saved profiles")}</option>
            {profiles.map((profile) => <option key={JSON.stringify(profile)} value={JSON.stringify(profile)}>
              {profile.name} · {formatDayFirst(profile.birth)}
            </option>)}
          </select>
        </label>
        <Link className="ui-button" href="/otonan">{t("Lihat jadwal Otonan", "View Otonan schedule")}<ArrowRight size={16} aria-hidden /></Link>
      </form>
      {reading && <dl className="pewacakan-profile-values">
        <div><dt>Wuku</dt><dd>{reading.wuku.name}</dd></div>
        <div><dt>Lintang</dt><dd>{reading.lintang.name}</dd></div>
        <div><dt>Total Urip</dt><dd className="font-mono">{reading.uripTotal}</dd></div>
      </dl>}
    </Card>
  );
}
