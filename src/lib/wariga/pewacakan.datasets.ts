import { KERTA_AJI, PANCA_KUPIH, SAPTA_KUPIH } from "./constants";
import { PAWUKON_LENGTH } from "./pawukon";
import type {
  BilingualText, LintangEntry, LintangKey, PancawaraKey, PalSriSedanaScore,
  SaptawaraKey, SentimentTone, UripTotal, WarigaAttributeEntry,
} from "./pewacakan.types";

export const SAPTAWARA_KEYS = ["REDITE", "SOMA", "ANGGARA", "BUDA", "WRASPATI", "SUKRA", "SANISCARA"] as const;
export const PANCAWARA_KEYS = ["UMANIS", "PAING", "PON", "WAGE", "KLIWON"] as const;

// The base engine supplies standard Urip. These are the separate reference weights.
export const PANCASUDA_SAPTAWARA_WEIGHTS = KERTA_AJI;
export const RAKAM_SAPTAWARA_WEIGHTS = SAPTA_KUPIH;
export const RAKAM_PANCAWARA_WEIGHTS = PANCA_KUPIH;

function lintang<S extends SaptawaraKey, P extends PancawaraKey>(
  saptawara: S, pancawara: P, name: string,
) {
  const key = `${saptawara}_${pancawara}` as const;
  const combination = `${saptawara[0]}${saptawara.slice(1).toLowerCase()} ${pancawara[0]}${pancawara.slice(1).toLowerCase()}`;
  return {
    key, name, saptawara, pancawara,
    summary: {
      id: `${name} adalah simbol kelahiran untuk ${combination} dalam Palalintangan.`,
      en: `${name} is the birth symbol for ${combination} in Palalintangan.`,
    },
  };
}

// Spelling follows the project's Pewacakan plan where calendar editions differ.
export const LINTANG_BY_WEWARAN = {
  REDITE_UMANIS: lintang("REDITE", "UMANIS", "Kala Sungsang"),
  REDITE_PAING: lintang("REDITE", "PAING", "Gajah"),
  REDITE_PON: lintang("REDITE", "PON", "Patrem"),
  REDITE_WAGE: lintang("REDITE", "WAGE", "Waluku"),
  REDITE_KLIWON: lintang("REDITE", "KLIWON", "Lawean"),
  SOMA_UMANIS: lintang("SOMA", "UMANIS", "Kelapa"),
  SOMA_PAING: lintang("SOMA", "PAING", "Kukus"),
  SOMA_PON: lintang("SOMA", "PON", "Kiriman"),
  SOMA_WAGE: lintang("SOMA", "WAGE", "Lembu"),
  SOMA_KLIWON: lintang("SOMA", "KLIWON", "Pedati"),
  ANGGARA_UMANIS: lintang("ANGGARA", "UMANIS", "Kuda"),
  ANGGARA_PAING: lintang("ANGGARA", "PAING", "Yuyu"),
  ANGGARA_PON: lintang("ANGGARA", "PON", "Asu"),
  ANGGARA_WAGE: lintang("ANGGARA", "WAGE", "Jong Sarat"),
  ANGGARA_KLIWON: lintang("ANGGARA", "KLIWON", "Depat / Sidamalung"),
  BUDA_UMANIS: lintang("BUDA", "UMANIS", "Tangis"),
  BUDA_PAING: lintang("BUDA", "PAING", "Gajah Mina"),
  BUDA_PON: lintang("BUDA", "PON", "Lumbung"),
  BUDA_WAGE: lintang("BUDA", "WAGE", "Kartika"),
  BUDA_KLIWON: lintang("BUDA", "KLIWON", "Tiwa-tiwa"),
  WRASPATI_UMANIS: lintang("WRASPATI", "UMANIS", "Sangkatikel"),
  WRASPATI_PAING: lintang("WRASPATI", "PAING", "Salah Ukur"),
  WRASPATI_PON: lintang("WRASPATI", "PON", "Bade"),
  WRASPATI_WAGE: lintang("WRASPATI", "WAGE", "Kumba"),
  WRASPATI_KLIWON: lintang("WRASPATI", "KLIWON", "Naga"),
  SUKRA_UMANIS: lintang("SUKRA", "UMANIS", "Angsa Angrem"),
  SUKRA_PAING: lintang("SUKRA", "PAING", "Bubu Bolong"),
  SUKRA_PON: lintang("SUKRA", "PON", "Perahu Pegat"),
  SUKRA_WAGE: lintang("SUKRA", "WAGE", "Magelut"),
  SUKRA_KLIWON: lintang("SUKRA", "KLIWON", "Udang"),
  SANISCARA_UMANIS: lintang("SANISCARA", "UMANIS", "Begong"),
  SANISCARA_PAING: lintang("SANISCARA", "PAING", "Ru"),
  SANISCARA_PON: lintang("SANISCARA", "PON", "Srengenge"),
  SANISCARA_WAGE: lintang("SANISCARA", "WAGE", "Puwuh Atarung"),
  SANISCARA_KLIWON: lintang("SANISCARA", "KLIWON", "Pagelangan"),
} satisfies { [Key in LintangKey]: LintangEntry & { key: Key } };

