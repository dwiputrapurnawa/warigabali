import { Badge } from "@/components/ui/Badge";
import type { PewacakanResult, SentimentTone } from "@/lib/wariga/pewacakan.types";
import type { Language } from "./civil-date";

export const attributeTones = { positif: "palm", netral: "neutral", waspada: "terracotta" } as const satisfies Record<SentimentTone, string>;

export function ClassicalAttributesGrid({ reading, lang }: { reading: PewacakanResult; lang: Language }) {
  const attributes = [
    { label: "Pararasan", entry: reading.pararasan },
    { label: "Pancasuda", entry: reading.pancasuda },
    { label: "Rakam", entry: reading.rakam },
    { label: "Ekajalaresi", entry: reading.ekajalaresi },
    { label: "Pewatekan Alit", value: reading.pewatekan.alit },
    { label: "Pewatekan Madya", value: reading.pewatekan.madya },
  ];
  return <section className="pewacakan-stack" aria-labelledby="pewacakan-attributes">
    <h2 id="pewacakan-attributes">{lang === "id" ? "Atribut Wariga" : "Wariga attributes"}</h2>
    <dl className="pewacakan-attributes">
      {attributes.map(({ label, entry, value }) => <div key={label}>
        <dt>{label}</dt>
        <dd><Badge tone={entry ? attributeTones[entry.tone] : "neutral"}>
          {entry?.name ?? value ?? (lang === "id" ? "Belum terverifikasi" : "Unverified")}
        </Badge></dd>
      </div>)}
    </dl>
  </section>;
}
