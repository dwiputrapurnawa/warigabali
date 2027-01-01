import type { PancawaraKey, SaptawaraKey, WukuKey } from './pewacakan.types';

// ============================================================================
// 1. TIPE DATA PENEBUSAN / PENAWURAN WRHASPATI KALPA
// ============================================================================

export interface PenebusanOfferingItem {
  target: string;
  location?: string;
  items: readonly string[];
  jinahBolong?: number;
}

export interface PancawaraPenebusanEntry {
  pancawara: PancawaraKey;
  label: string;
  dewaWeton: string;
  penglukatan: {
    location: string;
    waterSourceCount: number;
    pujaName: string;
  };
  frequencyNote?: string;
  offerings: readonly PenebusanOfferingItem[];
}

export interface SantunKrepaSpec {
  soroh: number;
  berasCatu: number;
  jinahBolong: number;
  benangTukel: number;
  taluhBesik: number;
  pisangIjas: number;
  nyuhBungkul: number;
}

export interface SaptawaraPenebusanEntry {
  saptawara: SaptawaraKey;
  label: string;
  dewata: string;
  santunKrepa: SantunKrepaSpec;
  tebasan?: {
    name: string;
    details: string;
  };
  sesayut: {
    name: string;
    details: string;
    invocationNote?: string;
  };
  additionalRitualNotes: readonly string[];
  segehanIncluded: boolean;
}

export interface KalaGraSpec {
  wukuKey: WukuKey;
  wukuName: string;
  penekCount: number;
  baseSummary: string;
  components: readonly string[];
}

export interface PenebusanPawetonResult {
  pancawara: PancawaraPenebusanEntry;
  saptawara: SaptawaraPenebusanEntry;
  upasaksiItems: readonly string[];
  kalaGra: KalaGraSpec | null;
  melikAdditions: readonly string[] | null;
  sourceAttribution: string;
  desaKalaPatraNote: string;
}

// ============================================================================
// 2. DATASET PENEBUSAN PANCAWARA (HAL. 4–13)
// ============================================================================

export const PANCAWARA_PENEBUSAN_DATASET: Record<
  PancawaraKey,
  PancawaraPenebusanEntry
