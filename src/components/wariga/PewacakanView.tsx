"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/components/layout/preferences";
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/Tabs";
import { calculatePewacakan } from "@/lib/wariga/pewacakan.engine";
import { useBaliToday, useSelectedBirth } from "./birth-profiles";
import { civilDate } from "./civil-date";
import { ClassicalAttributesGrid } from "./ClassicalAttributesGrid";
import { PalSriSedanaChart, PalSriSedanaHighlight } from "./PalSriSedanaChart";
import { PengiderIderCard } from "./PengiderIderCard";
import { PetemonTab } from "./PetemonTab";
import { PewacakanProfileHeader } from "./PewacakanProfileHeader";
import { PewacakanTraditions } from "./PewacakanTraditions";
import { PewacakanSymbols, WukuLintangCards } from "./WukuLintangCards";

export function PewacakanView() {
  const lang = useLanguage();
  const birth = useSelectedBirth();
  const today = useBaliToday();
  const [tab, setTab] = useState("summary");
  const lifeTab = useRef<HTMLButtonElement>(null);
  const reading = today && birth && birth <= today ? calculatePewacakan(civilDate(birth), civilDate(today)) : null;
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const tabs = [
    ["summary", t("Ringkasan", "Overview")],
    ["symbols", t("Watak & Simbol", "Character & Symbols")],
    ["life", t("Rejeki & Hidup", "Fortune & Life")],
    ["traditions", t("Otonan & Tradisi", "Otonan & Traditions")],
    ["petemon", "Petemon"],
  ];
  const empty = <p className="pewacakan-notice">{t("Masukkan tanggal lahir atau pilih profil Otonan untuk melihat bacaan.", "Enter a birth date or select an Otonan profile to see your reading.")}</p>;

  return <div className="wariga-view pewacakan">
    <header className="section-heading">
      <h1>Pewacakan</h1>
      <p className="section-description">{t("Kenali simbol kelahiran dalam tradisi Wariga Bali.", "Explore birth symbolism in the Balinese Wariga tradition.")}</p>
    </header>
    <PewacakanProfileHeader birth={birth} today={today} reading={reading} lang={lang} />
    <Tabs value={tab} onValueChange={setTab} className="pewacakan-stack">
      <TabList className="pewacakan-tabs" aria-label={t("Bacaan Pewacakan", "Pewacakan readings")}>
        {tabs.map(([value, label]) => <Tab key={value} value={value} ref={value === "life" ? lifeTab : undefined}>{label}</Tab>)}
      </TabList>
      <TabPanel value="summary" className="pewacakan-stack">
        {reading ? <>
          <WukuLintangCards reading={reading} lang={lang} />
          <PengiderIderCard entry={reading.baseElements.pengiderIder} lang={lang} />
          <ClassicalAttributesGrid reading={reading} lang={lang} />
          <PalSriSedanaHighlight reading={reading} lang={lang} onOpen={() => {
            setTab("life");
            lifeTab.current?.focus();
          }} />
        </> : empty}
      </TabPanel>
      <TabPanel value="symbols" className="pewacakan-stack">
        {reading ? <PewacakanSymbols reading={reading} lang={lang} /> : empty}
      </TabPanel>
      <TabPanel value="life" className="pewacakan-stack">
        {reading ? <PalSriSedanaChart key={birth} reading={reading} lang={lang} /> : empty}
      </TabPanel>
      <TabPanel value="traditions" className="pewacakan-stack">
        {reading ? <PewacakanTraditions reading={reading} today={today} lang={lang} /> : empty}
      </TabPanel>
      <TabPanel value="petemon" forceMount className="pewacakan-stack" hidden={tab !== "petemon"}>
        <PetemonTab today={today} lang={lang} />
      </TabPanel>
    </Tabs>
    <aside className="pewacakan-notice" aria-label={t("Konteks budaya", "Cultural context")}>
      {t(
        "Pewacakan disajikan untuk mengenal warisan budaya Bali dan sebagai bahan refleksi pribadi. Tafsirnya tidak menggantikan nasihat medis atau menentukan jalan hidup.",
        "Pewacakan offers a way to explore Balinese cultural heritage and reflect. Its interpretations do not replace medical advice or determine life outcomes.",
      )}
    </aside>
  </div>;
}
