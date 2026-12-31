"use client";

import { CalendarDays, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useLanguage } from "@/components/layout/preferences";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getPawukon, getRainan, getSaka, type RainanItem } from "@/lib/wariga";
import { addDays, civilDate, civilISO, daysBetween, firstSupportedDate, formatDate, longDate, todayInBali, type Language } from "./civil-date";
import { MonthControls } from "./MonthControls";

const filters = [
  { key: "all", id: "Semua", en: "All" },
  { key: "major", id: "Hari raya", en: "Major Rahina" },
  { key: "purnama", id: "Purnama", en: "Purnama" },
  { key: "tilem", id: "Tilem", en: "Tilem" },
  { key: "tumpek", id: "Tumpek", en: "Tumpek" },
  { key: "kajeng-kliwon", id: "Kajeng Kliwon", en: "Kajeng Kliwon" },
] as const;
type Filter = (typeof filters)[number]["key"];

function category(event: RainanItem): Exclude<Filter, "all"> | "regular" {
  if (event.importance === "MAJOR") return "major";
  if (event.id.startsWith("tumpek-")) return "tumpek";
  if (event.id === "purnama" || event.id === "tilem" || event.id === "kajeng-kliwon") return event.id;
  return "regular";
}

function eventsOn(date: Date) {
  const pawukon = getPawukon(date);
  const saka = getSaka(date);
  const { wewaran, wuku, dateISO } = pawukon;
  const pawukonLabel = `${wewaran.saptawara.name} ${wewaran.pancawara.name} ${wuku.name}`;
  const lunarLabel = `${saka.phase === "PENANGGAL" ? "Penanggal" : "Pangelong"} ${saka.day} · Sasih ${saka.sasihName} · Saka ${saka.year}`;

  return getRainan(pawukon, saka).map((event) => ({
    event, dateISO, key: `${dateISO}/${event.id}`, category: category(event),
    detail: ["purnama", "tilem", "nyepi"].includes(event.id) ? lunarLabel : pawukonLabel,
  }));
}

type Occurrence = ReturnType<typeof eventsOn>[number];

function countdown(days: number, lang: Language) {
  if (days < 0) return null;
  if (lang === "id") return days === 0 ? "Hari ini" : `${days} hari lagi`;
  return days === 0 ? "Today" : `In ${days} ${days === 1 ? "day" : "days"}`;
}

function CategoryBadge({ occurrence, lang }: { occurrence: Occurrence; lang: Language }) {
  const label = filters.find((filter) => filter.key === occurrence.category)?.[lang] ?? "Rainan";
  const lunar = occurrence.category === "purnama" || occurrence.category === "tilem";
  return <Badge tone={lunar ? "gold" : "terracotta"}>{label}</Badge>;
}

