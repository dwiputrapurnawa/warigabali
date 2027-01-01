import { Card } from "@/components/ui/Card";
import type { PewacakanResult, PetemonResult } from "@/lib/wariga/pewacakan.types";

export const kalpaSource = "Pawacakan Pawatekan Wrhaspati Kalpa & Tenung Alaki Rabi — Ida Bagus Warsaka, S.Sn, M.Si (Griya Tegal Sari Mas, 2022)";

export function birthLine({ birthTimeHHmm, dauh }: PewacakanResult) {
  if (!dauh?.dauhLabel) return "";
  return [birthTimeHHmm + " WITA", dauh.dauhLabel,
    dauh.isShiftedToPreviousDay && "Dina Wengi · Wariga " + dauh.effectiveWarigaDateISO].filter(Boolean).join(" · ");
}

export function ritualLines({ wrhaspatiKalpa, bayuhOton }: PewacakanResult) {
  const day = wrhaspatiKalpa.saptawara;
  const water = bayuhOton.pancawaraPengelukatan;
  const gra = bayuhOton.upakaraOutline.find(item => item.id === "kala_gra");
  return [
    [day.tebasan, day.sesayut, "Santun Krepa " + day.santunKrepaSoroh + " soroh", day.catatanKhusus].filter(Boolean).join(" · "),
    ["Pengelukatan Pancawara", water.lokasi, water.jumlahMataAir + " mata air", water.namaPuja, bayuhOton.pengelukatanNote].join(" · "),
    ...(gra ? [gra.name + " · " + gra.role] : []),
  ];
}

export function comparisonLines({ personA, personB, triPremana, fiveYearCycle }: PetemonResult) {
  return [
    triPremana ? `Tri Premana · ${personA.totalTriPremana} + ${personB.totalTriPremana} = ${triPremana.combinedTriPremana} · Bagi 16 · Sisa ${triPremana.sisa16} · ${triPremana.name}` : "Tri Premana · Butuh Wuku",
    fiveYearCycle.slice(0, 3).map(period => `${period.start}–${period.end} th · ${period.name}`).join(" | "),
  ];
}

export function KalpaCard({ reading }: { reading: PewacakanResult }) {
  const { pancawara: p, saptawara: s } = reading.wrhaspatiKalpa;
  return <Card className="pewacakan-panel" lang="id">
    <h2>Pawatekan Wrhaspati Kalpa</h2>
    <div className="pewacakan-pair">
      <div className="pewacakan-notice">
        <h3>Pancawara · {p.pancawara}</h3>
        <p>{p.dewa} · Watek {p.watekWrhaspatiKalpa} · Urip {p.uripWrhaspatiKalpa}</p>
        <p>Pangawak {p.pangawak} · Kayu {p.kayu} · {p.burung} · {p.satwa}</p>
        <p>{[p.telaga, p.lumbung].filter(Boolean).join(" · ")}</p>
        <p>{p.watakReflektif}. {p.fokusKesehatanTradisional}</p>
        <p>{p.catatanPenebusan}</p>
      </div>
      <div className="pewacakan-notice">
        <h3>Saptawara · {s.saptawara}</h3>
        <p>{s.dewa} · {s.kayu} · Manuk {s.manuk}</p>
        <p>Maya {s.maya} · Wayang {s.wayang}</p>
        <p>{ritualLines(reading)[0]}</p>
      </div>
    </div>
  </Card>;
}
