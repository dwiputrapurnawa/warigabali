import {
  PENGIDER_IDER_PANCAWARA,
  type PengiderIderEntry,
} from './pewacakan-elements.dataset';
import type {
  PancawaraKey,
  SaptawaraKey,
  SentimentTone,
  UripTotal,
} from './pewacakan.types';

// ============================================================================
// 1. TIPE DATA PETEMON MULTI-METODE
// ============================================================================

export type PetemonBagi4Key = 'SRI' | 'DANA' | 'LARA' | 'PATI';
export type PetemonBagi5Key = 'SRI' | 'LUNGGUH' | 'GEDONG' | 'LARA' | 'PATI';
export type PancawaraHarmonyKey =
  | 'SEIRAMA'
  | 'PENYEIMBANG_TENGAH'
  | 'SALING_MELENGKAPI'
  | 'POROS_KONTRAS';

export type PetemonOverallTier =
  | 'sangat_selaras'
  | 'selaras_dinamis'
  | 'perlu_penyelarasan';

export interface PetemonMethodEntry<K extends string> {
  key: K;
  name: string;
  shortMeaning: string;
  tone: SentimentTone;
  description: string;
  advice: string;
}

export interface PetemonRemainderEntry<K extends string>
  extends PetemonMethodEntry<K> {
  remainder: number;
}

export interface PetemonPersonInput {
  label?: string;
  birthDateISO: string;
  saptawara: SaptawaraKey;
  pancawara: PancawaraKey;
  uripSaptawara: number;
  uripPancawara: number;
  uripTotal: UripTotal;
}

export interface PetemonPersonSummary extends PetemonPersonInput {
  pengiderIder: PengiderIderEntry;
}

export interface PetemonResult {
  personA: PetemonPersonSummary;
  personB: PetemonPersonSummary;
  /** Rentang pasti: 14 (7 + 7) hingga 36 (18 + 18) */
  combinedUrip: number;
  bagi4: {
    divisor: 4;
    remainder: 0 | 1 | 2 | 3;
    entry: PetemonRemainderEntry<PetemonBagi4Key>;
  };
  bagi5: {
    divisor: 5;
    remainder: 0 | 1 | 2 | 3 | 4;
    entry: PetemonRemainderEntry<PetemonBagi5Key>;
  };
  pancawaraHarmony: {
    entry: PetemonMethodEntry<PancawaraHarmonyKey>;
    directionPairLabel: string;
    elementPairLabel: string;
  };
  overall: {
    tier: PetemonOverallTier;
    label: string;
    tone: SentimentTone;
    summary: string;
  };
  disclaimer: string;
}

export const PETEMON_CULTURAL_DISCLAIMER =
  'Perhitungan Petemon disajikan sebagai literasi budaya dan refleksi tradisional Wariga Bali, bukan penentu mutlak kecocokan. Keharmonisan hubungan tetap dibangun melalui komunikasi terbuka, saling menghormati, dan komitmen bersama.';

// ============================================================================
// 2. DATASET TENUNG URIP BAGI 4 (SRI, DANA, LARA, PATI)
// ============================================================================

export const PETEMON_BAGI4_DATASET: Record<
  PetemonBagi4Key,
  PetemonRemainderEntry<PetemonBagi4Key>
