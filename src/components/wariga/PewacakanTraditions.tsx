import { MobileDisclosure } from "./MobileDisclosure";
import { Penebusan } from "./Penebusan";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ritualLines } from "./KalpaCard";
import { BAYUH_CONTEXT_LABELS, type BayuhContextOptions } from "@/lib/wariga/bayuh-oton";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import { civilDate, formatDate, longDate, type Language } from "./civil-date";

export function traditionNotes(reading: PewacakanResult, lang: Language) {
  const flags = reading.specialBirthDays;
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const notes: { title: string; text: string }[] = [];
  if (flags.isWukuWayang) notes.push({
    title: t("Wuku Wayang — Tradisi Sapuh Leger", "Wuku Wayang — Sapuh Leger tradition"),
    text: [flags.sapuhLegerNote, flags.isTumpek && t(
      "Kelahiran ini bertepatan dengan Tumpek Wayang (Saniscara Kliwon Wayang), yang mendapat perhatian khusus dalam tradisi Sapuh Leger.",
      "This birth also falls on Tumpek Wayang (Saniscara Kliwon Wayang), which has special significance in Sapuh Leger.",
    )].filter(Boolean).join(" "),
  });
  if (flags.isKajengKliwon) notes.push({ title: "Kajeng Kliwon", text: t("Pertemuan Kajeng dan Kliwon menjadi kesempatan mengenal praktik setempat dan makna menjaga keseimbangan.", "The meeting of Kajeng and Kliwon offers a way to explore local observances and the meaning of balance.") });
  if (flags.isTumpek) notes.push({ title: "Tumpek", text: t("Saniscara Kliwon menandai Tumpek. Maknanya mengikuti Wuku dan tradisi setempat.", "Saniscara Kliwon marks Tumpek. Its meaning follows the Wuku and local traditions.") });
  if (flags.isPurnama) notes.push({ title: "Purnama", text: t("Bulan purnama menjadi momen persembahyangan dan refleksi dalam tradisi Bali.", "The full moon is an occasion for worship and reflection in Balinese tradition.") });
  if (flags.isTilem) notes.push({ title: "Tilem", text: t("Bulan gelap menjadi momen persembahyangan dan refleksi dalam tradisi Bali.", "The dark moon is an occasion for worship and reflection in Balinese tradition.") });
  if (flags.isBudaCemeng) notes.push({ title: "Buda Cemeng", text: t("Buda Wage menjadi kesempatan mengenal tradisi syukur atas penghidupan.", "Buda Wage offers a way to learn about traditions of gratitude for livelihood.") });
  if (flags.isAnggaraKasih) notes.push({ title: "Anggara Kasih", text: t("Anggara Kliwon menjadi kesempatan mengenal praktik refleksi dan penyucian dalam tradisi setempat.", "Anggara Kliwon offers a way to learn about reflection and purification in local traditions.") });
  return notes.length ? notes : [{
    title: "Bayuh Oton / Otonan",
    text: t("Otonan dapat menjadi momen syukur dan refleksi keluarga. Pemaknaan Bayuh Oton mengikuti adat keluarga dan desa setempat.", "Otonan can be a time for family gratitude and reflection. Bayuh Oton follows family and village customs."),
  }];
}

const bayuhContextKeys = Object.keys(BAYUH_CONTEXT_LABELS) as (keyof BayuhContextOptions)[];
const BAYUH_TONES = { positif: "palm", netral: "gold", waspada: "terracotta" } as const;
const BAYUH_CATEGORIES = {
  WUKU_WAYANG: "Wuku Wayang",
  RERAINAN: "Rerainan",
  ATRIBUT_KLASIK: "Atribut klasik",
  KONTEKS_KELUARGA: "Konteks keluarga",
};

