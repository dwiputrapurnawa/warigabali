import { useState } from "react";
import type { PenebusanPawetonResult } from "@/lib/wariga/penebusan-paweton.dataset";
import { Card } from "@/components/ui/Card";

const title = "Rincian Penebusan / Penawuran (Wrhaspati Kalpa)";

function groups(data: PenebusanPawetonResult) {
  const { pancawara: p, saptawara: s, kalaGra, melikAdditions, upasaksiItems } = data;
  const water = p.penglukatan;
  const k = s.santunKrepa;
  const sections: {
    heading: string;
    facts: string[];
    note: string;
    highlights: readonly string[];
    cards: { name: string; items: readonly string[]; coins?: number }[];
  }[] = [
    {
      heading: "Penebusan Pancawara · " + p.label,
      facts: [`Dewa Weton · ${p.dewaWeton}`, `Lokasi Penglukatan · ${water.location}`,
        `Jumlah Mata Air · ${water.waterSourceCount}`, `Nama Puja · ${water.pujaName}`],
      note: "Puja dipimpin oleh Sulinggih atau Pemangku.",
      highlights: p.frequencyNote ? ["Kaliwon · hingga 4× setiap otonan", p.frequencyNote] : [],
      cards: p.offerings.map(item => ({
        name: [item.target, item.location].filter(Boolean).join(" · "),
        items: item.items, coins: item.jinahBolong,
      })),
    },
    {
      heading: "Penebusan Saptawara · " + s.label,
      facts: [`Santun Krepa · ${k.soroh} soroh`, `Beras Catu · ${k.berasCatu}`,
        `Jinah Bolong · ${k.jinahBolong}`, `Benang Tukel · ${k.benangTukel}`,
        `Taluh · ${k.taluhBesik}`, `Pisang Ijas · ${k.pisangIjas}`, `Nyuh Bungkul · ${k.nyuhBungkul}`],
      note: s.dewata,
      highlights: s.additionalRitualNotes,
      cards: [...(s.tebasan ? [{ name: s.tebasan.name, items: [s.tebasan.details] }] : []),
        { name: s.sesayut.name, items: [s.sesayut.details, s.sesayut.invocationNote || "Puja dipimpin oleh Sulinggih atau Pemangku."] }],
    },
  ];
  if (kalaGra) sections.push({
    heading: "Sesayut Kala Gra — Paweton Nemu Purnama",
    facts: [`Urip Wuku ${kalaGra.wukuName} · ${kalaGra.penekCount} penek gempel`],
    highlights: [], note: kalaGra.baseSummary, cards: [{ name: "Sarana", items: kalaGra.components }],
  });
  sections.push({
    heading: `Banten Upasaksi Pebayuhan (${upasaksiItems.length} Sarana)`,
    facts: [], highlights: [], note: "", cards: [{ name: "", items: upasaksiItems }],
  });
  if (melikAdditions) sections.push({
    heading: `Banten Paweweh Penglukatan Melik (${melikAdditions.length} Sarana)`,
    facts: [], highlights: [], note: "", cards: [{ name: "", items: melikAdditions }],
  });
  return sections;
}

function checklistLines(group: ReturnType<typeof groups>[number]) {
  return [...group.facts, group.note, ...group.highlights,
    ...group.cards.flatMap(card => [
      card.name, ...card.items.map(item => "☐ " + item),
      card.coins ? "☐ Jinah Bolong · " + card.coins : "",
    ]),
  ].filter(Boolean);
}

export function penebusanChecklist(data: PenebusanPawetonResult) {
  return [title, ...groups(data).map(group =>
    [group.heading, ...checklistLines(group)].join("\n")),
    data.sourceAttribution, data.desaKalaPatraNote].join("\n\n");
}

export function PenebusanSheet({ data }: { data: PenebusanPawetonResult }) {
  return <section className="print-report-page-two" lang="id">
    <h2>{title}</h2>
    {groups(data).map(group => <section className="print-card" key={group.heading}>
      <h3>{group.heading}</h3>
      <div style={{ columns: 2 }}>{checklistLines(group).map((line, index) =>
        <div key={index} style={{ breakInside: "avoid" }}>{line}</div>)}</div>
    </section>)}
    <p>{data.sourceAttribution}</p>
    <p>{data.desaKalaPatraNote}</p>
  </section>;
}

export function Penebusan({ data,basis="" }: { data: PenebusanPawetonResult;basis?:string }) {
  const checklist=[basis,penebusanChecklist(data)].filter(Boolean).join("\n")
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(checklist);
      setStatus("Daftar penebusan tersalin.");
    } catch {
      setStatus("Salin daftar secara manual.");
    }
  }
  return <Card className="pewacakan-panel">
    <h3 lang="id">{title}</h3>
    <div lang="id" className="min-w-0 wrap-anywhere">
      {groups(data).map(group => <details key={group.heading} className="border-t border-subtle">
        <summary className="cursor-pointer py-3 font-semibold">{group.heading}
          {group.heading.startsWith("Sesayut") && <mark className="ml-2 rounded-full bg-elevated px-2 text-foreground">{group.facts[0]}</mark>}
        </summary>
        <div className="grid gap-2 pb-3">
          <div className="offering-facts flex flex-wrap gap-2">{group.facts.map(fact =>
            <span key={fact} className="rounded-xl bg-elevated px-3 py-1 text-sm">{fact}</span>)}</div>
          {group.note && <p>{group.note}</p>}
          {group.highlights.length > 0 && <div className="rounded-xl bg-elevated p-3 font-semibold">
            {group.highlights.map(note => <p key={note}>{note}</p>)}</div>}
          {group.cards.map((card, index) => <div key={index} className="rounded-xl border border-subtle p-3">
            <strong>{card.name}</strong>
            {card.coins && <strong className="ml-2 inline-block rounded-full bg-elevated px-2">Jinah Bolong · {card.coins}</strong>}
            <ul className="list-disc pl-5">{card.items.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>)}
        </div>
      </details>)}
      <button type="button" className="my-2 cursor-pointer rounded-xl bg-elevated px-4 py-3 font-semibold" onClick={copy}>Salin Daftar Penebusan (untuk Mataken)</button>
      <p aria-live="polite">{status}</p>
      {status.startsWith("Salin ") && <textarea aria-label="Daftar Penebusan" readOnly value={checklist} />}
      <p className="text-sm">{data.sourceAttribution}</p>
      <p className="mt-2 text-sm">{data.desaKalaPatraNote}</p>
    </div>
  </Card>;
}