> = {
  SRI: {
    key: 'SRI',
    remainder: 1,
    name: 'Sri',
    shortMeaning: 'Kemakmuran & ketenteraman',
    tone: 'positif',
    description:
      'Melambangkan keselarasan rezeki, kehangatan rumah tangga, dan kemudahan membangun kestabilan hidup bersama.',
    advice:
      'Rawat rasa syukur, kelola keuangan secara transparan, dan terus jaga keakraban komunikasi.',
  },
  DANA: {
    key: 'DANA',
    remainder: 2,
    name: 'Dana',
    shortMeaning: 'Kecukupan & kelancaran usaha',
    tone: 'positif',
    description:
      'Melambangkan dukungan kuat pada kerja sama materi, produktivitas bersama, serta kemampuan saling menopang kebutuhan hidup.',
    advice:
      'Seimbangkan fokus mencari penghidupan dengan waktu berkualitas agar ikatan batin tetap hangat.',
  },
  LARA: {
    key: 'LARA',
    remainder: 3,
    name: 'Lara',
    shortMeaning: 'Ujian kesabaran & dinamika rasa',
    tone: 'waspada',
    description:
      'Menandakan perlunya kesabaran ekstra menghadapi perbedaan sifat, tekanan hidup, atau fluktuasi emosi di beberapa fase.',
    advice:
      'Biasakan menyelesaikan salah paham secara tenang sejak dini dan jaga kebiasaan saling mendukung saat kondisi melelahkan.',
  },
  PATI: {
    key: 'PATI',
    remainder: 0,
    name: 'Pati',
    shortMeaning: 'Tantangan besar & perlunya kebijaksanaan',
    tone: 'waspada',
    description:
      'Dalam tradisi Wariga, kategori ini menjadi pengingat untuk lebih berhati-hati menjaga ego, kesepakatan, serta keseimbangan peran agar tidak mudah retak.',
    advice:
      'Perkuat pondasi komunikasi, tetapkan batasan sehat, dan sikapi perbedaan sebagai latihan kedewasaan bersama.',
  },
};

const PETEMON_BAGI4_BY_MOD: Record<0 | 1 | 2 | 3, PetemonBagi4Key> = {
  1: 'SRI',
  2: 'DANA',
  3: 'LARA',
  0: 'PATI',
};

// ============================================================================
// 3. DATASET TENUNG URIP BAGI 5 (SRI, LUNGGUH, GEDONG, LARA, PATI)
// ============================================================================

export const PETEMON_BAGI5_DATASET: Record<
  PetemonBagi5Key,
  PetemonRemainderEntry<PetemonBagi5Key>
> = {
  SRI: {
    key: 'SRI',
    remainder: 1,
    name: 'Sri',
    shortMeaning: 'Rezeki & keharmonisan',
    tone: 'positif',
    description:
      'Menggambarkan kecenderungan hidup rukun, saling mendukung, serta terbukanya pintu rezeki dari kerja sama yang harmonis.',
    advice:
      'Pertahankan kebiasaan saling menghargai dalam hal-hal sederhana sehari-hari.',
  },
  LUNGGUH: {
    key: 'LUNGGUH',
    remainder: 2,
    name: 'Lungguh',
    shortMeaning: 'Kedudukan & kehormatan sosial',
    tone: 'positif',
    description:
      'Melambangkan potensi meraih kestabilan posisi, dihormati di lingkungan sekitar, dan kuat dalam peran sosial maupun keluarga.',
    advice:
      'Tetap rendah hati saat mencapai kemajuan dan jadikan kesuksesan sebagai sarana bermanfaat bagi sekitar.',
  },
  GEDONG: {
    key: 'GEDONG',
    remainder: 3,
    name: 'Gedong',
    shortMeaning: 'Kemapanan & pengelolaan aset',
    tone: 'positif',
    description:
      'Melambangkan kecakapan membangun aset jangka panjang, kecukupan sandang-pangan, serta rasa aman dalam rumah tangga.',
    advice:
      'Susun perencanaan keuangan bersama secara disiplin sekaligus sisihkan ruang untuk berbagi.',
  },
  LARA: {
    key: 'LARA',
    remainder: 4,
    name: 'Lara',
    shortMeaning: 'Latihan empati & ketahanan',
    tone: 'waspada',
    description:
      'Mengingatkan adanya potensi ujian kesehatan, kelelahan batin, atau gesekan kecil yang memerlukan ketenangan sikap.',
    advice:
      'Prioritaskan pola hidup seimbang, empati saat pasangan sedang tertekan, dan hindari keputusan saat emosi memuncak.',
  },
  PATI: {
    key: 'PATI',
    remainder: 0,
    name: 'Pati',
    shortMeaning: 'Pengingat kewaspadaan & kompromi',
    tone: 'waspada',
    description:
      'Menjadi sinyal tradisional agar kedua pihak ekstra bijak menjaga kepercayaan, menurunkan keras kepala, dan menghindari konflik berkepanjangan.',
    advice:
      'Bangun kebiasaan dialog jujur secara berkala dan libatkan kebijaksanaan keluarga atau penasihat tepercaya saat menghadapi keputusan besar.',
  },
};