function attribute(name: string, idText: string, en: string, tone: SentimentTone = "netral"): WarigaAttributeEntry {
  return { id: name.toLowerCase().replaceAll(" ", "-"), name, tone, description: { id: idText, en } };
}

export const PARARASAN = [
  attribute("Laku Pandita Sakti", "Laku seorang pandita.", "The bearing of a sage."),
  attribute("Aras Tuding", "Simbol telunjuk.", "The symbol of a pointing finger."),
  attribute("Aras Kembang", "Simbol bunga.", "The symbol of a flower."),
  attribute("Laku Bintang", "Laku yang dilambangkan dengan bintang.", "Conduct symbolized by a star."),
  attribute("Laku Bulan", "Laku yang dilambangkan dengan bulan.", "Conduct symbolized by the moon."),
  attribute("Laku Surya", "Laku yang dilambangkan dengan matahari.", "Conduct symbolized by the sun."),
  attribute("Laku Air", "Laku yang dilambangkan dengan air.", "Conduct symbolized by water."),
  attribute("Laku Bumi", "Laku yang dilambangkan dengan bumi.", "Conduct symbolized by earth."),
  attribute("Laku Geni", "Laku yang dilambangkan dengan api.", "Conduct symbolized by fire."),
  attribute("Laku Angin", "Laku yang dilambangkan dengan angin.", "Conduct symbolized by wind."),
] as const;

// The feature plan assigns 5 to Bumi Kepetak and 6 to Satria Wirang.
// The legacy calendar and the published 2026-06-29 and 2026-07-14 entries swap them.
export const PANCASUDA = [
  attribute("Lebu Katiub Angin", "Simbol debu tertiup angin.", "The image of dust scattered by wind.", "waspada"),
  attribute("Wisesa Segara", "Simbol keluasan samudra.", "The image of the vast sea.", "positif"),
  attribute("Tunggak Semi", "Simbol tunggul yang bertunas kembali.", "A stump putting out new shoots.", "positif"),
  attribute("Satria Wibawa", "Simbol kesatria yang berwibawa.", "The image of a respected warrior.", "positif"),
  attribute("Sumur Sinaba", "Simbol sumur yang didatangi.", "The image of a well people visit.", "positif"),
  attribute("Bumi Kepetak", "Simbol bumi dalam klasifikasi Pancasuda.", "An earth symbol in the Pancasuda classification."),
  attribute("Satria Wirang", "Simbol kesatria yang menghadapi rasa malu.", "The image of a warrior facing disgrace.", "waspada"),
] as const;

export const RAKAM = [
  attribute("Nuju Pati", "Kategori Rakam dengan sisa nol.", "The zero-remainder Rakam category."),
  attribute("Kala Tinantang", "Kategori Rakam dengan sisa satu.", "The remainder-one Rakam category."),
  attribute("Demang Kandhuruwan", "Kategori Rakam dengan sisa dua.", "The remainder-two Rakam category."),
  attribute("Sanggar Waringin", "Kategori Rakam dengan sisa tiga.", "The remainder-three Rakam category."),
  attribute("Mantri Sinaroja", "Kategori Rakam dengan sisa empat.", "The remainder-four Rakam category."),
  attribute("Macan Katawan", "Kategori Rakam dengan sisa lima.", "The remainder-five Rakam category."),
] as const;

export const PETEMON_CYCLE = [
  attribute("Pati", "Sisa nol dalam siklus Petemon empat bagian.", "Remainder zero in the four-part Petemon cycle.", "waspada"),
  attribute("Sri", "Sisa satu dalam siklus Petemon empat bagian.", "Remainder one in the four-part Petemon cycle.", "positif"),
  attribute("Dana", "Sisa dua dalam siklus Petemon empat bagian.", "Remainder two in the four-part Petemon cycle.", "positif"),
  attribute("Lara", "Sisa tiga dalam siklus Petemon empat bagian.", "Remainder three in the four-part Petemon cycle.", "waspada"),
] as const;

