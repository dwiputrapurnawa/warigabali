"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PAL_SRI_SEDANA_SCORE_LEGEND } from "@/lib/wariga/pewacakan.datasets";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import type { Language } from "./civil-date";
import { PengiderIderCard } from "./PengiderIderCard";

type Props = { reading: PewacakanResult; lang: Language };

export function PalSriSedanaHighlight({ reading, lang, onOpen }: Props & { onOpen: () => void }) {
  const { brackets, currentBracketIndex } = reading.palSriSedana;
  const active = brackets[currentBracketIndex];
  if (!active) return <p>Isi perkiraan usia untuk menandai periode saat ini.</p>
  return <Card className="pewacakan-panel">
    <h2>Pal Sri Sedana</h2>
    <p>{lang === "id" ? "Rentang usia aktif" : "Current age bracket"} · {bracketLabel(active.label, lang)}</p>
    {active.score !== null && <div className="pewacakan-actions">
      <strong className="font-mono">{active.score}/8</strong>
      <Badge tone="gold">{PAL_SRI_SEDANA_SCORE_LEGEND[active.score][lang]}</Badge>
    </div>}
    <Button type="button" className="justify-self-start" onClick={onOpen}>{lang === "id" ? "Lihat siklus lengkap" : "View full cycle"}</Button>
  </Card>;
}

function bracketLabel(label: string, lang: Language) {
  return lang === "id" ? label : label.replace(/ th$/, " yr");
}

