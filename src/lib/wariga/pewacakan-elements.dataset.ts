import type { PancawaraKey, SentimentTone, UripTotal } from './pewacakan.types';
import { mod } from './pawukon';
import { getSaka } from './saka';

// ============================================================================
// 1. PENGIDER-IDER PANCAWARA (PANCA DEWATA)
// ============================================================================

export interface PengiderIderEntry {
  pancawara: PancawaraKey;
  name: string;
  urip: number;
  dewa: string;
  arah: string;
  arahSanskerta: string;
  warna: string;
  /** Token warna netral untuk chip/badge di tema Rahina & Wengi */
  swatchHex: string;
  aksaraSuci: string;
  senjata: string;
  watak: string;
}

export const PENGIDER_IDER_PANCAWARA: Record<PancawaraKey, PengiderIderEntry> = {
  UMANIS: {
    pancawara: 'UMANIS',
    name: 'Umanis (Legi)',
    urip: 5,
    dewa: 'Bhatara Iswara',
    arah: 'Timur',
    arahSanskerta: 'Purwa',
    warna: 'Putih',
    swatchHex: '#E2E8F0',
    aksaraSuci: 'Sa',
    senjata: 'Bajra',
    watak: 'Jujur, terbuka, mudah bergaul, suka menolong, dan senang belajar hal baru.',
  },
  PAING: {
    pancawara: 'PAING',
    name: 'Paing',
    urip: 9,
    dewa: 'Bhatara Brahma',
    arah: 'Selatan',
    arahSanskerta: 'Daksina',
    warna: 'Merah',
    swatchHex: '#DC2626',
    aksaraSuci: 'Ba',
    senjata: 'Danda (Gada)',
    watak: 'Bersemangat tinggi, bercita-cita besar, tegas, mandiri, namun perlu mengendalikan emosi.',
  },
  PON: {
    pancawara: 'PON',
    name: 'Pon',
    urip: 7,
    dewa: 'Bhatara Mahadewa',
    arah: 'Barat',
    arahSanskerta: 'Pascima',
    warna: 'Kuning',
    swatchHex: '#EAB308',
    aksaraSuci: 'Ta',
    senjata: 'Nagapasa',
    watak: 'Bijaksana, pandai berbicara, memiliki daya analisis tajam, dan berwibawa dalam pergaulan.',
  },
  WAGE: {
    pancawara: 'WAGE',
    name: 'Wage',
    urip: 4,
    dewa: 'Bhatara Wisnu',
    arah: 'Utara',
    arahSanskerta: 'Uttara',
    warna: 'Hitam',
    swatchHex: '#1E293B',
    aksaraSuci: 'A',
    senjata: 'Cakra',
    watak: 'Tekun, setia pada prinsip, hemat, tenang di luar, namun teguh dan sulit digoyahkan.',
  },
  KLIWON: {
    pancawara: 'KLIWON',
    name: 'Kliwon',
    urip: 8,
    dewa: 'Bhatara Siwa',
    arah: 'Tengah',
    arahSanskerta: 'Madya',
    warna: 'Pancawarna (Brumbun)',
    swatchHex: '#8B5CF6',
    aksaraSuci: 'I',
    senjata: 'Padma',
    watak: 'Berdaya cipta tinggi, luwes beradaptasi, peka secara batin, dan sering menjadi penengah.',
  },
};

export function getPengiderIder(pancawara: PancawaraKey): PengiderIderEntry {
  return PENGIDER_IDER_PANCAWARA[pancawara];
}

// ============================================================================
// 2. ENAM INGKEL (SIKLUS 6 WUKU)
// ============================================================================

export type IngkelKey = 'WONG' | 'SATO' | 'MINA' | 'MANUK' | 'TARU' | 'BUKU';

export interface IngkelEntry {
  key: IngkelKey;
  index: number; // 0..5
  name: string;
  simbol: string;
  watak: string;
  catatanDewasa: string;
}

export const INGKEL_ORDER: readonly IngkelKey[] = [
  'WONG',
  'SATO',
  'MINA',
  'MANUK',
  'TARU',
  'BUKU',
] as const;