export function RainanExplorer({ initialToday }: { initialToday: string }) {
  const lang = useLanguage();
  const id = lang === "id";
  const [today, setToday] = useState(initialToday);
  const [period, setPeriod] = useState(() => ({
    year: Number(initialToday.slice(0, 4)), month: (Number(initialToday.slice(5, 7)) - 1) as number | null,
  }));
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedKey, setSelectedKey] = useState<string>();
  const preview = useRef<HTMLElement>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const timer = window.setInterval(() => setToday(todayInBali()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const { year, month } = period;
  const occurrences = useMemo(() => {
    const start = new Date(Date.UTC(year, month ?? 0, 1));
    const end = new Date(Date.UTC(year, month === null ? 12 : month + 1, 1));
    const result: Occurrence[] = [];
    for (let date = start; date < end; date = addDays(date, 1)) {
      if (civilISO(date) >= firstSupportedDate) result.push(...eventsOn(date));
    }
    return result;
  }, [year, month]);

  const results = occurrences.filter((item) => filter === "all" || filter === item.category);
  const selected = results.find((item) => item.key === selectedKey)
    ?? results.find((item) => item.dateISO >= today) ?? results[0];

  const next = useMemo(() => {
    const start = civilDate(today);
    for (let offset = 0; offset < 366; offset++) {
      const date = addDays(start, offset);
      if (date.getUTCFullYear() > 9999) break;
      const match = eventsOn(date).find((item) => filter === "all" || item.category === filter);
      if (match) return match;
    }
    return undefined;
  }, [today, filter]);

  function browse(year: number, month: number | null) {
    startTransition(() => {
      setPeriod({ year, month });
      setSelectedKey(undefined);
    });
  }

  return (
    <div className="wariga-rainan">
      <MonthControls year={year} month={month} lang={lang} allowWholeYear onChange={browse} onToday={() => {
        const current = todayInBali();
        setToday(current);
        const date = civilDate(current);
        browse(date.getUTCFullYear(), date.getUTCMonth());
      }} />
      <div className="wariga-rainan-tools">
        <div className="wariga-tags" role="group" aria-label={id ? "Kategori Rainan" : "Rainan categories"}>
          {filters.map((option) => (
            <Button className="wariga-filter" key={option.key} aria-pressed={filter === option.key}
              onClick={() => { setFilter(option.key); setSelectedKey(undefined); }}>
              {option[lang]}
            </Button>
          ))}
        </div>
        {next && (
          <p className="wariga-next" aria-live="polite">
            <strong>{id ? "Rainan berikutnya" : "Next Rainan"}</strong>
            <span>{next.event.name} · {countdown(daysBetween(today, next.dateISO), lang)}</span>
          </p>
        )}
      </div>
      <div className="wariga-rainan-layout wariga-enter" key={`${year}/${month}`}>
        <ul className="wariga-event-list" aria-label={id ? "Daftar Rainan" : "Rainan results"}>
          {results.map((item) => {
            const remaining = countdown(daysBetween(today, item.dateISO), lang);
            return (
              <li key={item.key}>
                <button type="button" className="ui-card wariga-event" aria-pressed={selected?.key === item.key}
                  onClick={() => {
                    setSelectedKey(item.key);
                    if (window.matchMedia?.("(max-width: 959px)").matches) preview.current?.focus();
                  }}>
                  <span>
                    <time className="wariga-date-label" dateTime={item.dateISO}>
                      {formatDate(civilDate(item.dateISO), lang, { day: "numeric", month: "short", year: "numeric" })}
                    </time>
                    <strong className="wariga-event-name">{item.event.name}</strong>
                    <span className="wariga-muted">{item.detail}</span>
                  </span>
                  <span className="wariga-event-meta">
                    <CategoryBadge occurrence={item} lang={lang} />
                    {remaining && <span className="wariga-countdown">{remaining}</span>}
                  </span>
                  <ChevronRight className="wariga-event-chevron" size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
        {selected && (
          <section className="ui-card wariga-summary wariga-event-preview" ref={preview} tabIndex={-1} aria-label={id ? "Rainan terpilih" : "Selected Rainan"}>
            <CategoryBadge occurrence={selected} lang={lang} />
            <h2>{selected.event.name}</h2>
            <p className="wariga-muted">{formatDate(civilDate(selected.dateISO), lang, longDate)} · {selected.detail}</p>
            <p>{selected.event.description[lang]}</p>
            {countdown(daysBetween(today, selected.dateISO), lang) && (
              <p className="wariga-countdown">{countdown(daysBetween(today, selected.dateISO), lang)}</p>
            )}
            <Link className="ui-button" data-variant="primary" href={`/calendar?date=${selected.dateISO}`}>
              <CalendarDays size={16} aria-hidden="true" />{id ? "Buka di kalender" : "Open in calendar"}
            </Link>
          </section>
        )}
      </div>
      {results.length === 0 && <p className="ui-card wariga-muted" role="status">{id ? "Tidak ada Rainan untuk kategori dan periode ini." : "No Rainan in this category and period."}</p>}
    </div>
  );
}

