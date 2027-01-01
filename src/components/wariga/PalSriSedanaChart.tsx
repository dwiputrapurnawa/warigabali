"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PAL_SRI_SEDANA_SCORE_LEGEND } from "@/lib/wariga/pewacakan.datasets";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import type { Language } from "./civil-date";

export function PalSriSedanaChart({ reading, lang }: { reading: PewacakanResult; lang: Language }) {
  const { brackets, currentBracketIndex, hasVerifiedData, isWrappedCycle } = reading.palSriSedana;
  const showScores = hasVerifiedData && brackets.every(({ score }) => score !== null);
  const [selected, setSelected] = useState<number>();
  const [hovered, setHovered] = useState<number>();
  const viewport = useRef<HTMLDivElement>(null);
  const activeBar = useRef<HTMLButtonElement>(null);
  const preview = brackets[hovered ?? selected ?? currentBracketIndex];
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const ageLabel = (label: string) => t(label, label.replace(/ th$/, " yr"));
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

  return <Card className="pewacakan-panel">
    <h2>Pal Sri Sedana</h2>
    <p className="wariga-muted">{t(
      `Siklus enam tahunan · Usia kini ${reading.ageYears} tahun`,
      `Six-year cycles · Current age ${reading.ageYears}`,
    )}{isWrappedCycle && t(" · Siklus berulang", " · Cycle repeats")}</p>
    {showScores ? <>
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
  </Card>;
}