export const INGKEL_DATASET: Record<IngkelKey, IngkelEntry> = {
  WONG: {
    key: 'WONG',
    index: 0,
    name: 'Wong',
    simbol: 'Manusia',
    watak: 'Berorientasi sosial, mengutamakan martabat dan relasi antarmanusia, pandai berkomunikasi.',
    catatanDewasa: 'Dalam tradisi dewasa, pekan Ingkel Wong biasanya dihindari untuk memulai pekerjaan yang berkaitan langsung dengan upacara/urusan besar manusia tertentu sesuai ketentuan lokal.',
  },
  SATO: {
    key: 'SATO',
    index: 1,
    name: 'Sato',
    simbol: 'Hewan berkaki empat',
    watak: 'Tangguh, berenergi fisik kuat, pekerja keras, dan protektif terhadap keluarga.',
    catatanDewasa: 'Tradisi mengaitkannya dengan kehati-hatian pada aktivitas yang berhubungan dengan ternak atau hewan berkaki empat.',
  },
  MINA: {
    key: 'MINA',
    index: 2,
    name: 'Mina',
    simbol: 'Ikan / penghuni air',
    watak: 'Luwes, adaptif, tenang membaca arus situasi, dan pandai mencari peluang.',
    catatanDewasa: 'Dalam tradisi dewasa, berkaitan dengan pantangan tertentu terkait perikanan atau pembuatan sarana menangkap ikan.',
  },
  MANUK: {
    key: 'MANUK',
    index: 3,
    name: 'Manuk',
    simbol: 'Burung / unggas',
    watak: 'Cekatan, menyukai kebebasan berpikir, memiliki wawasan luas, dan cepat menangkap informasi.',
    catatanDewasa: 'Secara tradisional dikaitkan dengan kehati-hatian pada aktivitas terkait pemeliharaan atau urusan unggas.',
  },
  TARU: {
    key: 'TARU',
    index: 4,
    name: 'Taru',
    simbol: 'Pohon / tumbuh-tumbuhan',
    watak: 'Tumbuh stabil, sabar, meneduhkan sekitar, dan menghargai proses jangka panjang.',
    catatanDewasa: 'Secara tradisional dihindari untuk menebang kayu bangunan atau menanam jenis tanaman keras tertentu.',
  },
  BUKU: {
    key: 'BUKU',
    index: 5,
    name: 'Buku',
    simbol: 'Tumbuhan beruas (bambu, tebu)',
    watak: 'Berstruktur rapi, fleksibel namun kuat seperti bambu, dan tahan menghadapi tekanan.',
    catatanDewasa: 'Secara tradisional dikaitkan dengan pantangan menebang atau mengolah tanaman beruas (bambu/rotan).',
  },
};

/**
 * Rumus deterministik Ingkel berdasarkan index Wuku (0 = Sinta .. 29 = Watugunung):
 * Sinta(0)=Wong, Landep(1)=Sato, Ukir(2)=Mina, Kulantir(3)=Manuk, Tolu(4)=Taru, Gumbreg(5)=Buku.
 */
export function getIngkelByWukuIndex(wukuIndex: number): IngkelEntry {
  const normalized = ((wukuIndex % 6) + 6) % 6;
  return INGKEL_DATASET[INGKEL_ORDER[normalized]];
}

// ============================================================================
// 3. WATEK ALIT (4) & WATEK MADYA (5)
// ============================================================================

export type WatekAlitKey = 'ULER' | 'GAJAH' | 'LEMBU' | 'LINTAH';
export type WatekMadyaKey = 'WONG' | 'GAJAH' | 'WATU' | 'BUTA' | 'SUKU';

export interface WatekEntry<K extends string> {
  key: K;
  name: string;
  tone: SentimentTone;
  description: string;
}

export const WATEK_ALIT_DATASET: Record<WatekAlitKey, WatekEntry<WatekAlitKey>> = {
  ULER: {
    key: 'ULER',
    name: 'Uler',
    tone: 'netral',
    description: 'Ulet, teliti pada detail kecil, mampu bertahan dalam keterbatasan, namun perlu melatih kesabaran sosial.',
  },
  GAJAH: {
    key: 'GAJAH',
    name: 'Gajah',
    tone: 'positif',
    description: 'Berwibawa, berhati besar, memiliki daya tahan kuat, dan kerap diandalkan sebagai pelindung.',
  },
  LEMBU: {
    key: 'LEMBU',
    name: 'Lembu',
    tone: 'positif',
    description: 'Pekerja keras, patuh pada tanggung jawab, tenang, dan membawa manfaat nyata bagi lingkungan.',
  },
  LINTAH: {
    key: 'LINTAH',
    name: 'Lintah',
    tone: 'waspada',
    description: 'Berdaya fokus tajam dan gigih mengejar target, namun perlu menjaga kelapangan hati agar tidak terlalu posesif.',
  },
};