export function PalSriSedanaChart({ reading, lang }: Props) {
  const { brackets, currentBracketIndex, hasVerifiedData, isWrappedCycle } = reading.palSriSedana;
  const showScores = hasVerifiedData && brackets.every(({ score }) => score !== null);
  const [selected, setSelected] = useState<number>();
  const [hovered, setHovered] = useState<number>();
  const viewport = useRef<HTMLDivElement>(null);
  const activeBar = useRef<HTMLButtonElement>(null);
  const preview = brackets[hovered ?? selected ?? Math.max(0,currentBracketIndex)];
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const ageLabel = (label: string) => bracketLabel(label, lang);
  const meaning = preview?.score == null ? undefined : PAL_SRI_SEDANA_SCORE_LEGEND[preview.score][lang];

  useEffect(() => {
    const scroller = viewport.current;
    const bar = activeBar.current;
    if (!scroller || !bar) return;
    const bounds = scroller.getBoundingClientRect();
    const target = bar.getBoundingClientRect();
    if (target.left < bounds.left || target.right > bounds.right) {
      scroller.scrollLeft += target.left - bounds.left - (scroller.clientWidth - target.width) / 2;
    }
  }, [currentBracketIndex, brackets.length, showScores]);

  const periods = [
    { offset: -1, title: t("Periode Lalu", "Previous Period") },
    { offset: 0, title: t("Periode Saat Ini", "Current Period") },
    { offset: 1, title: t("Periode Berikutnya", "Next Period") },
  ];
  return <><Card className="pewacakan-panel">
    <h2>Pal Sri Sedana</h2>
    <p className="wariga-muted">{t(
      `Siklus enam tahunan · Usia kini ${reading.ageYears ?? "—"} tahun`,
      `Six-year cycles · Current age ${reading.ageYears ?? "—"}`,
    )}</p>
    {isWrappedCycle && <p className="pewacakan-notice"><Badge tone="gold">{t("Siklus berulang", "Cycle repeats")}</Badge>{" "}
      {t("Siklus utama telah berulang dari rentang usia pertama.", "The primary cycle has repeated from its first age bracket.")}</p>}
    {showScores ? <>
      <p className="wariga-muted sm:hidden">{t("Geser grafik ke kanan →", "Swipe right to explore →")}</p>
      <div className="pewacakan-chart">
        <div className="pewacakan-axis" aria-hidden>{[8, 6, 4, 2, 0].map((tick) => <span key={tick}>{tick}</span>)}</div>
        <div className="pewacakan-chart-scroll" ref={viewport}>
          <div className="pewacakan-bars" role="group" aria-label={t("Skor menurut rentang usia", "Scores by age bracket")}>
            {brackets.map(({ index, label, score, isCurrentAge }) => <button
              key={index} type="button" ref={isCurrentAge ? activeBar : undefined}
              aria-current={isCurrentAge ? "true" : undefined}
              aria-label={t(`Usia ${label}, skor ${score}`, `Age ${ageLabel(label)}, score ${score}`)}
              onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(undefined)}
              onFocus={() => setSelected(index)} onClick={() => setSelected(index)}>
              <svg viewBox="0 0 32 80" aria-hidden="true" focusable="false">
                {score === 0
                  ? <circle cx="16" cy="78" r="2" />
                  : <rect x="4" y={80 - (score ?? 0) * 10} width="24" height={(score ?? 0) * 10} rx="2" />}
              </svg>
              <span>{ageLabel(label)}</span>
            </button>)}
          </div>
        </div>
      </div>
      {preview && <p role="status">{t(
        `Usia ${preview.label} · Skor ${preview.score}/8`,
        `Age ${ageLabel(preview.label)} · Score ${preview.score}/8`,
      )}{meaning && ` · ${meaning}`}</p>}
    </> : <>
      <div className="pewacakan-notice">
        <strong>{t("Skor belum tersedia", "Scores unavailable")}</strong>
        <p>{t("Bagan skor akan tampil setelah tabel rujukan terverifikasi.", "The score chart will appear once the reference table is verified.")}</p>
      </div>
      <ol className="pewacakan-brackets" aria-label={t("Rentang usia", "Age brackets")}>
        {brackets.map(({ index, label, isCurrentAge }) => <li key={index} aria-current={isCurrentAge ? "true" : undefined}>
          {ageLabel(label)}{isCurrentAge && <span className="sr-only"> ({t("rentang usia kini", "current age bracket")})</span>}
        </li>)}
      </ol>
    </>}
  </Card>
    <Card className="pewacakan-panel">
      <h2>{t("Legenda skor", "Score legend")}</h2>
      <dl className="pewacakan-legend">
        {Object.entries(PAL_SRI_SEDANA_SCORE_LEGEND).map(([score, meaning]) => <div key={score}>
          <dt className="font-mono">{score}</dt><dd>{meaning[lang]}</dd>
        </div>)}
      </dl>
    </Card>
    <div className="pewacakan-trio">
      {currentBracketIndex >= 0 && periods.map(({ offset, title }) => {
        const index = currentBracketIndex + offset;
        const period = index < 0 && !isWrappedCycle ? undefined : brackets[(index + brackets.length) % brackets.length];
        const nextCycle = index >= brackets.length || index < 0;
        return <Card key={offset} className="pewacakan-panel">
          <h3>{title}</h3>
          {period ? <>
            <p>{ageLabel(period.label)} {nextCycle && <Badge>{t("Batas siklus", "Cycle boundary")}</Badge>}</p>
            {period.score !== null && <p><strong className="font-mono">{period.score}/8</strong> · {PAL_SRI_SEDANA_SCORE_LEGEND[period.score][lang]}</p>}
          </> : <p>{t("Belum ada periode sebelumnya.", "There is no previous period yet.")}</p>}
        </Card>;
      })}
    </div>
    <div className="pewacakan-pair">
      <Card className="pewacakan-panel">
        <h2>{t("Kecenderungan karier", "Career tendencies")}</h2>
        <ul className="pewacakan-actions" lang="id">
          {reading.lintang.profile.careerTendencies.map((name) => <li key={name}><Badge>{name}</Badge></li>)}
        </ul>
      </Card>
      <PengiderIderCard entry={reading.baseElements.pengiderIder} lang={lang} heading={t("Keselarasan arah", "Directional harmony")} />
    </div>
  </>;
}