const PETEMON_BAGI5_BY_MOD: Record<0 | 1 | 2 | 3 | 4, PetemonBagi5Key> = {
  1: 'SRI',
  2: 'LUNGGUH',
  3: 'GEDONG',
  4: 'LARA',
  0: 'PATI',
};

// ============================================================================
// 4. KESELARASAN PENGIDER-IDER PANCAWARA (ARAH & PANCA DEWATA)
// ============================================================================

export const PANCAWARA_HARMONY_DATASET: Record<
  PancawaraHarmonyKey,
  PetemonMethodEntry<PancawaraHarmonyKey>
> = {
  SEIRAMA: {
    key: 'SEIRAMA',
    name: 'Seirama (Satu Arah)',
    shortMeaning: 'Frekuensi karakter & arah selaras',
    tone: 'positif',
    description:
      'Kedua pihak berbagi Pancawara dan arah Pengider-ider yang sama sehingga cara pandang, tempo kerja, dan nilai dasar cenderung cepat menyatu.',
    advice:
      'Karena sifat dasarnya mirip, sadari kelemahan yang sama-sama dimiliki agar tidak saling menguatkan sikap keras kepala.',
  },
  PENYEIMBANG_TENGAH: {
    key: 'PENYEIMBANG_TENGAH',
    name: 'Penyeimbang Madya (Pusat)',
    shortMeaning: 'Kliwon menjadi poros penengah',
    tone: 'positif',
    description:
      'Salah satu pihak berunsur Kliwon (Tengah / Bhatara Siwa) yang dalam filosofi Pengider-ider berperan sebagai titik temu dan penyeimbang empat penjuru.',
    advice:
      'Manfaatkan keluwesan pihak Kliwon sebagai penenang diskusi, sambil tetap menjaga pembagian peran yang adil dan setara.',
  },
  SALING_MELENGKAPI: {
    key: 'SALING_MELENGKAPI',
    name: 'Saling Melengkapi (Berdampingan)',
    shortMeaning: 'Alur arah mengalir harmonis',
    tone: 'positif',
    description:
      'Posisi arah Pengider-ider berdampingan (seperti Timur–Selatan atau Barat–Utara), menciptakan kolaborasi alami di mana kekuatan satu pihak menopang sisi lain.',
    advice:
      'Hargai gaya komunikasi yang sedikit berbeda sebagai pelengkap strategi dalam keluarga maupun usaha bersama.',
  },
  POROS_KONTRAS: {
    key: 'POROS_KONTRAS',
    name: 'Poros Kontras (Berlawanan Arah)',
    shortMeaning: 'Saling menyeimbangkan kutub berbeda',
    tone: 'netral',
    description:
      'Berada pada sumbu berhadapan (Timur–Barat atau Selatan–Utara). Perbedaan watak terasa kontras, namun dapat membentuk keseimbangan kuat bila dikelola dengan dewasa.',
    advice:
      'Lihat perbedaan tempo dan pendekatan sebagai penyeimbang—bukan pertentangan—dengan menyepakati aturan komunikasi sejak awal.',
  },
};

const CARDINAL_RING_INDEX: Partial<Record<PancawaraKey, number>> = {
  UMANIS: 0, // Timur (Purwa)
  PAING: 1,  // Selatan (Daksina)
  PON: 2,    // Barat (Pascima)
  WAGE: 3,   // Utara (Uttara)
};