export const WATEK_MADYA_DATASET: Record<WatekMadyaKey, WatekEntry<WatekMadyaKey>> = {
  WONG: {
    key: 'WONG',
    name: 'Wong',
    tone: 'positif',
    description: 'Berbudi halus, peka terhadap tata krama, dan mudah membangun kepercayaan dalam masyarakat.',
  },
  GAJAH: {
    key: 'GAJAH',
    name: 'Gajah',
    tone: 'positif',
    description: 'Kokoh pendiriannya, berkarisma, dan memiliki potensi meraih kedudukan yang dihormati.',
  },
  WATU: {
    key: 'WATU',
    name: 'Watu',
    tone: 'netral',
    description: 'Tegas, konsisten, dan tahan uji, namun perlu menjaga keluwesan agar tidak terkesan terlalu kaku.',
  },
  BUTA: {
    key: 'BUTA',
    name: 'Buta',
    tone: 'waspada',
    description: 'Berenergi besar, pemberani, dan spontan, namun perlu disiplin menahan amarah serta sikap impulsif.',
  },
  SUKU: {
    key: 'SUKU',
    name: 'Suku',
    tone: 'netral',
    description: 'Dinamis, senang bergerak atau merantau, mandiri, dan berkembang baik melalui pengalaman lapangan.',
  },
};

/**
 * Pemetaan baku 1-based (sisa 0 = urutan terakhir):
 * - Watek Alit  (uripTotal % 4): 1=Uler, 2=Gajah, 3=Lembu, 0=Lintah
 * - Watek Madya (uripTotal % 5): 0=Wong, 1=Gajah, 2=Watu, 3=Buta, 4=Suku
 */
const WATEK_ALIT_BY_MOD4: Record<number, WatekAlitKey> = {
  1: 'ULER',
  2: 'GAJAH',
  3: 'LEMBU',
  0: 'LINTAH',
};

const WATEK_MADYA_BY_MOD5: Record<number, WatekMadyaKey> = {
  0: 'WONG',
  1: 'GAJAH',
  2: 'WATU',
  3: 'BUTA',
  4: 'SUKU',
};

export function getWatekAlitByUrip(uripTotal: UripTotal): WatekEntry<WatekAlitKey> {
  return WATEK_ALIT_DATASET[WATEK_ALIT_BY_MOD4[uripTotal % 4]];
}

export function getWatekMadyaByUrip(uripTotal: UripTotal): WatekEntry<WatekMadyaKey> {
  return WATEK_MADYA_DATASET[WATEK_MADYA_BY_MOD5[uripTotal % 5]];
}

// ============================================================================
// 4. DUA BELAS SASIH KELAHIRAN (KASA – SADHA)
// ============================================================================

export type SasihKey =
  | 'KASA'
  | 'KARO'
  | 'KATIGA'
  | 'KAPAT'
  | 'KALIMA'
  | 'KANEM'
  | 'KAPITU'
  | 'KAWOLU'
  | 'KASANGA'
  | 'KADASA'
  | 'JYESTHA'
  | 'SADHA';

export interface SasihBirthEntry {
  key: SasihKey;
  number: number; // 1..12
  name: string;
  sanskritName: string;
  gregorianApprox: string;
  watak: string;
  catatanMusim: string;
}

export const SASIH_ORDER: readonly SasihKey[] = [
  'KASA',
  'KARO',
  'KATIGA',
  'KAPAT',
  'KALIMA',
  'KANEM',
  'KAPITU',
  'KAWOLU',
  'KASANGA',
  'KADASA',
  'JYESTHA',
  'SADHA',
] as const;