> = {
  UMANIS: {
    pancawara: 'UMANIS',
    label: 'Umanis',
    dewaWeton: 'Iswara Wetonia',
    penglukatan: {
      location: 'Di tepi jalan (ring marga)',
      waterSourceCount: 18,
      pujaName: 'Puja Panglukatan Marga Gamana',
    },
    offerings: [
      {
        target: 'Katur ring Hyang Guru',
        location: 'Kemulan',
        items: [
          'Tumpeng abungkul',
          'Ulam numbas ring dagange',
          'Sate calon, balung ketupang, rumbah gile, sasak mentah, jangan-jangan',
          'Meraka godoh tumpi, segehan',
        ],
      },
      {
        target: 'Katur ring Indungi Bajang',
        location: 'Kumarane / Bale',
        items: [
          'Penek abungkul, ulam gerang agung, ayam putih mapanggang, meraka',
          'Nasi pancungan, ulam gerang, ayam putih mapanggang, sambel matah, jangan kacang ranti, tape',
          'Tancebang padang lepas, jinah bolong 505, segehan',
        ],
        jinahBolong: 505,
      },
      {
        target: 'Katur ring Bhuta Ndog Aken',
        location: 'Diwangan marep kangin (menghadap Timur)',
        items: ['Penek abungkul', 'Ulam rumbah gile', 'Segehan'],
      },
    ],
  },

  PAING: {
    pancawara: 'PAING',
    label: 'Pahing',
    dewaWeton: 'Brahma Wetonia',
    penglukatan: {
      location: 'Dikitari api (ring tengahing gni)',
      waterSourceCount: 12,
      pujaName: 'Puja Panglukatan Siwa Agni Gamana',
    },
    offerings: [
      {
        target: 'Katur ring Sedahan Semaya',
        location: 'Kemulan',
        items: [
          'Tumpeng abungkul, ulam sate calon, rumbah gile, meraka godoh tumpi',
          'Nasi pancungan, ulam ayam biying mapanggang, sambel tingkih, jangan gedang',
          'Tancebin padang lepas, jinah bolong 909, segehan',
        ],
        jinahBolong: 909,
      },
      {
        target: 'Katur ring Indungi Bajang',
        location: 'Kumarane / Bale',
        items: [
          'Penek abungkul',
          'Ulam balung ketupang, balung gegending',
          'Segehan',
        ],
      },
      {
        target: 'Katur ring Bhuta Pangkah',
        location: 'Diwangan marep kelod (menghadap Selatan)',
        items: ['Penek abungkul', 'Ulam ayam biying mapanggang', 'Meraka, segehan'],
      },
    ],
  },

  PON: {
    pancawara: 'PON',
    label: 'Pon',
    dewaWeton: 'Mahadewa Wetonia',
    penglukatan: {
      location: 'Di laut (ring banyu sagara)',
      waterSourceCount: 8,
      pujaName: 'Puja Panglukatan Siwa Bharuna Aghni',
    },
    offerings: [
      {
        target: 'Katur ring Sedahan Semaya',
        location: 'Kemulan',
        items: [
          'Nasi aprepatan',
          'Ulam sate calon',
          'Meraka godoh tumpi, segehan',
        ],
      },
      {
        target: 'Katur ring Indungi Bajang',
        location: 'Kumarane',
        items: [
          'Penek abungkul, ulam isin jeron, sate babi akatih',
          'Nasi pancungan, ulam ayam putih siungan mapanggang, balung gegending, calon agung, gerang',
          'Jangan pare, tuwi makalas, sambel tabia, isen atakir',
          'Tancebin padang lepas, jinah bolong 700, segehan',
        ],
        jinahBolong: 700,
      },
      {
        target: 'Katur ring Bhuta Bengawan',
        location: 'Diwangan marep kauh (menghadap Barat)',
        items: [
          'Penek abungkul',
          'Ulam sate calon, rumbah gile',
          'Meraka godoh tumpi, segehan',
        ],
      },
    ],
  },

  WAGE: {
    pancawara: 'WAGE',
    label: 'Wage',
    dewaWeton: 'Wisnu Wetonia',
    penglukatan: {
      location: 'Di pintu masuk rumah (ring jroning lwang)',
      waterSourceCount: 6,
      pujaName: 'Puja Panglukatan Giri Uma Gamana',
    },
    offerings: [
      {
        target: 'Katur ring Sedahan Semaya',
        location: 'Kemulan',
        items: ['Nasi sasahan', 'Meraka', 'Segehan'],
      },
      {
        target: 'Katur ring Indungi Bajang',
        location: 'Kumarane / Bale',
        items: [
          'Penek abungkul, ulam ayam selem mapanggang, lele lindung mapanggang, meraka',
          'Nasi pancungan aron-aron, ulam balung gegending, calon agung, jangan pepe makalas, sambel tabia atakir',
          'Tancebin padang lepas, jinah bolong 400, segehan',
        ],
        jinahBolong: 400,
      },
      {
        target: 'Katur ring Bhuta Wiro',
        location: 'Diwangan marep kaja (menghadap Utara)',
        items: ['Penek abungkul', 'Ulam ayam selem mapanggang', 'Meraka, segehan'],
      },
    ],
  },

  KLIWON: {
    pancawara: 'KLIWON',
    label: 'Kaliwon',
    dewaWeton: 'Siwa Wetonia',
    penglukatan: {
      location: 'Di pinggir sungai atau danau (pinggiring banyu)',
      waterSourceCount: 14,
      pujaName: 'Puja Panglukatan Kalika Gamana',
    },
    frequencyNote:
      'Patut katebusin / mabayuh kantos ping 4 (empat kali) sabilang otonan.',
    offerings: [
      {
        target: 'Katur ring Sedahan Semaya',
        location: 'Kemulan',
        items: [
          'Tumpeng abungkul',
          'Ulam gerang, ayam brumbun mapanggang',
          'Meraka godoh tumpi, segehan',
        ],
      },
      {
        target: 'Katur ring Indungi Bajang',
        location: 'Kumarane',
        items: [
          'Penek abungkul',
          'Ulam gerang agung, kepiting, ketupang agung',
          'Meraka, segehan',
        ],
      },
      {
        target: 'Katur ring Kala Proweni',
        location: 'Di Balene',
        items: [
          'Nasi pancungan, ulam ayam brumbun mapanggang, balung celeng, taluh',
          'Jangan pepe, sambel jahe',
          'Tancebin padang lepas, jinah bolong 800, segehan',
        ],
        jinahBolong: 800,
      },
      {
        target: 'Katur ring Kala Proweni',
        location: 'Di lebuh natahe (halaman / pintu pekarangan)',
        items: ['Penek abungkul', 'Ulam gerang kepiting', 'Meraka, segehan'],
      },
    ],
  },
};

