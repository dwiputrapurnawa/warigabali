import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import type { Language } from "./civil-date";

type Props = { reading: PewacakanResult; lang: Language };

export function WukuLintangCards({ reading, lang }: Props) {
  const { wuku, lintang } = reading;
  return <Card className="pewacakan-panel">
    <div className="pewacakan-pair">
      {wuku ? <div className="pewacakan-stack">
        <p className="section-eyebrow">Wuku</p>
        <h2>{wuku.name}</h2>
        <p>{wuku.watak[lang]}</p>
        <div className="pewacakan-actions">{[wuku.dewa, wuku.kayu, wuku.burung].map((name) => <Badge key={name}>{name}</Badge>)}</div>
      </div> : <p>Wuku belum diketahui</p>}
      <div className="pewacakan-stack">
        <p className="section-eyebrow">Lintang</p>
        <h2>{lintang.name}</h2>
        <p>{lintang.summary[lang]}</p>
        <Badge className="justify-self-start">{reading.saptawara} {reading.pancawara}</Badge>
      </div>
    </div>
  </Card>;
}

export function PewacakanSymbols({ reading, lang }: Props) {
  const { wuku, lintang, baseElements, saka, wewaran } = reading;
  const { sasih, saptawara, pengiderIder, lunarPhase } = baseElements;
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const unavailable = !reading.birthDateISO ? t("Tidak dihitung karena tanggal Masehi belum diketahui","Unavailable until a birth date is known") : t("Data Saka belum tersedia untuk tanggal ini.", "Saka data is unavailable for this date.");
  return <>
    {wuku && <Card className="pewacakan-panel">
      <h2>{t("Ikonografi Wuku", "Wuku iconography")} · {wuku.name}</h2>
      <dl className="pewacakan-facts">
        {[
          [t("Dewa", "Deity"), wuku.profile.dewa], [t("Kayu", "Tree"), wuku.profile.kayu],
          [t("Burung", "Bird"), wuku.profile.burung], ["Gedong", wuku.profile.gedong],
          [t("Simbol", "Symbol"), wuku.profile.simbol], [t("Watak", "Character"), wuku.profile.watak],
          [t("Pantangan", "Traditional cautions"), wuku.profile.pantangan],
          [t("Catatan tradisi", "Tradition notes"), wuku.profile.catatanTradisi],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd lang="id">{value}</dd></div>)}
      </dl>
    </Card>}
    <Card className="pewacakan-panel">
      <h2>Palalintangan · {lintang.name}</h2>
      <p>{lintang.summary[lang]}</p>
      {lintang.profile.summary !== lintang.summary[lang] && <p lang="id">{lintang.profile.summary}</p>}
      <div className="pewacakan-comparison">
        {[
          { label: t("Kekuatan", "Strengths"), values: lintang.profile.strengths },
          { label: t("Tantangan", "Challenges"), values: lintang.profile.challenges },
        ].map(({ label, values }) => <div key={label}>
          <h3>{label}</h3>
          <ul lang="id" className="pewacakan-list">{values.map((value) => <li key={value}>{value}</li>)}</ul>
        </div>)}
      </div>
      <div className="pewacakan-notice"><h3>{t("Gaya hubungan", "Relationship style")}</h3><p lang="id">{lintang.profile.relationshipStyle}</p></div>
    </Card>
    <div className="pewacakan-pair">
      <Card className="pewacakan-panel"><h2>Saptawara</h2><p>{saptawara.name} · {saptawara.urip} Urip</p></Card>
      <Card className="pewacakan-panel"><h2>Pancawara</h2><p>{pengiderIder.name} · {pengiderIder.urip} Urip</p><p lang="id">{pengiderIder.watak}</p></Card>
      <Card className="pewacakan-panel"><h2>Sasih</h2>
        {sasih ? <>
          <p>{sasih.name} · {sasih.sanskritName} {sasih.isNampih && <Badge>Nampih</Badge>}</p>
          <p lang="id">{sasih.gregorianApprox} · {sasih.catatanMusim}</p>
          <p lang="id">{sasih.watak}</p>
        </> : <p>{unavailable}</p>}
      </Card>
      <Card className="pewacakan-panel"><h2>{t("Fase bulan", "Lunar phase")}</h2>
        {saka && lunarPhase ? <>
          <p>{lunarPhase === "PENANGGAL" ? "Penanggal" : "Pangelong"} {saka.day} {saka.isPurnama && <Badge>Purnama</Badge>} {saka.isTilem && <Badge>Tilem</Badge>}</p>
          <p>{lunarPhase === "PENANGGAL" ? t("Menuju bulan purnama.", "Waxing toward the full moon.") : t("Menuju bulan gelap.", "Waning toward the dark moon.")}</p>
        </> : <p>{unavailable}</p>}
      </Card>
    </div>
    <details className="pewacakan-disclosure">
      <summary>Wewaran 1–10</summary>
      <table>
        <thead><tr><th scope="col">Wewaran</th><th scope="col">{t("Nama", "Name")}</th><th scope="col">Urip</th></tr></thead>
        <tbody>{!wewaran && <tr><td colSpan={3}>{t("Pilih Wuku untuk melihat Wewaran lengkap.","Select a Wuku for the complete Wewaran.")}</td></tr>}{Object.entries(wewaran ?? {}).map(([key, item]) => <tr key={key}><th scope="row" className="capitalize">{key}</th><td>{item.name || "—"}</td><td>{item.urip}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row" colSpan={2}>Saptawara + Pancawara</th><td>{reading.uripSaptawara} + {reading.uripPancawara} = {reading.uripTotal}</td></tr></tfoot>
      </table>
    </details>
  </>;
}
