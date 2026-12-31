"use client";

import { CalendarDays, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useLanguage } from "@/components/layout/preferences";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { maxDewasaSearchDays, searchDewasa } from "@/lib/wariga/dewasa";
import type { DewasaCategory } from "@/lib/wariga/types";
import { addDays, civilDate, civilISO, firstSupportedDate, formatDate, formatDayFirst } from "./civil-date";

const categoryLabels = {
  DEWA_YADNYA: { id: "Dewa Yadnya", en: "Dewa Yadnya" },
  MANUSA_YADNYA: { id: "Manusa Yadnya", en: "Manusa Yadnya" },
  PITRA_YADNYA: { id: "Pitra Yadnya", en: "Pitra Yadnya" },
  RSI_YADNYA: { id: "Rsi Yadnya", en: "Rsi Yadnya" },
  BHUTA_YADNYA: { id: "Bhuta Yadnya", en: "Bhuta Yadnya" },
  AGRICULTURE: { id: "Pertanian", en: "Agriculture" },
  CONSTRUCTION: { id: "Pembangunan", en: "Construction" },
  BUSINESS: { id: "Usaha / Perjalanan", en: "Business / Travel" },
} satisfies Record<DewasaCategory, { id: string; en: string }>;

const categories = Object.keys(categoryLabels) as DewasaCategory[];
const statuses = {
  recommended: { id: "Disarankan", en: "Recommended", tone: "palm" },
  caution: { id: "Perlu pertimbangan", en: "Caution", tone: "gold" },
  avoid: { id: "Hindari", en: "Avoid", tone: "terracotta" },
} as const;

const messages = {
  "invalid-date": { id: "Masukkan dua tanggal yang valid mulai 6 Januari 2000.", en: "Enter two valid dates on or after 6 January 2000." },
  "reversed-range": { id: "Tanggal akhir harus sama dengan atau setelah tanggal awal.", en: "The end date must be on or after the start date." },
  "range-too-long": { id: `Pilih rentang hingga ${maxDewasaSearchDays} hari.`, en: `Choose a range of up to ${maxDewasaSearchDays} days.` },
};

const dateStyle = { day: "numeric", month: "short", year: "numeric" } as const;

export function DewasaFinder({ initialToday }: { initialToday: string }) {
  const lang = useLanguage();
  const id = lang === "id";
  const defaultRange = { from: initialToday, to: civilISO(addDays(civilDate(initialToday), 29)) };
  const [category, setCategory] = useState<DewasaCategory>();
  const [range, setRange] = useState(defaultRange);
  const [draft, setDraft] = useState(defaultRange);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<keyof typeof messages>();
  const { results = [] } = useMemo(() => searchDewasa(range.from, range.to, category), [range, category]);
  const fromLabel = formatDate(civilDate(range.from), lang, dateStyle);
  const toLabel = formatDate(civilDate(range.to), lang, dateStyle);
  const rangeLabel = range.from === range.to ? fromLabel : `${fromLabel} – ${toLabel}`;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = searchDewasa(draft.from, draft.to, category);
    setError(next.error);
    if (!next.error) {
      setRange(draft);
      setEditing(false);
    }
  }

  return (
    <section className="dewasa-finder" aria-labelledby="dewasa-results">
      <Card className="dewasa-criteria">
        <form onSubmit={submit} noValidate>
          <fieldset>
            <legend>{id ? "Kategori" : "Category"}</legend>
            <div className="dewasa-chips">
              <Button aria-pressed={category === undefined} onClick={() => setCategory(undefined)}>{id ? "Semua" : "All"}</Button>
              {categories.map((value) => (
                <Button key={value} aria-pressed={category === value} onClick={() => setCategory(value)}>
                  {categoryLabels[value][lang]}
                </Button>
              ))}
            </div>
          </fieldset>
          <div className="dewasa-range">
            <Button onClick={() => {
              setDraft(defaultRange);
              setRange(defaultRange);
              setError(undefined);
              setEditing(false);
            }}>
              <CalendarDays size={16} aria-hidden="true" /> {id ? "30 hari ke depan" : "Next 30 days"}
            </Button>
            <Button aria-expanded={editing} aria-controls="dewasa-dates" onClick={() => {
              setDraft(range);
              setError(undefined);
              setEditing(!editing);
            }}>{id ? "Ubah tanggal" : "Change dates"}</Button>
            {editing && (
              <Button type="submit" variant="primary"><Search size={16} aria-hidden="true" /> {id ? "Cari" : "Search"}</Button>
            )}
          </div>
          <div id="dewasa-dates" className="dewasa-range" hidden={!editing}>
            <DatePicker label={id ? "Tanggal awal" : "Start date"} min={firstSupportedDate} value={draft.from}
              lang={id ? "id-ID" : "en-GB"} displayValue={formatDayFirst(draft.from)}
              onChange={(event) => { setDraft({ ...draft, from: event.target.value }); setError(undefined); }}
              aria-invalid={Boolean(error)} aria-describedby={error ? "dewasa-error" : undefined} />
            <DatePicker label={id ? "Tanggal akhir" : "End date"} min={firstSupportedDate} value={draft.to}
              lang={id ? "id-ID" : "en-GB"} displayValue={formatDayFirst(draft.to)}
              onChange={(event) => { setDraft({ ...draft, to: event.target.value }); setError(undefined); }}
              aria-invalid={Boolean(error)} aria-describedby={error ? "dewasa-error" : undefined} />
          </div>
          {error && <p id="dewasa-error" role="alert">{messages[error][lang]}</p>}
        </form>
      </Card>

      <div className="dewasa-result-header">
        <h2 id="dewasa-results">{id ? "Hasil pencarian" : "Search results"}</h2>
        <p role="status">{results.length} {id ? "tanggal" : results.length === 1 ? "date" : "dates"} · {rangeLabel}</p>
      </div>
      {results.length === 0 && <p>{id ? "Tidak ada aturan yang cocok dalam rentang ini." : "No rules match this date range."}</p>}
      <div className="dewasa-results">
        {results.map(({ dateISO, status, matches }) => (
          <Card key={dateISO} className="dewasa-result">
            <article>
              <header>
                <h3><time dateTime={dateISO}>{formatDate(civilDate(dateISO), lang, dateStyle)}</time></h3>
                <Badge tone={statuses[status].tone}>{statuses[status][lang]}</Badge>
              </header>
              <ul>
                {matches.map((rule) => (
                  <li key={rule.id}>
                    <h4>{rule.name} <Badge tone={rule.type === "AYU" ? "palm" : "terracotta"}>{rule.type === "AYU" ? "Ayu" : "Ala"}</Badge></h4>
                    <p>{rule.description[lang]}</p>
                    <p>{rule.conditions.map(({ phase, day, ...fields }) => [
                      ...Object.entries(fields).map(([key, value]) => `${key === "wuku" ? "Wuku " : ""}${value}`),
                      phase ? `${phase === "PENANGGAL" ? "Penanggal" : "Pangelong"} ${day}` : day,
                    ].filter(Boolean).join(" · ")).join(" / ")}</p>
                    {category === undefined && <p>{rule.categories.map((value) => categoryLabels[value][lang]).join(", ")}</p>}
                  </li>
                ))}
              </ul>
              <Link prefetch={false} href={`/calendar?date=${dateISO}`} aria-label={`${id ? "Buka di kalender" : "Open in calendar"} · ${dateISO}`}>
                {id ? "Buka di kalender" : "Open in calendar"}
              </Link>
            </article>
          </Card>
        ))}
      </div>
    </section>
  );
}