// ============================================================================
// 3. DATASET PENEBUSAN SAPTAWARA (HAL. 14–20)
// ============================================================================

function makeSantunKrepa(soroh: number): SantunKrepaSpec {
  return {
    soroh,
    berasCatu: soroh,
    jinahBolong: soroh * 100,
    benangTukel: soroh,
    taluhBesik: soroh,
    pisangIjas: soroh,
    nyuhBungkul: soroh,
  };
}

export const SAPTAWARA_PENEBUSAN_DATASET: Record<
  SaptawaraKey,
  SaptawaraPenebusanEntry
> = {
  REDITE: {
    saptawara: 'REDITE',
    label: 'Radite (Minggu)',
    dewata: 'Bhatara Indra',
    santunKrepa: makeSantunKrepa(5),
    tebasan: {
      name: 'Tebasan Putih',
      details:
        'Jejaitan sarwa putih, tumpeng putih abungkul, ulam ayam putih mapanggang, mabasa pecel masaur (berbumbu mica ginten), sekar putih 5 suam (lima soroh).',
    },
    sesayut: {
      name: 'Sesayut Kusuma Jati',
      details:
        'Sga putih, ayam putih tulus pinanggang, hembe bawang jahe, geneping raka kadi sesayut.',
      invocationNote: 'Saat memuja sesayut, memohon ke hadapan Bhatara Indra.',
    },
    additionalRitualNotes: ['Katur ring Hyang Guru di Kemulan.'],
    segehanIncluded: true,
  },

  SOMA: {
    saptawara: 'SOMA',
    label: 'Soma (Senin)',
    dewata: 'Bhatari Uma',
    santunKrepa: makeSantunKrepa(4),
    tebasan: {
      name: 'Tebasan Puspa Lingga',
      details:
        'Tumpeng abungkul mapucuk tunjung biru, ulam ayam brumbun mapanggang, mabasa pecel masaur, peresin tebu cemeng, sekar selem 4 suam (petang soroh).',
    },
    sesayut: {
      name: 'Sesayut Citta Rengga',
      details:
        'Sga ireng, ayam ireng pinanggang, embenya mica ginten, geneping raka kadi rakan sesayut.',
      invocationNote: 'Saat memuja sesayut, memohon ke hadapan Bhatari Soma.',
    },
    additionalRitualNotes: ['Katur ring Hyang Guru di Kemulan.'],
    segehanIncluded: true,
  },

  ANGGARA: {
    saptawara: 'ANGGARA',
    label: 'Anggara (Selasa)',
    dewata: 'Bhatara Rudra',
    santunKrepa: makeSantunKrepa(3),
    sesayut: {
      name: 'Tebasan / Sesayut Wira Kusuma',
      details:
        'Nasi barak sada kuning dadi tumpeng abungkul, ulam ayam biying kuning mapukang-pukang magoreng malih wangun urip (atepan), geneping raka kadi sesayut, sekar 3 suam (telung soroh), samsam don landep-landep.',
      invocationNote: 'Diayab 3 kali (ayabin ping 3) menyebut watek Anggara.',
    },
    additionalRitualNotes: [
      'Katur ring Hyang Guru di Kemulan.',
      'Tambahan Pengambeyan dihaturkan di tretepan.',
    ],
    segehanIncluded: true,
  },

  BUDA: {
    saptawara: 'BUDA',
    label: 'Buda (Rabu)',
    dewata: 'Bhatari Uma',
    santunKrepa: makeSantunKrepa(7),
    sesayut: {
      name: 'Tebasan / Sesayut Purna Suka',
      details:
        'Nasi kuning masaur, ulam ayam putih siungan mapukang-pukang magoreng malih wangun urip (atepan), geneping raka kadi sesayut, siratin peresan tebu ratu, sekar 7 suam (pitung soroh), sinawuran sekar dalima wanta.',
    },
    additionalRitualNotes: [
      'Katur ring Hyang Guru di Kemulan.',
      'Catatan khusus: wenang asakap ring Bantang Matyem (tunggak kayu), dyus ing palungan, dilengkapi tumpeng 2 dan ayam pinanggang.',
    ],
    segehanIncluded: true,
  },

  WRASPATI: {
    saptawara: 'WRASPATI',
    label: 'Wrhaspati (Kamis)',
    dewata: 'Bhatara Guru',
    santunKrepa: makeSantunKrepa(8),
    sesayut: {
      name: 'Tebasan / Sesayut Kusuma Ganda Wati',
      details:
        'Nasi dadu dadi tumpeng abungkul, ulam ayam wangkas mapukang-pukang magoreng malih wangun urip, siratin peresan tebu ratu, uyah lunak atakir, geneping raka kadi sesayut.',
    },
    additionalRitualNotes: [
      'Katur ring Hyang Guru di Kemulan.',
      'Wajib ditambah Banten Salah Ukur saat pawetonan Wrhaspati karena bertepatan dengan piodalan Ida Bhatara Guru: tetandingan seperti banten Pangambian ditambah bantal pudak 8 besik.',
      'Ulam Banten Salah Ukur: untuk lanang (laki-laki) memakai bebek maguling; untuk istri (perempuan) memakai ayam mapanggang.',
      'Tata cara setelah natab: ulam dimakan bersama jaja (bantal), sedangkan nasi dimakan bersama biyu (raka-raka).',
    ],
    segehanIncluded: true,
  },

  SUKRA: {
    saptawara: 'SUKRA',
    label: 'Sukra (Jumat)',
    dewata: 'Bhatari Sri',
    santunKrepa: makeSantunKrepa(6),
    sesayut: {
      name: 'Tebasan / Sesayut Wilet Raja',
      details:
        'Nasi mearu yeh cendana dadi tumpeng abungkul mapucuk tunjung biru, ulam ayam sebulu (abu) mapukang-pukang magoreng malih wangun urip, mabasa mica ginten, mabunga cempaka kuning, raka kadi sesayut.',
    },
    additionalRitualNotes: [
      'Katur ring Hyang Guru di Kemulan.',
      'Catatan khusus: asakap ring bangawan (sungai besar) atau di bale pegat.',
    ],
    segehanIncluded: true,
  },

  SANISCARA: {
    saptawara: 'SANISCARA',
    label: 'Saniscara (Sabtu)',
    dewata: 'Bhatari Dhurga',
    santunKrepa: makeSantunKrepa(9),
    sesayut: {
      name: 'Tebasan / Sesayut Kusuma Yuda',
      details:
        'Nasi barak sada kuning dadi tumpeng abungkul, ulam ayam biying kuning mapanggang, genepang raka kadi sesayut.',
    },
    additionalRitualNotes: [
      'Katur ring Hyang Guru di Kemulan.',
      'Dilengkapi Caru maduluran pras, ketipat kelanan, dan sasantuning amastu.',
    ],
    segehanIncluded: true,
  },
};