export const SASIH_BIRTH_DATASET: Record<SasihKey, SasihBirthEntry> = {
  KASA: {
    key: 'KASA',
    number: 1,
    name: 'Kasa',
    sanskritName: 'Srawana',
    gregorianApprox: 'Juli – Agustus',
    watak: 'Tenang, jernih berpikir, senang belajar, tekun bekerja, dan cenderung berhati-hati dalam memilih lingkungan.',
    catatanMusim: 'Awal tahun musim kering yang sejuk; melambangkan kejelasan niat dan ketekunan memulai langkah.',
  },
  KARO: {
    key: 'KARO',
    number: 2,
    name: 'Karo',
    sanskritName: 'Bhadrawada',
    gregorianApprox: 'Agustus – September',
    watak: 'Ramah, berpendirian teguh, menghargai persahabatan, serta memiliki kepekaan terhadap seni dan keindahan.',
    catatanMusim: 'Masa peralihan angin kering; melambangkan daya tahan dan kreativitas.',
  },
  KATIGA: {
    key: 'KATIGA',
    number: 3,
    name: 'Katiga',
    sanskritName: 'Aswina',
    gregorianApprox: 'September – Oktober',
    watak: 'Berwibawa, terampil berbicara, cepat menangkap peluang, namun perlu menjaga kesabaran agar tidak tergesa.',
    catatanMusim: 'Puncak kemarau terang; melambangkan kecerdasan dan keterbukaan wawasan.',
  },
  KAPAT: {
    key: 'KAPAT',
    number: 4,
    name: 'Kapat',
    sanskritName: 'Kartika',
    gregorianApprox: 'Oktober – November',
    watak: 'Hangat, dermawan, penuh welas asih, disukai banyak orang, dan memiliki aura keseimbangan batin.',
    catatanMusim: 'Sasih yang kerap dipandang seimbang dan teduh dalam tradisi Dewasa Bali.',
  },
  KALIMA: {
    key: 'KALIMA',
    number: 5,
    name: 'Kalima',
    sanskritName: 'Margasira',
    gregorianApprox: 'November – Desember',
    watak: 'Pemberani, penuh inisiatif, cekatan menghadapi perubahan, serta memiliki semangat juang tinggi.',
    catatanMusim: 'Awal musim hujan; melambangkan energi pembaruan dan keberanian mengambil langkah.',
  },
  KANEM: {
    key: 'KANEM',
    number: 6,
    name: 'Kanem',
    sanskritName: 'Posya',
    gregorianApprox: 'Desember – Januari',
    watak: 'Jujur, teliti, bertanggung jawab, dan kuat menghadapi ujian, namun kadang memendam perasaan sendiri.',
    catatanMusim: 'Musim hujan intens; melambangkan kedalaman batin dan kewaspadaan.',
  },
  KAPITU: {
    key: 'KAPITU',
    number: 7,
    name: 'Kapitu',
    sanskritName: 'Magha',
    gregorianApprox: 'Januari – Februari',
    watak: 'Tekun, berpikiran dalam, mandiri, dan memiliki keteguhan spiritual serta daya tahan mental tinggi.',
    catatanMusim: 'Sasih yang lekat dengan perenungan (Siwaratri); melambangkan ketenangan dan pencarian makna.',
  },
  KAWOLU: {
    key: 'KAWOLU',
    number: 8,
    name: 'Kawolu',
    sanskritName: 'Phalguna',
    gregorianApprox: 'Februari – Maret',
    watak: 'Dinamis, protektif terhadap keluarga, berjiwa penolong, namun perlu menjaga stabilitas emosi.',
    catatanMusim: 'Masa angin dan hujan bergantian; melambangkan ketangguhan dan adaptasi.',
  },
  KASANGA: {
    key: 'KASANGA',
    number: 9,
    name: 'Kasanga',
    sanskritName: 'Caitra',
    gregorianApprox: 'Maret – April',
    watak: 'Berani melakukan pembaruan, tegas, mampu melepaskan hal lama demi kemajuan, dan kuat pendiriannya.',
    catatanMusim: 'Sasih penutup tahun Saka (Tawur Kesanga); melambangkan pemurnian dan transformasi.',
  },
  KADASA: {
    key: 'KADASA',
    number: 10,
    name: 'Kadasa',
    sanskritName: 'Waisaka',
    gregorianApprox: 'April – Mei',
    watak: 'Penuh harapan, visioner, tenang, dermawan, dan mudah menarik dukungan dalam usaha baik.',
    catatanMusim: 'Awal Tahun Baru Saka (Nyepi); melambangkan awal yang bersih, teduh, dan penuh kebijaksanaan.',
  },
  JYESTHA: {
    key: 'JYESTHA',
    number: 11,
    name: 'Jyestha (Desta)',
    sanskritName: 'Jyaistha',
    gregorianApprox: 'Mei – Juni',
    watak: 'Pekerja ulet, cermat dalam perhitungan, setia pada komitmen, dan bijak mengelola sumber daya.',
    catatanMusim: 'Masa panen dan peralihan menuju kemarau; melambangkan kedewasaan dan hasil kerja keras.',
  },
  SADHA: {
    key: 'SADHA',
    number: 12,
    name: 'Sadha (Sada)',
    sanskritName: 'Asadha',
    gregorianApprox: 'Juni – Juli',
    watak: 'Kreatif, senang berbagi ilmu, berwawasan luas, sabar, dan mampu menjadi pengayom bagi sekitar.',
    catatanMusim: 'Penutup siklus 12 sasih; melambangkan kematangan pengalaman dan kesiapan menyongsong siklus baru.',
  },
};

