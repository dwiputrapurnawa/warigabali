"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { List, X } from "lucide-react";
import { useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/Tabs";
import type { WarigaDay } from "@/lib/wariga";
import { civilDate, formatDate, type Language } from "./civil-date";

import { DewasaPill } from "./DewasaPill";
import { WewaranGrid } from "./WewaranGrid";

type Props = {
  day: WarigaDay;
  lang: Language;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestoreFocus: () => void;
};

export function DayDetailDrawer({ day, lang, open, onOpenChange, onRestoreFocus }: Props) {
  const id = lang === "id";
  const [tab, setTab] = useState("summary");
  const wewaranTab = useRef<HTMLButtonElement>(null);
  const { wewaran, saka, wuku, rainan, dewasa } = day;
  const phase = saka.phase === "PENANGGAL" ? "Penanggal" : "Pangelong";
  const panels = [
    ["Wuku", wuku.name], ["Saka", saka.year], ["Sasih", saka.sasihName],
    [phase, saka.day], ["Ingkel", day.ingkel], ["Urip / Neptu", day.totalUrip],
  ] as const;

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) setTab("summary"); onOpenChange(next); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="ui-scrim" />
        <Dialog.Content className="ui-dialog wariga-drawer" data-variant="drawer"
          onCloseAutoFocus={(event) => { event.preventDefault(); onRestoreFocus(); }}>
          <div className="ui-dialog-heading">
            <Dialog.Title className="wariga-date-label">{id ? "Detail Hari" : "Day Details"}</Dialog.Title>
            <Dialog.Close asChild>
              <Button aria-label={id ? "Tutup" : "Close"}><X size={16} aria-hidden="true" /></Button>
            </Dialog.Close>
          </div>
          <div>
            <h3>{formatDate(civilDate(day.dateISO), lang, { day: "numeric", month: "long", year: "numeric" })}</h3>
            <Dialog.Description className="wariga-muted">{wewaran.saptawara.name} {wewaran.pancawara.name} {wuku.name} · WITA</Dialog.Description>
          </div>
          {rainan.length > 0 && <div className="wariga-tags">{rainan.map((event) => <Badge key={event.id} tone="terracotta">{event.name}</Badge>)}</div>}
          <Tabs value={tab} onValueChange={setTab} className="wariga-detail-tabs">
            <TabList aria-label={id ? "Bagian detail hari" : "Day detail sections"}>
              <Tab value="summary">{id ? "Ringkasan" : "Summary"}</Tab>
              <Tab value="wewaran" ref={wewaranTab}>Wewaran</Tab>
              <Tab value="dewasa">Dewasa</Tab>
            </TabList>
            <TabPanel value="summary">
              <div className="wariga-detail-section">
                <h4>Wewaran</h4>
                <WewaranGrid entries={Object.entries({ saptawara: wewaran.saptawara, pancawara: wewaran.pancawara, triwara: wewaran.triwara })} />
                <Button onClick={() => {
                  setTab("wewaran");
                  wewaranTab.current?.focus();
                }}><List size={16} aria-hidden="true" />{id ? "Lihat semua wewaran" : "View all Wewaran"}</Button>
              </div>
              <dl className="wariga-facts">{panels.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
              {saka.isNgunaratri && <Badge>Ngunaratri</Badge>}
              <div className="wariga-detail-section">
                <h4>Rainan</h4>
                {rainan.length ? <ul>{rainan.map((event) => <li key={event.id}><strong>{event.name}</strong><p className="wariga-muted">{event.description[lang]}</p></li>)}</ul>
                  : <p className="wariga-muted">{id ? "Tidak ada Rainan." : "No Rainan."}</p>}
              </div>
            </TabPanel>
            <TabPanel value="wewaran">
              <div className="wariga-detail-section">
                <h4>Urip / Neptu {day.totalUrip}</h4>
                <WewaranGrid entries={Object.entries(wewaran)} />
                <dl className="wariga-facts">
                  {Object.entries({ Jejepan: day.jejepan, "Watek Alit": day.watekAlit, "Watek Madya": day.watekMadya,
                    Lintang: day.lintang, Pancasuda: day.pancasuda, Pararasan: day.pararasan, Rakam: day.rakam })
                    .map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              </div>
            </TabPanel>
            <TabPanel value="dewasa">
              <div className="wariga-detail-section">
                <h4>Ala Ayuning Dewasa</h4>
                {dewasa.length ? <ul>{dewasa.map((rule) => (
                  <li key={rule.id}>
                    <DewasaPill type={rule.type} />
                    <strong> {rule.name}</strong><p className="wariga-muted">{rule.description[lang]}</p>
                  </li>
                ))}</ul> : <p className="wariga-muted">{id ? "Tidak ada panduan untuk hari ini." : "No guidance for this day."}</p>}
              </div>
            </TabPanel>
          </Tabs>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