// ============================================================================
// 4. BANTEN UPASAKSI (HAL. 21), SESAYUT KALA GRA (HAL. 22) & MELIK (HAL. 30)
// ============================================================================

export const UPASAKSI_PEBAYUHAN_ITEMS: readonly string[] = [
  'Upasaksi ke Surya = Pejati',
  'Upasaksi ke Pertiwi = Pejati',
  'Upasaksi ke Saraswati = Pejati',
  'Upasaksi ke Dewan Pancawara = Pejati',
  'Upasaksi ke Dewan Saptawara = Pejati',
  'Katur ke Siwa nunas panglukatan = Pejati',
  'Katur ke Brahma Gni nunas panglukatan Gni = Pejati',
  'Penguntap Taksu = Pejati',
  'Upasaksi pelinggih-pelinggih = Ajuman / canang sari',
  'Banten tataban oton (dapetan, tebasan-tebasan, dll.)',
  'Byakala',
  'Toya mumbul (kelebutan) sesuai jumlah mata air panglukatan Pancawara',
  'Bungkak Nyuh Gading sesuai jumlah orang yang melukat',
  'Segehan sesuai jumlah orang yang melukat',
  'Prayascita = 1',
  'Pakaian pengganti',
];

export const WUKU_URIP_KALA_GRA: Record<WukuKey, number> = {
  SINTA: 7,
  LANDEP: 1,
  UKIR: 4,
  KULANTIR: 6,
  TOLU: 5,
  GUMBREG: 8,
  WARIGA: 9,
  WARIGADEAN: 3,
  JULUNGWANGI: 7,
  SUNGSANG: 1,
  DUNGULAN: 4,
  KUNINGAN: 6,
  LANGKIR: 5,
  MEDANGSIA: 8,
  PUJUT: 9,
  PAHANG: 3,
  KRULUT: 7,
  MERAKIH: 1,
  TAMBIR: 4,
  MEDANGKUNGAN: 6,
  MATAL: 5,
  UYE: 8,
  MENAIL: 9,
  PRANGBAKAT: 3,
  BALA: 7,
  UGU: 1,
  WAYANG: 4,
  KELAWU: 6,
  DUKUT: 5,
  WATUGUNUNG: 8,
};