// Gedong descriptors use Babad Bali's Wuku profiles. Ukir's descriptor comes
// from https://putrajimbarwana.wordpress.com/2016/08/21/perwatakan-menurut-wuku/.
// Kulantir has two descriptions in the Babad Bali entry, both recorded here.
// https://www.babadbali.com/pewarigaan/wuku.htm/index.html
const GEDONG = {
  terkunci: { id: "Terkunci", en: "Locked" },
  tertutup: { id: "Tertutup", en: "Closed" },
  terbuka: { id: "Terbuka", en: "Open" },
  cukup: { id: "Cukup", en: "Adequately stocked" },
  berisi: { id: "Berisi", en: "Stocked" },
} satisfies Record<string, BilingualText>;

export const WUKU_GEDONG_BY_NAME: Readonly<Record<string, BilingualText | undefined>> = {
  Sinta: GEDONG.terkunci,
  Landep: GEDONG.tertutup,
  Ukir: { id: "Bagian depan terbuka", en: "Open at the front" },
  Kulantir: { id: "Tertutup atau terbuka", en: "Closed or open" },
  Tolu: GEDONG.cukup,
  Gumbreg: GEDONG.terbuka,
  Wariga: GEDONG.tertutup,
  Warigadean: GEDONG.tertutup,
  Julungwangi: GEDONG.terbuka,
  Sungsang: GEDONG.terbuka,
  Dungulan: GEDONG.terkunci,
  Kuningan: GEDONG.terbuka,
  Langkir: GEDONG.terbuka,
  Medangsia: GEDONG.terkunci,
  Pujut: GEDONG.berisi,
  Pahang: GEDONG.terkunci,
  Krulut: GEDONG.terbuka,
  Merakih: GEDONG.terbuka,
  Tambir: GEDONG.terbuka,
  Medangkungan: GEDONG.tertutup,
  Matal: GEDONG.terbuka,
  Uye: GEDONG.terbuka,
  Menail: GEDONG.terbuka,
  Prangbakat: GEDONG.terbuka,
  Bala: GEDONG.tertutup,
  Ugu: GEDONG.terbuka,
  Wayang: GEDONG.terkunci,
  Kelawu: GEDONG.terbuka,
  Dukut: GEDONG.terkunci,
  Watugunung: GEDONG.terkunci,
};

