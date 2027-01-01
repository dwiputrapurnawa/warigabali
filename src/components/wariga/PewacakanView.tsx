"use client";
import {PawetonProfiles,PawetonFields} from "./PawetonFields"
import {calculatePewacakanFromPaweton,type PawetonInput} from "@/lib/wariga/pewacakan.engine"
import {selectBirth} from "./birth-profiles"


import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/layout/preferences";
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/Tabs";
import type { BayuhContextOptions } from "@/lib/wariga/bayuh-oton";
import { calculatePewacakan } from "@/lib/wariga/pewacakan.engine";
import { useBaliToday, useSelectedBirth } from "./birth-profiles";
import { civilDate } from "./civil-date";
import { ClassicalAttributesGrid } from "./ClassicalAttributesGrid";
import { PalSriSedanaChart, PalSriSedanaHighlight } from "./PalSriSedanaChart";
import { PengiderIderCard } from "./PengiderIderCard";
import { PetemonTab } from "./PetemonTab";
import { PewacakanProfileHeader } from "./PewacakanProfileHeader";
import type { PetemonResult } from "@/lib/wariga/pewacakan.types";
import { PewacakanPrintOptions, type PrintOptions } from "./PewacakanPrintOptions";
import { PewacakanPrintReport } from "./PewacakanPrintReport";
import { printPewacakan } from "./print-pewacakan";
import { PewacakanTraditions } from "./PewacakanTraditions";
import { KalpaCard, kalpaSource } from "./KalpaCard";
import { PewacakanSymbols, WukuLintangCards } from "./WukuLintangCards";

