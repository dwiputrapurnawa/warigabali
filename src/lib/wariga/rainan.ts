import type { PawukonInfo, RainanItem, SakaInfo } from "./types";
import { getSaka } from "./saka";

function rainan(id: string, name: string, idText: string, en: string, importance: RainanItem["importance"] = "REGULAR"): RainanItem {
  return { id, name, importance, description: { id: idText, en } };
}

const PAWUKON_RAINAN: Readonly<Partial<Record<number, RainanItem>>> = {
  0: rainan("banyu-pinaruh", "Banyu Pinaruh", "Penyucian diri setelah Saraswati.", "A purification observance following Saraswati."),
  1: rainan("soma-ribek", "Soma Ribek", "Rainan terkait rasa syukur atas pangan.", "An observance of gratitude for food."),
  2: rainan("sabuh-emas", "Sabuh Emas", "Rainan untuk mensyukuri kekayaan dan sarana kehidupan.", "An observance of gratitude for wealth and livelihood."),
  3: rainan("pagerwesi", "Pagerwesi", "Hari suci untuk meneguhkan diri secara rohani.", "A holy day of spiritual fortification.", "MAJOR"),
  13: rainan("tumpek-landep", "Tumpek Landep", "Rainan yang berkaitan dengan peralatan dan ketajaman pikiran.", "An observance associated with tools and clarity of thought."),
  48: rainan("tumpek-wariga", "Tumpek Wariga", "Rainan penghormatan terhadap tumbuh-tumbuhan.", "An observance honouring plants and trees."),
  67: rainan("sugihan-jawa", "Sugihan Jawa", "Penyucian menjelang Galungan.", "A purification observance before Galungan."),
  68: rainan("sugihan-bali", "Sugihan Bali", "Penyucian diri menjelang Galungan.", "A personal purification observance before Galungan."),
  70: rainan("penyekeban", "Penyekeban Galungan", "Awal persiapan menjelang Galungan.", "An early preparation day before Galungan."),
  71: rainan("penyajaan", "Penyajaan Galungan", "Hari untuk menyiapkan jajanan persembahan.", "A day for preparing ceremonial cakes."),
  72: rainan("penampahan-galungan", "Penampahan Galungan", "Hari persiapan sebelum Galungan.", "The day of preparation before Galungan."),
  73: rainan("galungan", "Galungan", "Perayaan kemenangan dharma.", "A celebration of the triumph of dharma.", "MAJOR"),
  74: rainan("umanis-galungan", "Umanis Galungan", "Rainan sehari sesudah Galungan.", "The observance on the day following Galungan."),
  82: rainan("penampahan-kuningan", "Penampahan Kuningan", "Hari persiapan sebelum Kuningan.", "The day of preparation before Kuningan."),
  83: rainan("kuningan", "Kuningan", "Hari suci dalam rangkaian Galungan dan Kuningan.", "A holy day in the Galungan–Kuningan observance cycle.", "MAJOR"),
  118: rainan("tumpek-krulut", "Tumpek Krulut", "Rainan yang berkaitan dengan seni bunyi dan kasih sayang.", "An observance associated with musical arts and affection."),
  153: rainan("tumpek-kandang", "Tumpek Kandang", "Rainan penghormatan terhadap hewan peliharaan dan ternak.", "An observance honouring domestic animals and livestock."),
  188: rainan("tumpek-wayang", "Tumpek Wayang", "Rainan yang berkaitan dengan tradisi wayang.", "An observance associated with the wayang tradition."),
  209: rainan("saraswati", "Saraswati", "Hari suci penghormatan terhadap ilmu pengetahuan.", "A holy day honouring knowledge and learning.", "MAJOR"),
};

export function getRainan(pawukon: PawukonInfo, saka: SakaInfo | null): RainanItem[] {
  const result: RainanItem[] = [];
  const fixed = PAWUKON_RAINAN[pawukon.pawukonDay];
  if (fixed) result.push({ ...fixed, description: { ...fixed.description } });

  if (saka?.isPurnama) result.push(rainan("purnama", "Purnama", "Rainan bulan penuh.", "The full-moon observance."));
  if (saka?.isTilem) result.push(rainan("tilem", "Tilem", "Rainan bulan mati.", "The dark-moon observance."));

  if (saka && !saka.isNampih && saka.sasihIndex === 10 && saka.phase === "PENANGGAL" && saka.day <= 3) {
    const midnight = Date.parse(`${pawukon.dateISO}T00:00:00+08:00`);
    const daysAfterTilem = [1, 2].find((offset) => {
      const prior = getSaka(new Date(midnight - offset * 86_400_000));
      return prior.sasihIndex === 9 && prior.isTilem;
    });
    if (daysAfterTilem === 1) {
      result.push(rainan("nyepi", "Nyepi", "Hari hening Tahun Baru Saka.", "The Saka New Year day of silence.", "MAJOR"));
    } else if (daysAfterTilem === 2) {
      result.push(rainan("ngembak-geni", "Ngembak Geni", "Hari setelah Nyepi.", "The day following Nyepi."));
    }
  }
  if (saka && !saka.isNampih && saka.sasihIndex === 9 && saka.isTilem) {
    result.push(rainan("tawur-kasanga", "Tawur Agung Kasanga", "Upacara pada Tilem Kasanga menjelang Nyepi.", "The ceremony on Tilem Kasanga before Nyepi."));
  }
  if (saka?.sasihIndex === 7 && saka.phase === "PANGELONG" && saka.day === 14) {
    result.push(rainan("siwa-ratri", "Siwa Ratri", "Malam perenungan dan pemujaan Siwa.", "A night of reflection and devotion to Shiva."));
  }
  if (pawukon.wewaran.triwara.name === "Kajeng" && pawukon.wewaran.pancawara.name === "Kliwon") {
    result.push(rainan("kajeng-kliwon", "Kajeng Kliwon", "Pertemuan Kajeng dan Kliwon.", "The conjunction of Kajeng and Kliwon."));
  }
  return result;
}
