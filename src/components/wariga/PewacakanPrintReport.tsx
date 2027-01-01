import {pawetonLabel} from "./PewacakanProfileHeader"
import { PenebusanSheet } from "./Penebusan";
import { SITE_AUTHOR, SITE_AUTHOR_URL } from "@/lib/app";
import { PAL_SRI_SEDANA_SCORE_LEGEND } from "@/lib/wariga/pewacakan.datasets";
import type { PetemonResult, PewacakanResult } from "@/lib/wariga/pewacakan.types";
import { BAYUH_CONTEXT_LABELS } from "@/lib/wariga/bayuh-oton";
import { classicalAttributes } from "./ClassicalAttributesGrid";
import { civilDate, formatDate, longDate, type Language } from "./civil-date";
import type { PrintOptions } from "./PewacakanPrintOptions";

import { birthLine, ritualLines, comparisonLines, kalpaSource } from "./KalpaCard";

function PrintChart({ reading, lang }: { reading: PewacakanResult; lang: Language }) {
  const { brackets, isWrappedCycle } = reading.palSriSedana;
  const step = 704 / brackets.length;
  return <section className="print-card">
    <h2>Pal Sri Sedana</h2>
    {reading.ageYears!==null&&<p>{lang === "id" ? "Batang gelap menunjukkan rentang usia aktif." : "The dark bar marks the active age bracket."}
      {isWrappedCycle && (lang === "id" ? " Siklus telah berulang dari rentang pertama." : " The cycle has wrapped to its first bracket.")}</p>}
    <svg className="print-score-chart" viewBox="0 0 720 200" role="img" aria-label="Pal Sri Sedana">
      <line x1="8" x2="712" y1="168" y2="168" stroke="#64748B" />
      {brackets.map(({ index, minAge, maxAge, score, isCurrentAge }) => {
        const x = 8 + (index + 0.5) * step;
        const y = 168 - (score ?? 0) * 16;
        const halfWidth = step * 0.34;
        return <g key={index} data-current-age={isCurrentAge || undefined}>
          <path className="print-score-bar" d={`M ${x - halfWidth} 168 L ${x} ${Math.min(y, 166)} L ${x + halfWidth} 168 Z`} />
          <text x={x} y={y - 7}>{score ?? "—"}</text>
          <text className="print-score-age" x={x} y="186">{minAge}–{maxAge}</text>
        </g>;
      })}
    </svg>
    <ul className="print-score-legend">
      {Object.entries(PAL_SRI_SEDANA_SCORE_LEGEND).map(([score, label]) => <li key={score}><strong>{score}</strong> {label[lang]}</li>)}
    </ul>
  </section>;
}