// Labels and spelling variants: https://kalenderbali.org/formdewasa.php?bulan=8&tahun=2026
// https://helaibuku.blogspot.com/2020/12/ala-ayuning-dewasa-kumpulan-indik.html
// Buat Kemeranaan, Buat Manggih Suka and Rahayu are grouped under
// Kemeranaan, Manggih Suka and Suka Rahayu respectively in this catalog.
export const EKAJALARESI_CATALOG = {
  bagnaMapasah: attribute("Bagna Mapasah", "Tema kesulitan.", "A theme of hardship.", "waspada"),
  bahuPutra: attribute("Bahu Putra", "Tema kebaikan melalui anak.", "A theme of blessings through children.", "positif"),
  buatAstawa: attribute("Buat Astawa", "Tema pemujaan.", "A theme of devotion."),
  buatKingking: attribute("Buat Kingking", "Tema kesedihan.", "A theme of sorrow.", "waspada"),
  buatLara: attribute("Buat Lara", "Tema penderitaan.", "A theme of suffering.", "waspada"),
  buatMerang: attribute("Buat Merang", "Tema rasa malu.", "A theme of embarrassment.", "waspada"),
  buatSebet: attribute("Buat Sebet", "Tema kesedihan.", "A theme of sadness.", "waspada"),
  buatSuka: attribute("Buat Suka", "Tema sukacita.", "A theme of joy.", "positif"),
  dahatKingking: attribute("Dahat Kingking", "Tema kesedihan mendalam.", "A theme of deep sorrow.", "waspada"),
  kasobagian: attribute("Kasobagian", "Tema kebahagiaan.", "A theme of happiness.", "positif"),
  kemeranaan: attribute("Kemeranaan", "Tema kemalangan.", "A theme of adversity.", "waspada"),
  kemertaan: attribute("Kemertaan", "Tema penghidupan.", "A theme of livelihood.", "positif"),
  kinasihanAmerta: attribute("Kinasihan Amerta", "Tema berkah penghidupan.", "A theme of blessings in one's livelihood.", "positif"),
  kinasihaningJana: attribute("Kinasihaning Jana", "Tema dikasihi sesama.", "A theme of being cherished by others.", "positif"),
  langgengKayowanan: attribute("Langgeng Kayowanan", "Tema masa muda yang bertahan.", "A theme of lasting youth.", "positif"),
  luwihBagia: attribute("Luwih Bagia", "Tema kebahagiaan yang besar.", "A theme of great happiness.", "positif"),
  manggihAstawa: attribute("Manggih Astawa", "Tema pemujaan.", "A theme of devotion."),
  manggihBagia: attribute("Manggih Bagia", "Tema menemukan kebahagiaan.", "A theme of finding happiness.", "positif"),
  manggihSuka: attribute("Manggih Suka", "Tema menemukan sukacita.", "A theme of finding joy.", "positif"),
  patiningAmerta: attribute("Patining Amerta", "Tema kesulitan penghidupan.", "A theme of hardship in one's livelihood.", "waspada"),
  sidaBagia: attribute("Sida Bagia", "Tema mencapai kebahagiaan.", "A theme of attaining happiness.", "positif"),
  sidaKasobagian: attribute("Sida Kasobagian", "Tema meraih kebahagiaan.", "A theme of realizing happiness.", "positif"),
  subagia: attribute("Subagia", "Tema kebahagiaan besar.", "A theme of great happiness.", "positif"),
  sukaPinanggih: attribute("Suka Pinanggih", "Tema menjumpai sukacita.", "A theme of encountering joy.", "positif"),
  sukaRahayu: attribute("Suka Rahayu", "Tema kesejahteraan.", "A theme of well-being.", "positif"),
  tininggalinSuka: attribute("Tininggalin Suka", "Tema berkurangnya sukacita.", "A theme of diminished joy.", "waspada"),
  werdiPutra: attribute("Werdi Putra", "Tema keturunan.", "A theme of descendants.", "positif"),
  werdiSarwaMula: attribute("Werdi Sarwa Mula", "Tema keberhasilan usaha.", "A theme of endeavors bearing fruit.", "positif"),
};

type EkajalaresiKey = keyof typeof EKAJALARESI_CATALOG;

// Match published Wuku and Wewaran to Pawukon indices. Leave other slots null.
const EKAJALARESI_BY_DAY: Readonly<Partial<Record<number, EkajalaresiKey>>> = {
  49: "bahuPutra",       // https://warigabali.com/tanggal/2026-05-24
  70: "luwihBagia",     // https://warigabali.com/tanggal/2026-06-14
  73: "buatSuka",       // https://warigabali.com/tanggal/2026-06-17
  85: "buatSebet",      // https://warigabali.com/tanggal/2026-06-29
  88: "tininggalinSuka", // https://kalenderbali.com/ala-ayuning-dewasa/?bl=1&tg=1&th=2027 (28 January)
  100: "buatSebet",     // https://warigabali.com/tanggal/2026-07-14
  115: "buatSuka",     // https://warigabali.com/tanggal/2026-07-29
  129: "kinasihaningJana", // https://warigabali.com/tanggal/2026-08-12 (Kinasihan Jana)
};

export const EKAJALARESI_210_TABLE: readonly (EkajalaresiKey | null)[] = Object.freeze(
  Array.from({ length: PAWUKON_LENGTH }, (_, day) => EKAJALARESI_BY_DAY[day] ?? null),
);

export const PAL_SRI_SEDANA_BRACKET_COUNT = 14;
type PalSriSedanaRow = readonly (PalSriSedanaScore | null)[];

function unverifiedRow(): PalSriSedanaRow {
  return Object.freeze(Array<null>(PAL_SRI_SEDANA_BRACKET_COUNT).fill(null));
}

export const PAL_SRI_SEDANA_MATRIX: Readonly<Record<UripTotal, PalSriSedanaRow>> = Object.freeze({
  7: unverifiedRow(),
  8: unverifiedRow(),
  9: unverifiedRow(),
  10: unverifiedRow(),
  11: unverifiedRow(),
  12: unverifiedRow(),
  13: unverifiedRow(),
  14: unverifiedRow(),
  15: unverifiedRow(),
  16: unverifiedRow(),
  17: unverifiedRow(),
  18: unverifiedRow(),
});