/**
 * Mengambil profil Sasih kelahiran dari angka 1..12 (atau nama seperti "Nampih Desta"/"Mala Sadha").
 */
export function getSasihBirthProfile(
  sasihNumber: number,
  isNampih = false
): SasihBirthEntry & { isNampih: boolean } {
  const clamped = Math.max(1, Math.min(12, Math.floor(sasihNumber)));
  return {
    ...SASIH_BIRTH_DATASET[SASIH_ORDER[clamped - 1]],
    isNampih,
  };
}

// ============================================================================
// 5. DUA BELAS PRATITI (PRATITYA SAMUTPADA WARIGA)
// ============================================================================

export type PratitiKey =
  | 'TRESNA'
  | 'UPADANA'
  | 'BHAWA'
  | 'JATI'
  | 'JARAMARANA'
  | 'AWIDDYA'
  | 'SASKARA'
  | 'WIJNANA'
  | 'NAMARUPA'
  | 'SADAYATANA'
  | 'SPARSA'
  | 'WEDANA';

export interface PratitiEntry {
  key: PratitiKey;
  index: number; // 0..11
  name: string;
  maknaFilosofis: string;
  tone: SentimentTone;
  watak: string;
}

export const PRATITI_ORDER: readonly PratitiKey[] = [
  'TRESNA',
  'UPADANA',
  'BHAWA',
  'JATI',
  'JARAMARANA',
  'AWIDDYA',
  'SASKARA',
  'WIJNANA',
  'NAMARUPA',
  'SADAYATANA',
  'SPARSA',
  'WEDANA',
] as const;

