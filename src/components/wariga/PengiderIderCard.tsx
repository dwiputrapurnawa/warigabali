import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { PengiderIderEntry } from "@/lib/wariga/pewacakan-elements.dataset";

export function PengiderIderChip({ entry }: { entry: PengiderIderEntry }) {
  return <Badge className="pewacakan-direction-chip">
    <span aria-hidden className="pewacakan-swatch" style={{ backgroundColor: entry.swatchHex }} />
    {entry.dewa} · {entry.arah} · {entry.warna}
  </Badge>;
}

export function PengiderIderCard({ entry, heading = "Pengider-ider Pancawara", lang }: {
  entry: PengiderIderEntry; heading?: string; lang: "id" | "en";
}) {
  return <Card className="pewacakan-panel">
    <h2>{heading}</h2>
    <div><PengiderIderChip entry={entry} /></div>
    <dl className="pewacakan-symbols">
      <div><dt>{lang === "id" ? "Arah Sanskerta" : "Sanskrit direction"}</dt><dd>{entry.arahSanskerta}</dd></div>
      <div><dt>{lang === "id" ? "Aksara suci" : "Sacred syllable"}</dt><dd>{entry.aksaraSuci}</dd></div>
      <div><dt>{lang === "id" ? "Senjata" : "Weapon"}</dt><dd>{entry.senjata}</dd></div>
    </dl>
    <p lang="id">{entry.watak}</p>
  </Card>;
}
