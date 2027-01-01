import { Card } from "@/components/ui/Card";
import type { PewacakanResult } from "@/lib/wariga/pewacakan.types";
import type { Language } from "./civil-date";

export function WukuLintangCards({ reading, lang }: { reading: PewacakanResult; lang: Language }) {
  const { wuku, lintang } = reading;
  return <div className="pewacakan-pair">
    <Card className="pewacakan-panel">
      <p className="section-eyebrow">Wuku</p>
      <h2>{wuku.name}</h2>
      <dl className="pewacakan-symbols">
        {[["Dewa", wuku.dewa], ["Kayu", wuku.kayu], ["Burung", wuku.burung], ["Gedong", wuku.gedong[lang]], ["Watak", wuku.watak[lang]]].map(([label, value]) =>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </Card>
    <Card className="pewacakan-panel">
      <p className="section-eyebrow">Lintang</p>
      <h2>{lintang.name}</h2>
      <p className="pewacakan-wewaran">{reading.saptawara.toLowerCase()} {reading.pancawara.toLowerCase()}</p>
      <p className="wariga-muted">{lintang.summary[lang]}</p>
    </Card>
  </div>;
}
