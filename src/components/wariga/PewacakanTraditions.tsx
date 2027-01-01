import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { getNextOtonanDates } from "@/lib/wariga/otonan";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import { civilDate, daysBetween, formatDate, longDate, type Language } from "./civil-date";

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

export function PewacakanTraditions({ reading, today, lang }: { reading: PewacakanResult; today: string; lang: Language }) {
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const [next] = getNextOtonanDates(civilDate(reading.birthDateISO), civilDate(today), 1);
  const { kandaPat } = reading;
  return <>
    <Card className="pewacakan-panel">
      <h2>{t("Otonan berikutnya", "Next Otonan")}</h2>
      <p><time dateTime={next}>{formatDate(civilDate(next), lang, longDate)}</time> · WITA</p>
      <p>{daysBetween(today, next)} {t("hari lagi", "days away")} · Wuku {reading.wuku.name} · {reading.wewaran.saptawara.name} {reading.wewaran.pancawara.name}</p>
      <Link className="ui-button justify-self-start" href="/otonan">{t("Lihat Otonan", "View Otonan schedule")}</Link>
    </Card>
    <section className="pewacakan-stack" aria-labelledby="birth-traditions">
      <h2 id="birth-traditions">{t("Hari Kelahiran Khusus & Catatan Tradisi", "Special Birth Days & Traditions")}</h2>
      <div className="pewacakan-pair">
        {traditionNotes(reading, lang).map(({ title, text }) => <Card key={title} className="pewacakan-panel">
          <h3>{title}</h3><p>{text}</p>
        </Card>)}
      </div>
      <p className="wariga-muted">{t("Keluarga dapat memaknai Bayuh Oton sesuai adat dan bimbingan setempat.", "Families may reflect on Bayuh Oton in light of their customs and local guidance.")}</p>
    </section>
    <Card className="pewacakan-panel">
      <h2>{kandaPat.name}</h2>
      <p>{kandaPat.overview[lang]}</p>
      <ul className="pewacakan-list">{kandaPat.birthSymbols.map((symbol) => <li key={symbol.id}>{symbol[lang]}</li>)}</ul>
      <p><a className="underline" href={kandaPat.source.url}>{kandaPat.source.title}</a></p>
    </Card>
  </>;
}