export function classifyPancawaraHarmony(
  pancawaraA: PancawaraKey,
  pancawaraB: PancawaraKey
): PetemonMethodEntry<PancawaraHarmonyKey> {
  if (pancawaraA === pancawaraB) {
    return PANCAWARA_HARMONY_DATASET.SEIRAMA;
  }

  if (pancawaraA === 'KLIWON' || pancawaraB === 'KLIWON') {
    return PANCAWARA_HARMONY_DATASET.PENYEIMBANG_TENGAH;
  }

  const idxA = CARDINAL_RING_INDEX[pancawaraA];
  const idxB = CARDINAL_RING_INDEX[pancawaraB];

  if (idxA !== undefined && idxB !== undefined) {
    const distance = Math.abs(idxA - idxB);
    // Jarak 2 pada lingkaran 4 arah berarti poros berhadapan (Timur-Barat / Selatan-Utara)
    if (distance === 2) {
      return PANCAWARA_HARMONY_DATASET.POROS_KONTRAS;
    }
  }

  return PANCAWARA_HARMONY_DATASET.SALING_MELENGKAPI;
}

// ============================================================================
// 5. FUNGSI EVALUASI PETEMON MULTI-METODE
// ============================================================================

function synthesizeOverallPetemon(
  tones: readonly SentimentTone[]
): PetemonResult['overall'] {
  const positiveCount = tones.filter((t) => t === 'positif').length;
  const cautionCount = tones.filter((t) => t === 'waspada').length;

  if (positiveCount >= 2 && cautionCount === 0) {
    return {
      tier: 'sangat_selaras',
      label: 'Sangat Selaras',
      tone: 'positif',
      summary:
        'Ketiga metode tradisional menunjukkan dukungan kuat terhadap keharmonisan, kestabilan, dan saling melengkapi.',
    };
  }

  if (cautionCount >= 2) {
    return {
      tier: 'perlu_penyelarasan',
      label: 'Perlu Penyelarasan Sadar',
      tone: 'waspada',
      summary:
        'Beberapa metode memberi catatan kewaspadaan; gunakan ini sebagai pengingat untuk mempererat komunikasi, kesabaran, dan kesepakatan bersama.',
    };
  }

  return {
    tier: 'selaras_dinamis',
    label: 'Selaras & Dinamis',
    tone: 'netral',
    summary:
      'Memiliki perpaduan potensi dukungan sekaligus ruang bertumbuh; keharmonisan akan optimal bila perbedaan sifat dikelola secara terbuka.',
  };
}

export function evaluatePetemon(
  personA: PetemonPersonInput,
  personB: PetemonPersonInput
): PetemonResult {
  const pengiderA = PENGIDER_IDER_PANCAWARA[personA.pancawara];
  const pengiderB = PENGIDER_IDER_PANCAWARA[personB.pancawara];

  const combinedUrip = personA.uripTotal + personB.uripTotal;

  const rem4 = (combinedUrip % 4) as 0 | 1 | 2 | 3;
  const bagi4Entry = PETEMON_BAGI4_DATASET[PETEMON_BAGI4_BY_MOD[rem4]];

  const rem5 = (combinedUrip % 5) as 0 | 1 | 2 | 3 | 4;
  const bagi5Entry = PETEMON_BAGI5_DATASET[PETEMON_BAGI5_BY_MOD[rem5]];

  const harmonyEntry = classifyPancawaraHarmony(
    personA.pancawara,
    personB.pancawara
  );

  const overall = synthesizeOverallPetemon([
    bagi4Entry.tone,
    bagi5Entry.tone,
    harmonyEntry.tone,
  ]);

  return {
    personA: { ...personA, pengiderIder: pengiderA },
    personB: { ...personB, pengiderIder: pengiderB },
    combinedUrip,
    bagi4: {
      divisor: 4,
      remainder: rem4,
      entry: bagi4Entry,
    },
    bagi5: {
      divisor: 5,
      remainder: rem5,
      entry: bagi5Entry,
    },
    pancawaraHarmony: {
      entry: harmonyEntry,
      directionPairLabel: `${pengiderA.arah} (${pengiderA.arahSanskerta}) × ${pengiderB.arah} (${pengiderB.arahSanskerta})`,
      elementPairLabel: `${pengiderA.dewa} (${pengiderA.warna}) × ${pengiderB.dewa} (${pengiderB.warna})`,
    },
    overall,
    disclaimer: PETEMON_CULTURAL_DISCLAIMER,
  };
}