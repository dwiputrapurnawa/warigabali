"use client";

import { Copy } from "lucide-react";
import { useId, useState } from "react";
import { useLanguage } from "@/components/layout/preferences";
import { Button } from "@/components/ui/Button";
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/Tabs";
import { calculatePewacakan } from "@/lib/wariga/pewacakan.engine";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import { useBaliToday, useSelectedBirth } from "./birth-profiles";
import { civilDate, formatDayFirst, type Language } from "./civil-date";
import { ClassicalAttributesGrid } from "./ClassicalAttributesGrid";
import { PalSriSedanaChart } from "./PalSriSedanaChart";
import { PetemonTab } from "./PetemonTab";
import { PewacakanProfileHeader } from "./PewacakanProfileHeader";
import { WukuLintangCards } from "./WukuLintangCards";

export function PewacakanView() {
  const lang = useLanguage();
  const birth = useSelectedBirth();
  const today = useBaliToday();
  const [tab, setTab] = useState("birth");
  const reading = today && birth && birth <= today ? calculatePewacakan(civilDate(birth), civilDate(today)) : null;
  const t = (id: string, en: string) => lang === "id" ? id : en;

  return <div className="wariga-view pewacakan">
    <header className="section-heading">
      <h1>Pewacakan</h1>
      <p className="section-description">{t("Kenali simbol kelahiran dalam tradisi Wariga Bali.", "Explore birth symbolism in the Balinese Wariga tradition.")}</p>
    </header>
    <Tabs value={tab} onValueChange={setTab} className="pewacakan-stack">
      <div hidden={tab !== "birth"}>
        <PewacakanProfileHeader birth={birth} today={today} reading={reading} lang={lang} />
      </div>
      <TabList className="pewacakan-tabs" aria-label={t("Bacaan Pewacakan", "Pewacakan readings")}>
        <Tab value="birth">{t("Pewacakan Kelahiran", "Birth reading")}</Tab>
        <Tab value="petemon">{t("Petemon (Kecocokan)", "Petemon (Compatibility)")}</Tab>
      </TabList>
      <TabPanel value="birth" className="pewacakan-stack" hidden={tab !== "birth"}>
        {reading && <>
          <WukuLintangCards reading={reading} lang={lang} />
          <ClassicalAttributesGrid reading={reading} lang={lang} />
          <PalSriSedanaChart key={birth} reading={reading} lang={lang} />
          <CopyPewacakanSummary key={birth + lang} reading={reading} lang={lang} />
        </>}
      </TabPanel>
      <TabPanel value="petemon" forceMount className="pewacakan-stack" hidden={tab !== "petemon"}>
        <PetemonTab today={today} lang={lang} />
      </TabPanel>
    </Tabs>
    <aside className="pewacakan-notice" aria-label={t("Konteks budaya", "Cultural context")}>
      {t(
        "Pewacakan disajikan untuk mengenal warisan budaya Bali dan sebagai bahan refleksi pribadi. Tafsirnya bukan ramalan yang mutlak.",
        "Pewacakan is presented as Balinese cultural heritage and a prompt for personal reflection. Its interpretations are not definitive predictions.",
      )}
    </aside>
  </div>;
}

function CopyPewacakanSummary({ reading, lang }: { reading: PewacakanResult; lang: Language }) {
  const [status, setStatus] = useState<"copied" | "manual">();
  const summaryId = useId();
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const unverified = t("Belum terverifikasi", "Unverified");
  const bracket = reading.palSriSedana.brackets[reading.palSriSedana.currentBracketIndex];
  const summary = [
    `Pewacakan · ${formatDayFirst(reading.birthDateISO)}`,
    `Wuku ${reading.wuku.name} · ${reading.saptawara} ${reading.pancawara} · Urip ${reading.uripTotal}`,
    `Watak · ${reading.wuku.watak[lang]}`,
    `Lintang ${reading.lintang.name} · ${reading.lintang.summary[lang]}`,
    `Pararasan · ${reading.pararasan.name}`,
    `Pancasuda · ${reading.pancasuda.name}`,
    `Rakam · ${reading.rakam.name}`,
    `Ekajalaresi · ${reading.ekajalaresi?.name ?? unverified}`,
    `Pewatekan Alit · ${reading.pewatekan.alit}`,
    `Pewatekan Madya · ${reading.pewatekan.madya}`,
    `Pal Sri Sedana · ${bracket.label} · ${reading.palSriSedana.hasVerifiedData ? bracket.score : unverified}`,
  ].join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return <div className="pewacakan-stack">
    <div className="pewacakan-actions">
      <Button onClick={copy}><Copy size={16} aria-hidden />{t("Salin ringkasan", "Copy summary")}</Button>
      <p role="status">{status === "copied" ? t("Ringkasan disalin.", "Summary copied.")
        : status === "manual" ? t("Pilih teks ringkasan untuk menyalinnya.", "Select the summary text to copy it.") : ""}</p>
    </div>
    {status === "manual" && <label className="ui-field" htmlFor={summaryId}>
      {t("Ringkasan Pewacakan", "Pewacakan summary")}
      <textarea id={summaryId} className="ui-input" rows={6} readOnly value={summary} onFocus={(event) => event.currentTarget.select()} />
    </label>}
  </div>;
}
