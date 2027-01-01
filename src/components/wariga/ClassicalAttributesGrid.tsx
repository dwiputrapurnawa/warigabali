import { Badge } from "@/components/ui/Badge";
import type { PewacakanResult, SentimentTone } from "@/lib/wariga/pewacakan.types";
import type { Language } from "./civil-date";

export const attributeTones = { positif: "palm", netral: "neutral", waspada: "terracotta" } as const satisfies Record<SentimentTone, string>;

export function classicalAttributes(reading: PewacakanResult, lang: Language) {
  const { watekAlit, watekMadya, ingkel, pratiti } = reading;
  return [
    ...([
      ["Pararasan", reading.pararasan], ["Pancasuda", reading.pancasuda],
      ["Rakam", reading.rakam], ["Ekajalaresi", reading.ekajalaresi],
    ] as const).map(([label, entry]) => ({ label, name: entry?.name, tone: entry?.tone, text: entry?.description[lang], language: lang })),
    { label: "Watek Alit", ...watekAlit, text: watekAlit.description, language: "id" },
    { label: "Watek Madya", ...watekMadya, text: watekMadya.description, language: "id" },
    { label: "Ingkel", name: ingkel?.name ?? "Wuku belum diketahui", text: ingkel ? [ingkel.simbol, ingkel.watak, ingkel.catatanDewasa].join(" · ") : "", language: "id" },
    { label: "Pratiti", name: pratiti?.name, tone: pratiti?.tone, text: pratiti && [pratiti.maknaFilosofis, pratiti.watak].join(" · "), language: "id" },
  ].map((entry) => ({
    ...entry,
    tone: "tone" in entry ? entry.tone ?? "netral" : "netral" as const,
    name: entry.name ?? (lang === "id" ? "Data tidak tersedia" : "Data unavailable"),
  }));
}

export function ClassicalAttributesGrid({ reading, lang }: { reading: PewacakanResult; lang: Language }) {
  return <section className="pewacakan-stack" aria-labelledby="pewacakan-attributes">
    <h2 id="pewacakan-attributes">{lang === "id" ? "Atribut Wariga" : "Wariga attributes"}</h2>
    <div className="pewacakan-attributes">
      {classicalAttributes(reading, lang).map(({ label, name, tone, text, language }) => <details className="pewacakan-disclosure" key={label}>
        <summary>{label} <Badge tone={attributeTones[tone]}>{name}</Badge></summary>
        {text && <p lang={language}>{text}</p>}
      </details>)}
    </div>
  </section>;
}
