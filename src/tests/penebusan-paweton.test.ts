import { expect, test } from "vitest";
import { buildPenebusanPaweton, WUKU_URIP_KALA_GRA } from "@/lib/wariga/penebusan-paweton.dataset";
import type { WukuKey } from "@/lib/wariga/pewacakan.types";

const birth = { pancawara: "PON", saptawara: "SOMA", wukuKey: "SINTA", wukuName: "Sinta", isPurnama: false } as const;

test("preserves Pancawara offerings and varies the water in Upasaksi", () => {
  const days = ["UMANIS", "PAING", "PON", "WAGE", "KLIWON"] as const;
  days.forEach((pancawara, index) => {
    const data = buildPenebusanPaweton({ ...birth, pancawara });
    const count = [18, 12, 8, 6, 14][index];
    expect(data.pancawara.penglukatan.waterSourceCount).toBe(count);
    expect(data.pancawara.offerings.map(item => item.jinahBolong)).toContain([505, 909, 700, 400, 800][index]);
    expect(data.upasaksiItems).toHaveLength(16);
    expect(data.upasaksiItems).toContainEqual(expect.stringContaining(`Toya mumbul = ${count} mata air`));
    if (pancawara === "KLIWON") expect(data.pancawara.frequencyNote).toContain("ping 4");
  });
});

test("preserves Saptawara counts, names and special notes", () => {
  const days = ["REDITE", "SOMA", "ANGGARA", "BUDA", "WRASPATI", "SUKRA", "SANISCARA"] as const;
  const names = ["Kusuma Jati", "Citta Rengga", "Wira Kusuma", "Purna Suka", "Kusuma Ganda Wati", "Wilet Raja", "Kusuma Yuda"];
  days.forEach((saptawara, index) => {
    const day = buildPenebusanPaweton({ ...birth, saptawara }).saptawara;
    expect(day.santunKrepa.soroh).toBe([5, 4, 3, 7, 8, 6, 9][index]);
    expect(day.sesayut.name).toContain(names[index]);
    if (saptawara === "WRASPATI") expect(day.additionalRitualNotes.join(" ")).toContain("Banten Salah Ukur");
  });
});

test("uses Urip Wuku only at Purnama and adds Melik independently", () => {
  const regular = buildPenebusanPaweton(birth);
  expect(regular.kalaGra).toBeNull();
  expect(regular.melikAdditions).toBeNull();
  expect(buildPenebusanPaweton({ ...birth, isKelahiranMelik: true }).melikAdditions).toHaveLength(8);
  const keys = Object.keys(WUKU_URIP_KALA_GRA) as WukuKey[];
  expect(keys).toHaveLength(30);
  for (const wukuKey of keys) {
    const data = buildPenebusanPaweton({ ...birth, wukuKey, isPurnama: true });
    expect(data.kalaGra?.penekCount).toBe(WUKU_URIP_KALA_GRA[wukuKey]);
  }
});