export const PRATITI_DATASET: Record<PratitiKey, PratitiEntry> = {
  TRESNA: {
    key: 'TRESNA',
    index: 0,
    name: 'Tresna',
    maknaFilosofis: 'Hasrat / kasih sayang',
    tone: 'positif',
    watak: 'Penuh kasih, bersemangat mengejar cita-cita, hangat dalam relasi, namun perlu menjaga keseimbangan keinginan.',
  },
  UPADANA: {
    key: 'UPADANA',
    index: 1,
    name: 'Upadana',
    maknaFilosofis: 'Kelekatan / keteguhan menggenggam',
    tone: 'netral',
    watak: 'Gigih mempertahankan tujuan dan setia pada komitmen, namun disarankan melatih sikap ikhlas saat keadaan berubah.',
  },
  BHAWA: {
    key: 'BHAWA',
    index: 2,
    name: 'Bhawa',
    maknaFilosofis: 'Menjadi / proses pembentukan',
    tone: 'positif',
    watak: 'Produktif, suka membangun sesuatu dari nol, berkembang stabil melalui karya dan pengalaman nyata.',
  },
  JATI: {
    key: 'JATI',
    index: 3,
    name: 'Jati',
    maknaFilosofis: 'Kelahiran / permulaan baru',
    tone: 'positif',
    watak: 'Membawa energi pembaruan, optimis, adaptif terhadap lingkungan baru, dan sering membuka jalan bagi sekitar.',
  },
  JARAMARANA: {
    key: 'JARAMARANA',
    index: 4,
    name: 'Jaramarana',
    maknaFilosofis: 'Kematangan / siklus perubahan',
    tone: 'waspada',
    watak: 'Berpikiran matang melampaui usianya dan reflektif, namun perlu menjaga optimisme serta kesehatan fisik.',
  },
  AWIDDYA: {
    key: 'AWIDDYA',
    index: 5,
    name: 'Awiddya',
    maknaFilosofis: 'Ketidaktahuan awal / pencarian ilmu',
    tone: 'waspada',
    watak: 'Memiliki rasa ingin tahu besar; tradisi menekankan pentingnya belajar terus-menerus dan mendengar nasihat bijak sebelum bertindak.',
  },
  SASKARA: {
    key: 'SASKARA',
    index: 6,
    name: 'Saskara',
    maknaFilosofis: 'Pembentukan karakter & karma',
    tone: 'positif',
    watak: 'Disiplin, senang menata kebiasaan baik, terstruktur, dan mampu membentuk masa depan lewat ketekunan.',
  },
  WIJNANA: {
    key: 'WIJNANA',
    index: 7,
    name: 'Wijnana',
    maknaFilosofis: 'Kesadaran / kecerdasan batin',
    tone: 'positif',
    watak: 'Cerdas, tajam analisisnya, peka membaca niat dan situasi, cocok pada bidang intelektual atau pengambilan keputusan.',
  },
  NAMARUPA: {
    key: 'NAMARUPA',
    index: 8,
    name: 'Namarupa',
    maknaFilosofis: 'Bentuk dan identitas batin-raga',
    tone: 'positif',
    watak: 'Memiliki kepekaan estetika, rapi menjaga penampilan dan tata krama, serta menghargai keharmonisan.',
  },
  SADAYATANA: {
    key: 'SADAYATANA',
    index: 9,
    name: 'Sadayatana',
    maknaFilosofis: 'Enam indra / kepekaan persepsi',
    tone: 'netral',
    watak: 'Observatif, cepat menyerap informasi dari lingkungan, namun perlu menyaring distraksi agar tetap fokus.',
  },
  SPARSA: {
    key: 'SPARSA',
    index: 10,
    name: 'Sparsa',
    maknaFilosofis: 'Sentuhan / interaksi langsung',
    tone: 'positif',
    watak: 'Hangat dalam kerja sama, mudah membangun koneksi, dan belajar paling efektif lewat praktik langsung.',
  },
  WEDANA: {
    key: 'WEDANA',
    index: 11,
    name: 'Wedana',
    maknaFilosofis: 'Perasaan / kepekaan empati',
    tone: 'netral',
    watak: 'Berempati tinggi, peka terhadap suasana hati orang lain, dan lembut tutur katanya, namun perlu menjaga batas emosional.',
  },
};

// Pratiti moves backward from the base Sasih using the reference's phase-specific steps.
export function getPratitiBySakaDate(params: {
  sasihNumber: number;
  tithiDay: number;
  isPangelong: boolean;
  nextSasihNumber?: number;
}): PratitiEntry {
  const { sasihNumber, tithiDay, isPangelong, nextSasihNumber = sasihNumber } = params;
  let step = 0;
  if (isPangelong) {
    if (tithiDay === 1 && nextSasihNumber !== sasihNumber) step = -1;
    else step = tithiDay >= 13 ? tithiDay - 11 : tithiDay - 1;
  } else if (tithiDay <= 8) {
    step = tithiDay - 1;
  } else if (tithiDay <= 13) {
    step = tithiDay - 2;
  } else if (tithiDay === 14) {
    step = 11;
  }
  return PRATITI_DATASET[PRATITI_ORDER[mod(sasihNumber - 1 - step, 12)]];
}

export function getPratitiForDate(date: Date): PratitiEntry {
  const saka = getSaka(date);
  const next = saka.isNgunaratri ? getSaka(new Date(date.getTime() + 86_400_000)) : undefined;
  return getPratitiBySakaDate({
    sasihNumber: saka.sasihIndex,
    // On Nguna Ratri use the second tithi, immediately before tomorrow's tithi.
    tithiDay: next ? mod(next.day - 2, 15) + 1 : saka.day,
    isPangelong: saka.phase === 'PANGELONG',
    nextSasihNumber: next?.sasihIndex,
  });
}
