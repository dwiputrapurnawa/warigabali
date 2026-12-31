"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/layout/preferences";
import { Badge } from "@/components/ui/Badge";
import { getPawukon, getRainan, getSaka, getWarigaForDate } from "@/lib/wariga";
import { PAWUKON_LENGTH } from "@/lib/wariga/pawukon";
import { WUKU } from "@/lib/wariga/constants";
import { addDays, civilDate, formatDate, longDate, todayInBali } from "./civil-date";
import { DewasaPill } from "./DewasaPill";
import { LunarPhaseGraphic } from "./LunarPhaseGraphic";
import { WewaranGrid } from "./WewaranGrid";

function nextMajorRainan(today: Date) {
  for (let days = 1; days <= PAWUKON_LENGTH; days++) {
    const date = addDays(today, days);
    if (date.getUTCFullYear() > 9999) break;
    const major = getRainan(getPawukon(date), getSaka(date)).find((event) => event.importance === "MAJOR");
    if (major) return { name: major.name, days };
  }
}

export function TodayDashboard({ initialToday }: { initialToday: string }) {
  const lang = useLanguage();
  const id = lang === "id";
  const [today, setToday] = useState(initialToday);

  useEffect(() => {
    const timer = window.setInterval(() => setToday(todayInBali()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const { day, next } = useMemo(() => {
    const date = civilDate(today);
    const day = getWarigaForDate(date);
    return { day, next: day.rainan.length ? undefined : nextMajorRainan(date) };
  }, [today]);

  const { wewaran, wuku, saka, rainan, dewasa, totalUrip } = day;
  const ayu = dewasa.filter((rule) => rule.type === "AYU").length;
  const ala = dewasa.length - ayu;

  return (
    <>
      <div className="dashboard-overview">
        <section className="ui-card dashboard-hero" data-rainan={rainan.length > 0} aria-labelledby="dashboard-wuku">
          <div className="dashboard-hero-row">
            <div className="dashboard-date">
              <time className="wariga-date-label" dateTime={today}>{formatDate(civilDate(today), lang, longDate)}</time>
              <h2 id="dashboard-wuku">Wuku {wuku.name}</h2>
              <p>{wewaran.saptawara.name} {wewaran.pancawara.name}</p>
              <div className="wariga-tags">
                {rainan.map((event) => <Badge key={event.id} tone="terracotta">{event.name}</Badge>)}
                {next && (
                  <Badge tone="terracotta">
                    {next.name} · {id ? `${next.days} hari lagi` : `in ${next.days} ${next.days === 1 ? "day" : "days"}`}
                  </Badge>
                )}
              </div>
            </div>
            <div className="dashboard-cycle">
              <p className="wariga-date-label">{id ? "Siklus Pawukon" : "Pawukon cycle"}</p>
              <p className="dashboard-cycle-value">{wuku.index + 1} / {WUKU.length}</p>
              <div className="dashboard-cycle-dots" aria-hidden="true">
                {WUKU.map(({ index }) => <i key={index} data-position={index === wuku.index ? "current" : index < wuku.index ? "past" : "future"} />)}
              </div>
              <p className="dashboard-cycle-length">{id ? `Satu siklus · ${PAWUKON_LENGTH} hari` : `One cycle · ${PAWUKON_LENGTH} days`}</p>
            </div>
          </div>
          <LunarPhaseGraphic saka={saka} />
        </section>
        <section className="ui-card dashboard-dewasa" aria-labelledby="dashboard-dewasa">
          <h2 id="dashboard-dewasa">Ala Ayuning Dewasa</h2>
          {dewasa.length > 0 && <div className="wariga-tags">
            {ayu > 0 && <DewasaPill type="AYU" count={ayu} />}
            {ala > 0 && <DewasaPill type="ALA" count={ala} />}
          </div>}
          {dewasa.length ? (
            <ul className="dashboard-guidance">
              {dewasa.map((rule) => (
                <li key={rule.id}>
                  <span>{rule.type === "AYU" ? "Ayu" : "Ala"} · </span>
                  <strong>{rule.name}</strong>
                  <p className="wariga-muted">{rule.description[lang]}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="wariga-muted">{id ? "Tidak ada panduan Dewasa untuk hari ini." : "No Dewasa guidance for today."}</p>
          )}
          <Link className="ui-button" href="/dewasa-ayu" prefetch={false}>
            <ArrowRight size={16} aria-hidden="true" />{id ? "Lihat Dewasa Ayu" : "View Dewasa Ayu"}
          </Link>
        </section>
      </div>
      <section className="dashboard-wewaran" aria-labelledby="dashboard-wewaran">
        <div className="dashboard-wewaran-heading">
          <h2 id="dashboard-wewaran">Wewaran</h2>
          <Badge className="dashboard-total-urip">Urip {totalUrip}</Badge>
        </div>
        <WewaranGrid entries={Object.entries(wewaran)} />
      </section>
    </>
  );
}
