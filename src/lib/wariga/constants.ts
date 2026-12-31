import profiles from "../data/wuku-profiles.json";
import type { WewaranItem, WukuInfo } from "./types";

// Wewaran and classification tables: BalineseDate and Yayasan Bali Galang.
// https://github.com/peradnya/balinese-date-js-lib
// https://www.babadbali.com/pewarigaan/kalender-pawukon.htm/
// Wuku deities and symbolic profiles come from separate reference tables.
// https://www.kalenderbali.info/referensi/show_wuku
// https://www.babadbali.com/pewarigaan/wuku.htm/index.html

const cycle = (entries: readonly (readonly [string, number])[]) =>
  Object.freeze(entries.map(([name, urip], index) => Object.freeze({ index, name, urip } satisfies WewaranItem)));

export const WUKU: readonly Readonly<WukuInfo>[] = Object.freeze(
  profiles.map(({ watak, ...profile }) => Object.freeze({ ...profile, watak: Object.freeze({ ...watak }) })),
);

export const WEWARAN = Object.freeze({
  ekawara: cycle([["", 0], ["Luang", 1]]),
  dwiwara: cycle([["Menga", 5], ["Pepet", 4]]),
  triwara: cycle([["Pasah", 9], ["Beteng", 4], ["Kajeng", 7]]),
  caturwara: cycle([["Sri", 6], ["Laba", 5], ["Jaya", 1], ["Menala", 8]]),
  pancawara: cycle([["Umanis", 5], ["Paing", 9], ["Pon", 7], ["Wage", 4], ["Kliwon", 8]]),
  sadwara: cycle([["Tungleh", 7], ["Aryang", 6], ["Urukung", 5], ["Paniron", 8], ["Was", 9], ["Maulu", 3]]),
  saptawara: cycle([["Redite", 5], ["Soma", 4], ["Anggara", 3], ["Buda", 7], ["Wraspati", 8], ["Sukra", 6], ["Saniscara", 9]]),
  astawara: cycle([["Sri", 6], ["Indra", 5], ["Guru", 8], ["Yama", 9], ["Ludra", 3], ["Brahma", 7], ["Kala", 1], ["Uma", 4]]),
  sangawara: cycle([["Dangu", 5], ["Jangur", 8], ["Gigis", 9], ["Nohan", 3], ["Ogan", 7], ["Erangan", 1], ["Urungan", 4], ["Tulus", 6], ["Dadi", 8]]),
  dasawara: cycle([["Pandita", 5], ["Pati", 7], ["Suka", 10], ["Duka", 4], ["Sri", 6], ["Manuh", 2], ["Manusa", 3], ["Raja", 8], ["Dewa", 9], ["Raksasa", 1]]),
});

export const SASIH = ["Kasa", "Karo", "Katiga", "Kapat", "Kalima", "Kanem", "Kapitu", "Kawolu", "Kasanga", "Kedasa", "Desta", "Sada"] as const;
export const INGKEL = ["Wong", "Sato", "Mina", "Manuk", "Taru", "Buku"] as const;
export const JEJEPAN = ["Mina", "Taru", "Sato", "Patra", "Wong", "Paksi"] as const;
export const WATEK_ALIT = ["Lintah", "Uler", "Gajah", "Lembu"] as const;
export const WATEK_MADYA = ["Wong", "Gajah", "Watu", "Buta", "Suku"] as const;
export const LINTANG = [
  "Gajah", "Kiriman", "Jung Sarat", "Atiwa Tiwa", "Sangka Tikel", "Bubu Bolong", "Sungenge",
  "Uluku", "Pedati", "Kuda", "Gajah Mina", "Bade", "Magelut", "Pagelangan", "Kala Sungsang",
  "Kukus", "Asu", "Kartika", "Naga", "Angsa Angrem", "Panah", "Patrem", "Lembu", "Depat",
  "Tangis", "Salah Ukur", "Perahu Pegat", "Puwuh Atarung", "Lawean", "Kelapa", "Yuyu",
  "Lumbung", "Kumba", "Udang", "Begoong",
] as const;
export const PANCASUDA = ["Lebu Katiup Angin", "Wisesa Segara", "Tunggak Semi", "Satria Wibawa", "Sumur Sinaba", "Satria Wirang", "Bumi Kapetak"] as const;
export const PARARASAN = ["Laku Pandita Sakti", "Aras Tuding", "Aras Kembang", "Laku Bintang", "Laku Bulan", "Laku Surya", "Laku Air", "Laku Bumi", "Laku Api", "Laku Angin"] as const;
export const RAKAM = ["Nuju Pati", "Kala Tinantang", "Demang Kandhuruwan", "Sanggar Waringin", "Mantri Sinaroja", "Macan Katawan"] as const;

export const KERTA_AJI = [6, 4, 3, 6, 5, 7, 8] as const;
export const SAPTA_KUPIH = [3, 4, 5, 6, 7, 1, 2] as const;
export const PANCA_KUPIH = [2, 3, 4, 5, 1] as const;
