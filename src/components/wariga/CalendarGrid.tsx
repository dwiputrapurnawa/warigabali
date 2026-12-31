"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useLanguage } from "@/components/layout/preferences";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getPawukon, getRainan, getSaka, getWarigaForDate } from "@/lib/wariga";
import type { WarigaDay } from "@/lib/wariga";
import { addDays, civilDate, civilISO, firstSupportedDate, formatDate, longDate, supportedDate, todayInBali } from "./civil-date";
import { DayDetailDrawer } from "./DayDetailDrawer";
import { MonthControls } from "./MonthControls";

const weekdayLabels = {
  id: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

function monthCells(period: string) {
  const first = civilDate(`${period}-01`);
  const offset = first.getUTCDay();
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, index) => {
    const date = addDays(first, index - offset);
    const dateISO = civilISO(date);
    if (!supportedDate(dateISO)) return { date, dateISO, day: null };
    const pawukon = getPawukon(date);
    const saka = getSaka(date);
    const day = { ...pawukon, saka, rainan: getRainan(pawukon, saka) };
    return { date, dateISO, day };
  });
}

export function CalendarGrid({ initialToday, initialDate }: { initialToday: string; initialDate?: string }) {
  const lang = useLanguage();
  const id = lang === "id";
  const [today, setToday] = useState(initialToday);
  const [selected, setSelected] = useState(initialDate ?? initialToday);
  const [period, setPeriod] = useState((initialDate ?? initialToday).slice(0, 7));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [, startTransition] = useTransition();
  const trigger = useRef<HTMLButtonElement>(null);
  const summaryTrigger = useRef<HTMLButtonElement>(null);
  const first = civilDate(`${period}-01`);
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();

  useEffect(() => {
    const timer = window.setInterval(() => setToday(todayInBali()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const cells = useMemo(() => monthCells(period), [period]);

  const details = useMemo(() => getWarigaForDate(civilDate(selected)), [selected]);

  function openDetail(day: Pick<WarigaDay, "dateISO">, opener: HTMLButtonElement) {
    trigger.current = opener;
    setSelected(day.dateISO);
    setDrawerOpen(true);
  }

  function browse(nextYear: number, nextMonth: number | null) {
    const next = civilISO(new Date(Date.UTC(nextYear, nextMonth ?? 0, 1)));
    startTransition(() => {
      setPeriod(next.slice(0, 7));
      setSelected(today.startsWith(next.slice(0, 7)) ? today : next < firstSupportedDate ? firstSupportedDate : next);
    });
  }

  function jumpToToday() {
    const current = todayInBali();
    setToday(current);
    startTransition(() => {
      setPeriod(current.slice(0, 7));
      setSelected(current);
    });
  }

  const { wuku, wewaran, rainan } = details;
  return (
    <div className="wariga-calendar-layout">
      <div className="wariga-calendar-main">
        <MonthControls year={year} month={month} lang={lang} onChange={browse} onToday={jumpToToday} />
        <div className="wariga-calendar" role="group" aria-label={formatDate(first, lang, { month: "long", year: "numeric" })}>
          <div className="wariga-weekdays" aria-hidden="true">
            {weekdayLabels[lang].map((label) => <span key={label}>{label}</span>)}
          </div>
          <div className="wariga-days wariga-enter" key={period}>
            {cells.map(({ date, dateISO, day }) => {
              const outside = date.getUTCMonth() !== month;
              if (!day) return <span key={date.toISOString()} className="wariga-day" data-outside="true" aria-hidden="true">{date.getUTCDate()}</span>;
              const major = day.rainan.some((event) => event.importance === "MAJOR");
              const kajeng = day.rainan.some((event) => event.id === "kajeng-kliwon");
              const other = day.rainan.some((event) => !["purnama", "tilem", "kajeng-kliwon"].includes(event.id));
              const sunday = date.getUTCDay() === 0;
              const pancawara = day.wewaran.pancawara.name;
              const dateDetails = [formatDate(date, lang, longDate), ...(outside ? [pancawara] : []),
                ...(!sunday ? [`Wuku ${day.wuku.name}`] : []), ...day.rainan.map((event) => event.name)].join(" · ");
              return (
                <button key={dateISO} type="button" className="wariga-day" data-outside={outside} data-major={major}
                  aria-current={today === dateISO ? "date" : undefined} aria-pressed={selected === dateISO}
                  aria-haspopup="dialog" onClick={(event) => openDetail(day, event.currentTarget)}>
                  <span className="wariga-day-number">
                    {date.getUTCDate()}
                    <span className="wariga-markers" aria-hidden="true">
                      {day.saka.isPurnama && <i data-marker="purnama" />}
                      {day.saka.isTilem && <i data-marker="tilem" />}
                      {kajeng && <i data-marker="kajeng" />}
                      {other && <i data-marker="rainan" />}
                    </span>
                  </span>
                  {!outside && <>{" "}<span className="wariga-pancawara">{pancawara}</span></>}
                  {sunday && <>{" "}<span className="wariga-wuku">{day.wuku.name}</span></>}
                  <span className="sr-only"> · {dateDetails}</span>
                </button>
              );
            })}
          </div>
        </div>
        <ul className="wariga-legend" aria-label={id ? "Legenda kalender" : "Calendar legend"}>
          {([["rainan", "Rainan"], ["purnama", "Purnama"], ["tilem", "Tilem"], ["kajeng", "Kajeng Kliwon"]] as const).map(([marker, label]) => (
            <li key={marker} className="ui-badge"><i data-marker={marker} aria-hidden="true" />{label}</li>
          ))}
        </ul>
      </div>
      <section className="ui-card wariga-summary" data-rainan={rainan.length > 0} aria-label={id ? "Hari terpilih" : "Selected day"}>
        <div>
          <p className="wariga-date-label">{formatDate(civilDate(selected), lang, longDate)}</p>
          <h2>{rainan[0]?.name ?? `Wuku ${wuku.name}`}</h2>
          <p className="wariga-muted">{wewaran.saptawara.name} {wewaran.pancawara.name} · Wuku {wuku.name}</p>
        </div>
        <div className="wariga-summary-extra">
          {rainan.length > 0 && <Badge tone="terracotta">Rainan</Badge>}
          <p className="wariga-muted">{id ? "Buka rincian untuk melihat wewaran, urip, dan dewasa pada hari yang dipilih." : "Open the details to see the selected day’s Wewaran, Urip, and Dewasa."}</p>
          <p className="wariga-date-label">{id ? "Siklus" : "Cycle"}</p>
          <p>Pawukon · Wuku {wuku.index + 1}</p>
        </div>
        <Button ref={summaryTrigger} aria-haspopup="dialog" variant="primary" onClick={(event) => openDetail(details, event.currentTarget)}>
          <ArrowRight size={16} aria-hidden="true" />{id ? "Detail hari" : "Day details"}
        </Button>
      </section>
      <DayDetailDrawer day={details} lang={lang} open={drawerOpen} onOpenChange={setDrawerOpen}
        onRestoreFocus={() => (trigger.current?.isConnected ? trigger.current : summaryTrigger.current)?.focus()} />
    </div>
  );
}