export const BANTEN_PAWEWEH_MELIK_ITEMS: readonly string[] = [
  'Katur ke Pura Dalem = Pejati',
  'Katur ke Prapati = Pejati',
  'Katur ke Pemuwun Setra = Pejati, Nasi Angkeb, Bubur Pirata',
  'Payuk genah tirta Pura Dalem = 1',
  'Payuk genah tirta Prajapati = 1',
  'Bungkak Gadang = 1',
  'Bungkak Gading = 1',
  'Kasa putih = 1 meter',
];

export const PENEBUSAN_SOURCE_ATTRIBUTION =
  'Rujukan: Pawacakan Pawatekan Wrhaspati Kalpa dan Tenung Alaki Rabi (Ida Bagus Warsaka, S.Sn, M.Si — Griya Tegal Sari Mas, 2022).';

export const PENEBUSAN_DESA_KALA_PATRA_NOTE =
  'Daftar penebusan / penawuran ini disusun sebagai bahan literasi budaya dan catatan persiapan saat mataken. Pelaksanaan pengelukatan, pembacaan puja, serta penyesuaian sarana banten tetap dipuput dan dikonfirmasikan kepada Sulinggih, Griya, atau Jro Mangku sesuai Desa Kala Patra dan dresta setempat.';

// ============================================================================
// 5. BUILDER PENEBUSAN PAWETON LENGKAP
// ============================================================================

export function buildPenebusanPaweton(params: {
  pancawara: PancawaraKey;
  saptawara: SaptawaraKey;
  wukuKey?: WukuKey;
  wukuName?: string;
  isPurnama: boolean;
  isKelahiranMelik?: boolean;
}): PenebusanPawetonResult {
  const pancawara = PANCAWARA_PENEBUSAN_DATASET[params.pancawara];
  const saptawara = SAPTAWARA_PENEBUSAN_DATASET[params.saptawara];

  const kalaGra: KalaGraSpec | null = params.isPurnama && params.wukuKey && params.wukuName
    ? {
        wukuKey: params.wukuKey,
        wukuName: params.wukuName,
        penekCount: WUKU_URIP_KALA_GRA[params.wukuKey],
        baseSummary: `Paweton nemu Purnama dilengkapi Sesayut Kala Gra dengan ${WUKU_URIP_KALA_GRA[params.wukuKey]} penek gempel sesuai Urip Wuku ${params.wukuName}.`,
        components: [
          `Penek gempel mesiwer sebanyak ${WUKU_URIP_KALA_GRA[params.wukuKey]} buah (sesuai Urip Wuku ${params.wukuName}), bermahkota sampian cenik dan beralas don tunjung`,
          'Masing-masing penek diisi lawar mewadah takir, sate, dan kacang komak',
          'Toya ning dalam jembung berisi muncuk dadap 5 katih dan kwangen diikat benang Tridatu, beralas pis bolong 200',
          'Meraka biyu & jaja sejangkep nyane, sampyan naga sari, bersihan, penyeneng, bebuwu, beralas kulit sesayut',
        ],
      }
    : null;

  return {
    pancawara,
    saptawara,
    upasaksiItems: UPASAKSI_PEBAYUHAN_ITEMS.map((item) =>
      item.startsWith('Toya mumbul')
        ? `Toya mumbul = ${pancawara.penglukatan.waterSourceCount} mata air (sesuai bilangan panglukatan ${pancawara.label})`
        : item
    ),
    kalaGra,
    melikAdditions: params.isKelahiranMelik ? BANTEN_PAWEWEH_MELIK_ITEMS : null,
    sourceAttribution: PENEBUSAN_SOURCE_ATTRIBUTION,
    desaKalaPatraNote: PENEBUSAN_DESA_KALA_PATRA_NOTE,
  };
}
