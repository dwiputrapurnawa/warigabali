"use client";

import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDate, type Language } from "./civil-date";

type Props = {
  year: number;
  month: number | null;
  lang: Language;
  onChange: (year: number, month: number | null) => void;
  onToday: () => void;
  allowWholeYear?: boolean;
};

export function MonthControls({ year, month, lang, onChange, onToday, allowWholeYear }: Props) {
  const [open, setOpen] = useState(false);
  const periodId = useId();
  const id = lang === "id";
  const label = month === null ? String(year) : formatDate(new Date(Date.UTC(year, month, 1)), lang, { month: "long", year: "numeric" });

  function step(offset: number) {
    if (month === null) {
      onChange(year + offset, null);
    } else {
      const date = new Date(Date.UTC(year, month + offset, 1));
      onChange(date.getUTCFullYear(), date.getUTCMonth());
    }
  }

  return (
    <div className="wariga-period-controls">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button className="wariga-period-title" type="button">
            {label}<ChevronDown size={16} aria-hidden="true" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content className="wariga-period-popover ui-card" align="start" sideOffset={6}
            aria-label={id ? "Pilih periode" : "Choose a period"}>
            <form onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              const nextMonth = values.get("month");
              onChange(Number(values.get("year")), nextMonth === "all" ? null : Number(nextMonth));
              setOpen(false);
            }}>
              <div className="ui-field">
                <label htmlFor={`${periodId}-month`}>{id ? "Bulan" : "Month"}</label>
                <select id={`${periodId}-month`} className="ui-input" name="month" defaultValue={month ?? "all"}>
                  {allowWholeYear && <option value="all">{id ? "Sepanjang tahun" : "Whole year"}</option>}
                  {Array.from({ length: 12 }, (_, index) => (
                    <option key={index} value={index}>{formatDate(new Date(Date.UTC(2024, index, 1)), lang, { month: "long" })}</option>
                  ))}
                </select>
              </div>
              <div className="ui-field">
                <label htmlFor={`${periodId}-year`}>{id ? "Tahun" : "Year"}</label>
                <input id={`${periodId}-year`} className="ui-input" name="year" type="number" min={2000} max={9999} required defaultValue={year} />
              </div>
              <Button type="submit" variant="primary">{id ? "Tampilkan" : "Show"}</Button>
            </form>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      <div className="wariga-period-actions">
        <Button onClick={onToday}>
          <span className="wariga-today-desktop">{id ? "Ke hari ini" : "Jump to Today"}</span>
          <span className="wariga-today-mobile">{id ? "Hari ini" : "Today"}</span>
        </Button>
        <Button onClick={() => step(-1)} disabled={year === 2000 && (month === null || month === 0)}
          aria-label={month === null ? (id ? "Tahun sebelumnya" : "Previous year") : (id ? "Bulan sebelumnya" : "Previous month")}>
          <ChevronLeft size={16} aria-hidden="true" />
        </Button>
        <Button onClick={() => step(1)} disabled={year === 9999 && (month === null || month === 11)}
          aria-label={month === null ? (id ? "Tahun berikutnya" : "Next year") : (id ? "Bulan berikutnya" : "Next month")}>
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