export function PewacakanTraditions({ reading, lang, onContextChange }: {
  reading: PewacakanResult;
  lang: Language;
  onContextChange: (key: keyof BayuhContextOptions, checked: boolean) => void;
}) {
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const { kandaPat, bayuhOton } = reading;
  const { sesayutRef, pengiderIderAlignment, recommendedDates, triggers } = bayuhOton;
  const [next] = recommendedDates;
  const countdown = (days: number) => days === 0 ? t("Hari ini", "Today") : days + " " + t("hari lagi", "days away");
  return <>
    <Card className="pewacakan-panel">
      <h2>{t("Otonan berikutnya", "Next Otonan")}</h2>
      {next && reading.wuku && reading.wewaran ? <><p><time dateTime={next.isoDate}>{formatDate(civilDate(next.isoDate), lang, longDate)}</time> · WITA</p>
      <p>{countdown(next.daysFromReference)} · Wuku {reading.wuku.name} · {reading.wewaran.saptawara.name} {reading.wewaran.pancawara.name}</p>
      <Link className="ui-button justify-self-start" href="/otonan">{t("Lihat Otonan", "View Otonan schedule")}</Link></> : <p>Pilih Wuku untuk melihat Otonan berikutnya.</p>}
    </Card>
    <section className="pewacakan-stack" aria-labelledby="bayuh-indication">
      <h2 id="bayuh-indication">{t("Indikasi Bayuh Oton (Tindak Lanjut Pewacakan)", "Bayuh Oton Indication (Pewacakan Follow-up)")}</h2>
      <div className="pewacakan-notice pewacakan-stack" role="status" lang="id">
        <div><Badge tone={BAYUH_TONES[bayuhOton.tone]}>{bayuhOton.badgeLabel}</Badge></div>
        <h3>{bayuhOton.headline}</h3>
        <p>{bayuhOton.summary}</p>
      </div>
      <Card className="pewacakan-panel">
        <h3>{t("Indikasi terdeteksi", "Detected indications")}</h3>
        {triggers.length ? <ul className="pewacakan-list" lang="id">
          {triggers.map(({ id, tier, category, title, detail }) => <li key={id}>
            <small className="wariga-muted">{tier === "KONTEKS" ? "Konteks" : "Tingkat " + tier} · {BAYUH_CATEGORIES[category]}</small>
            <p><strong>{title}</strong></p><p>{detail}</p>
          </li>)}
        </ul> : <p>{t("Otonan rutin dapat dilanjutkan sesuai tradisi keluarga.", "You can continue regular Otonan in keeping with family tradition.")}</p>}
      </Card>
      <Card className="pewacakan-panel">
        <fieldset className="bayuh-context">
          <legend>{t("Faktor Konteks Tambahan (Opsional)", "Additional Context (Optional)")}</legend>
          {bayuhContextKeys.map((key) => {
            const { label, helper } = BAYUH_CONTEXT_LABELS[key];
            return <div key={key} className="bayuh-option" lang="id">
              <input id={key} type="checkbox" checked={bayuhOton.contextApplied[key]}
                aria-describedby={key + "-help"} onChange={(event) => onContextChange(key, event.currentTarget.checked)} />
              <div><label htmlFor={key}>{label}</label><p id={key + "-help"} className="wariga-muted">{helper}</p></div>
            </div>;
          })}
        </fieldset>
      </Card>
      <Card className="pewacakan-panel alignment-reference">
        <h3>{t("Referensi Penyelarasan (Sesayut & Pengider-ider)", "Alignment Reference (Sesayut & Pengider-ider)")}</h3>
        <div className="pewacakan-pair" lang="id">
          <div><strong>{sesayutRef.dayName} · {sesayutRef.primarySesayut}</strong>
            <p>Alternatif · {sesayutRef.alternateSesayut}</p><p>{sesayutRef.focusMeaning}</p></div>
          <div><strong>{pengiderIderAlignment.dewa} · {pengiderIderAlignment.arah} · {pengiderIderAlignment.warna}</strong>
            <p>{pengiderIderAlignment.note}</p></div>
        </div>
      </Card>
      <Card className="pewacakan-panel">
        <h3>Wrhaspati Kalpa</h3>
        <div lang="id">{ritualLines(reading).map(line => <p key={line}>{line}</p>)}</div>

      </Card>
      <Card className="pewacakan-panel">
        <h3>{t("Garis Besar Sarana", "Ceremonial Materials")}</h3>
        <ul className="pewacakan-list" lang="id">{bayuhOton.upakaraOutline.filter(item => item.id !== "kala_gra" && item.id !== "melik").map(({ id, name, role }) =>
          <li key={id}><strong>{name}</strong><p>{role}</p></li>)}</ul>
      </Card>
      <Penebusan basis={reading.birthDateISO?"": ["Paweton",reading.saptawara,reading.pancawara,reading.wuku?.name,"(Tanpa Tanggal Masehi)",reading.specialBirthDays.isPurnama?"Purnama":reading.specialBirthDays.isTilem?"Tilem":""].filter(Boolean).join(" ")} data={bayuhOton.penebusan} />
      <Card className="pewacakan-panel">
        <h3>{t("Rekomendasi Waktu Pelaksanaan", "Recommended Dates")}</h3>
        <ul className="pewacakan-stack">{recommendedDates.map(({ isoDate, kind, label, reason, daysFromReference }) =>
          <li key={isoDate} className="bayuh-date">
            <p><strong lang="id">{label}</strong> <Badge tone={kind === "OTONAN_BERIKUTNYA" ? "gold" : "neutral"}>{countdown(daysFromReference)}</Badge></p>
            <p><time dateTime={isoDate}>{formatDate(civilDate(isoDate), lang, longDate)}</time> · WITA</p>
            <p lang="id">{reason}</p>
            <Link className="underline" href={"/calendar?date=" + isoDate}>{t("Lihat di Kalender Bali", "View in Balinese Calendar")}<span className="sr-only"> · {isoDate}</span></Link>
          </li>)}</ul>
      </Card>
      <aside className="pewacakan-notice" lang="id">
        <h3>Catatan Desa Kala Patra</h3>
        <p>{bayuhOton.desaKalaPatraNote}</p>
      </aside>
    </section>
    <Card className="pewacakan-panel">
      <MobileDisclosure heading={kandaPat.name} title={`${kandaPat.name} (${kandaPat.birthSymbols.length})`}>
      <p>{kandaPat.overview[lang]}</p>
      <ul className="pewacakan-list">{kandaPat.birthSymbols.map((symbol) => <li key={symbol.id}>{symbol[lang]}</li>)}</ul>
      <p><a className="underline" href={kandaPat.source.url}>{kandaPat.source.title}</a></p>
      </MobileDisclosure>
    </Card>
  </>;
}