export function PewacakanPrintReport({ reading, today, lang, options, petemon }: {
  reading: PewacakanResult;
  today: string;
  lang: Language;
  options: PrintOptions;
  petemon: PetemonResult | null;
}) {
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const missing = !reading.birthDateISO ? "— (Butuh tgl. Masehi)" : t("Data tidak tersedia", "Data unavailable");
  const date = (iso: string) => <time dateTime={iso}>{formatDate(civilDate(iso), lang, longDate)}</time>;
  const { birthDateISO, wuku, lintang, saka, baseElements, wewaran, kandaPat, palSriSedana, bayuhOton } = reading;
  const { pengiderIder, sasih } = baseElements;
  const phase = baseElements.lunarPhase === "PENANGGAL" ? "Penanggal" : "Pangelong";
  const [next, pengelukatan] = bayuhOton.recommendedDates;
  const bayuhBadge = <span className="print-report-pill" data-tone={bayuhOton.tone} lang="id">{bayuhOton.badgeLabel}</span>;
  const active = palSriSedana.brackets[palSriSedana.currentBracketIndex];
  const nextLabel = t("Otonan berikutnya", "Next Otonan");
  const footer = <footer className="print-report-footer">{t(
    "Pewacakan disajikan untuk mengenal warisan budaya Bali dan sebagai bahan refleksi pribadi. Tafsirnya tidak menggantikan nasihat medis atau menentukan jalan hidup.",
    "Pewacakan offers a way to explore Balinese cultural heritage and reflect. Its interpretations do not replace medical advice or determine life outcomes.",
  )}
    <p lang="id">{kalpaSource}</p>
    <div>© {today.slice(0, 4)} Wariga Bali · <a href={SITE_AUTHOR_URL}>{SITE_AUTHOR}</a></div>
  </footer>;

  return <article className="pewacakan-print-report hidden print:block" lang={lang} data-print-layout={options.mode}>
    <header className="print-report-header">
      <h1>Pewacakan</h1>
      {options.owner && <p className="print-report-owner">{options.owner}</p>}
      <p><strong>{t("Kelahiran", "Birth")}</strong> · {birthDateISO ? date(birthDateISO) : pawetonLabel(reading)} <span> | </span>
        <strong>{t("Dicetak", "Printed")}</strong> · {date(today)} · WITA</p>
      {reading.dauh?.dauhLabel && <p>{birthLine(reading)}</p>}
      <p>{saka ? <>Saka {saka.year} · Sasih {saka.sasihName} {saka.isNampih && <span className="print-report-pill">Nampih</span>} · {phase} {saka.day}</> : missing}</p>
    </header>

    <dl className="print-report-grid print-report-four print-identity">
      <div className="print-card"><dt>Wuku</dt><dd>{wuku?.name ?? "—"}</dd></div>
      <div className="print-card"><dt>Lintang</dt><dd>{lintang.name}</dd></div>
      <div className="print-card"><dt>Total Urip</dt><dd>{reading.uripTotal}</dd>
        <dd>{reading.saptawara} {reading.uripSaptawara} + {reading.pancawara} {reading.uripPancawara}</dd></div>
      <div className="print-card" lang="id"><dt>Pengider-ider Pancawara</dt><dd>{pengiderIder.dewa}</dd><dd>{pengiderIder.arah} · {pengiderIder.warna}</dd></div>
    </dl>

    <section className="print-pillars">
      <h2>{t("Delapan Atribut Klasik", "Eight Classical Pillars")}</h2>
      <div className="print-report-grid print-report-four">
        {classicalAttributes(reading, lang).map(({ label, name, tone, text, language }) => <section className="print-card" key={label}>
          <h3>{label}</h3>
          <p><strong>{name}</strong> <span className="print-report-pill" data-tone={tone}>{t(tone, { positif: "Positive", netral: "Neutral", waspada: "Caution" }[tone])}</span></p>
          {text && <p lang={language}>{text}</p>}
        </section>)}
      </div>
    </section>

    <div className="print-report-grid print-report-two">
      <section className="print-card" lang="id">
        {wuku ? <><h2>Ikonografi Wuku · {wuku?.name ?? "—"}</h2>
        <dl className="print-report-facts">
          {([
            ["Dewa", wuku?.dewa], ["Kayu", wuku?.kayu], ["Burung", wuku?.burung], ["Gedong", wuku?.profile.gedong],
            ["Simbol", wuku?.profile.simbol], ["Watak", wuku?.profile.watak],
            ["Pantangan", wuku?.profile.pantangan], ["Catatan Tradisi", wuku?.profile.catatanTradisi],
          ]).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl></> : <p>Ikonografi Wuku · Butuh Wuku</p>}
      </section>
      <section className="print-card">
        <h2>Palalintangan · {lintang.name}</h2>
        <p lang="id">{lintang.profile.summary}</p>
        <div className="print-report-grid print-report-two print-lintang-lists">
          <div><h3>{t("Kekuatan", "Strengths")}</h3>
            <ul lang="id">{lintang.profile.strengths.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div><h3>{t("Tantangan", "Challenges")}</h3>
            <ul lang="id">{lintang.profile.challenges.map((item) => <li key={item}>{item}</li>)}</ul></div>
        </div>
        <p><strong>{t("Gaya hubungan", "Relationship style")}</strong> · <span lang="id">{lintang.profile.relationshipStyle}</span></p>
        <ul className="print-careers" aria-label={t("Kecenderungan karier", "Career tendencies")} lang="id">
          {lintang.profile.careerTendencies.map((item) => <li key={item} className="print-report-pill">{item}</li>)}
        </ul>
      </section>
    </div>

    {options.mode === "compact" ? <>
      <div className="print-card print-report-grid print-report-two">
        <p><strong>Pal Sri Sedana</strong> · {t("Usia", "Age")} {reading.ageYears ?? "—"} · {!active || active.score === null ? missing : `${active.score}/8 · ${PAL_SRI_SEDANA_SCORE_LEGEND[active.score][lang]}`}</p>
        <p><strong>{nextLabel}</strong> · {next ? date(next.isoDate) : "Butuh Wuku"} {bayuhBadge}</p>
      </div>
      {footer}
    </> : <div className="print-report-page-two">
      <PrintChart reading={reading} lang={lang} />
      <div className="print-report-grid print-report-two">
        <section className="print-card">
          <h2>{t("Elemen Dasar", "Base Elements")}</h2>
          <dl className="print-report-facts">
            <div><dt>Saptawara</dt><dd>{baseElements.saptawara.name} · Urip {baseElements.saptawara.urip}</dd></div>
            <div><dt>Pancawara</dt><dd>{pengiderIder.name} · Urip {pengiderIder.urip} · {pengiderIder.aksaraSuci} · {pengiderIder.senjata}</dd></div>
            <div><dt>Sasih</dt><dd>{sasih ? <span lang="id">{sasih.name}{sasih.isNampih && " (Nampih)"} · {sasih.watak} · {sasih.catatanMusim}</span> : missing}</dd></div>
            <div><dt>{t("Fase Bulan", "Lunar Phase")}</dt><dd>{saka ? `${phase} ${saka.day}${saka.isPurnama ? " · Purnama" : saka.isTilem ? " · Tilem" : ""}` : missing}</dd></div>
          </dl>
        </section>
        <table className="print-card print-wewaran">
          <caption>Wewaran 1–10</caption>
          <tbody>{!wewaran && <tr><td>Butuh Wuku</td></tr>}{Object.entries(wewaran ?? {}).map(([name, item]) => <tr key={name}>
            <th scope="row">{name}</th><td>{item.name || "—"} · Urip {item.urip}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <section className="print-card">
        <h2>{t("Otonan & Indikasi Bayuh Oton", "Otonan & Bayuh Oton Indication")}</h2>
        <div lang="id">
          <p>{bayuhBadge} <strong>{bayuhOton.headline}</strong></p>
          {bayuhOton.triggers.length > 0 && <ul className="print-bayuh-triggers">
            {bayuhOton.triggers.map(({ id, title }) => <li key={id}>{title}</li>)}
          </ul>}
          {bayuhOton.contextApplied.hasNeverDoneBayuhOton && <p>{BAYUH_CONTEXT_LABELS.hasNeverDoneBayuhOton.label}</p>}
          {ritualLines(reading).map(line => <p key={line}>{line}</p>)}
        </div>
        <p><strong>{nextLabel}</strong> · {next ? date(next.isoDate) : "Butuh Wuku"} · {next && `${next.daysFromReference} ${t("hari lagi", "days away")}`}</p>
        {pengelukatan && <p><strong>Pengelukatan · {pengelukatan.label}</strong> · {date(pengelukatan.isoDate)}</p>}
        <p lang="id"><strong>Desa Kala Patra</strong> · {bayuhOton.desaKalaPatraNote}</p>
        <p><strong>{kandaPat.name}</strong> · {kandaPat.overview[lang]} {kandaPat.birthSymbols.map((symbol) => symbol[lang]).join(", ")}.</p>
        <p><a href={kandaPat.source.url}>{kandaPat.source.title}</a></p>
      </section>
      {options.includePetemon && petemon && <section className="print-card" lang="id">
        <h2>Petemon</h2>
        {comparisonLines(petemon).map(line => <p key={line}>{line}</p>)}
        <p>{petemon.personA.dateISO ? date(petemon.personA.dateISO) : "Paweton "+petemon.personA.lintangName} &amp; {petemon.personB.dateISO ? date(petemon.personB.dateISO) : "Paweton "+petemon.personB.lintangName} · <strong>{petemon.combinedUrip} Urip · {petemon.overall.label}</strong></p>
        <div className="print-report-grid print-report-three">
          {[petemon.bagi4, petemon.bagi5].map(({ divisor, remainder, entry }) => <div key={divisor}>
            <h3>Bagi {divisor}</h3><p>{entry.name} · Sisa {remainder}</p><p>{entry.shortMeaning}</p>
          </div>)}
          <div><h3>Pengider-ider Pancawara</h3><p>{petemon.pancawaraHarmony.entry.name}</p>
            <p>{petemon.pancawaraHarmony.directionPairLabel} · {petemon.pancawaraHarmony.elementPairLabel}</p></div>
        </div>
      </section>}
      {footer}
    </div>}
    {options.mode === "full" && options.includePenebusan && <PenebusanSheet data={bayuhOton.penebusan} />}
  </article>;
}