export function PewacakanView() {
  const lang = useLanguage();
  const selectedBirth = useSelectedBirth()
  const [paweton,setPaweton]=useState<PawetonInput|null>(null)
  const birth=paweton?JSON.stringify(paweton):selectedBirth
  const [time, setTime] = useState({ birth: "", value: "" });
  const birthTime = time.birth === birth ? time.value : "";
  const today = useBaliToday();
  const [bayuhByBirth, setBayuhByBirth] = useState<Record<string, Partial<BayuhContextOptions>>>({});
  const [tab, setTab] = useState("summary");
  const [petemonFirst, setPetemonFirst] = useState<string>();
  const [petemonResult, setPetemonResult] = useState<PetemonResult | null>(null);
  const [printSelection, setPrintSelection] = useState<{ birth: string; options: PrintOptions }>();
  const printCleanup = useRef<() => void>(undefined);
  useEffect(() => () => printCleanup.current?.(), []);

  const printOptions = printSelection?.birth === birth ? printSelection.options : undefined;

  const lifeTab = useRef<HTMLButtonElement>(null);
  const bayuhContext = bayuhByBirth[birth];
  const reading = useMemo(() => today && paweton ? calculatePewacakanFromPaweton({...paweton,bayuhContext},civilDate(today)) : today && birth && birth <= today
    ? calculatePewacakan(civilDate(birth), civilDate(today), bayuhContext, birthTime) : null, [birthTime, birth, today, bayuhContext,paweton]);
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const effectiveBirth = reading?.dauh?.effectiveWarigaDateISO ?? (paweton?"":birth);
  const petemon = petemonResult && (paweton || [petemonResult.personA.dateISO, petemonResult.personB.dateISO].some(date=>date===effectiveBirth)) ? petemonResult : null;
  const tabs = [
    ["summary", t("Ringkasan", "Overview")],
    ["symbols", t("Watak & Simbol", "Character & Symbols")],
    ["life", t("Rejeki & Hidup", "Fortune & Life")],
    ["traditions", "Otonan & Bayuh"],
    ["petemon", "Petemon"],
  ];
  const empty = <p className="pewacakan-notice">{t("Masukkan tanggal lahir atau pilih profil Otonan untuk melihat bacaan.", "Enter a birth date or select an Otonan profile to see your reading.")}</p>;

  function handlePrint(options: PrintOptions) {
    if (!reading) return;
    printCleanup.current?.();
    setPrintSelection({ birth, options });
    // Wait for the report update and Radix dialog teardown before opening preview.
    const frame = window.requestAnimationFrame(() => {
      printCleanup.current = printPewacakan(options.owner, paweton?`Paweton-${reading.saptawara}-${reading.pancawara}`:birth, reading.wuku?.name ?? "Tanpa-Wuku");
    });
    printCleanup.current = () => window.cancelAnimationFrame(frame);
  }

  return <div className="wariga-view pewacakan">
    <header className="section-heading pewacakan-screen">
      <h1>Pewacakan</h1>
      <p className="section-description">{t("Kenali simbol kelahiran dalam tradisi Wariga Bali.", "Explore birth symbolism in the Balinese Wariga tradition.")}</p>
    </header>
    <div className="pewacakan-panel paweton-panel pewacakan-stack pewacakan-screen"><PawetonFields value={paweton} today={today} lang={lang} onChange={v=>{setPetemonResult(null);setPaweton(v)}} onPick={date=>{setPetemonResult(null);setTime({birth:date,value:""});selectBirth(date);setPaweton(null)}}/><PawetonProfiles value={paweton} onChange={value=>{setPetemonResult(null);setPaweton(value)}} lang={lang}/></div>
    <PewacakanProfileHeader birthTime={birthTime} onTimeChange={(value) => setTime({ birth, value })} petemon={petemon} birth={birth} today={today} reading={reading} lang={lang}
      printAction={<PewacakanPrintOptions lang={lang} hasPetemon={Boolean(petemon)} onPrint={handlePrint} />} />
    <Tabs value={tab} onValueChange={setTab} className="pewacakan-stack pewacakan-screen">
      <TabList className="pewacakan-tabs" aria-label={t("Bacaan Pewacakan", "Pewacakan readings")}>
        {tabs.map(([value, label]) => <Tab onFocus={event => {
          if (window.innerWidth < 960) event.currentTarget.scrollIntoView?.({ inline: "center", block: "nearest" });
        }} key={value} value={value} ref={value === "life" ? lifeTab : undefined}>{label}</Tab>)}
      </TabList>
      <TabPanel value="summary" className="pewacakan-stack summary-layout">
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
      <TabPanel value="symbols" className="pewacakan-stack symbols-layout">
        {reading ? <>
          <PewacakanSymbols reading={reading} lang={lang} />
          <KalpaCard reading={reading} />
        </> : empty}
      </TabPanel>
      <TabPanel value="life" className="pewacakan-stack life-layout">
        {reading ? <PalSriSedanaChart key={birth} reading={reading} lang={lang} /> : empty}
      </TabPanel>
      <TabPanel value="traditions" className="pewacakan-stack traditions-layout">
        {reading ? <PewacakanTraditions reading={reading} lang={lang}
          onContextChange={(key, checked) => setBayuhByBirth((previous) => ({
            ...previous, [birth]: { ...previous[birth], [key]: checked },
          }))} /> : empty}
      </TabPanel>
      <TabPanel value="petemon" forceMount className="pewacakan-stack" hidden={tab !== "petemon"}>
        <PetemonTab key={JSON.stringify([paweton?.saptawara,paweton?.pancawara,paweton?.wuku])} initialPair={paweton} birth={effectiveBirth} today={today} lang={lang} first={petemonFirst} setFirst={setPetemonFirst}
          result={petemonResult} setResult={setPetemonResult} />
      </TabPanel>
    </Tabs>
    <aside className="pewacakan-notice pewacakan-screen" aria-label={t("Konteks budaya", "Cultural context")}>
      {t(
        "Pewacakan disajikan untuk mengenal warisan budaya Bali dan sebagai bahan refleksi pribadi. Tafsirnya tidak menggantikan nasihat medis atau menentukan jalan hidup.",
        "Pewacakan offers a way to explore Balinese cultural heritage and reflect. Its interpretations do not replace medical advice or determine life outcomes.",
      )}
      <p lang="id">{kalpaSource}</p>
    </aside>
    {reading && printOptions && <PewacakanPrintReport reading={reading} today={today} lang={lang} options={printOptions} petemon={petemon} />}
  </div>;
}
