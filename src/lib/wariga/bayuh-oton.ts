import { dayNumberToISO, witaDayNumber } from "./pawukon";
import {
  PENGIDER_IDER_PANCAWARA,
  type PengiderIderEntry,
} from './pewacakan-elements.dataset';
import type {
  PancawaraKey,
  SaptawaraKey,
  SentimentTone,
  WarigaAttributeEntry,
} from './pewacakan.types';
import type { WukuKey, WukuProfileEntry } from './wuku-profiles.dataset';

// ============================================================================
// 1. TIPE DATA PENENTUAN BAYUH OTON
// ============================================================================

export type BayuhRecommendationLevel =
  | 'SAPUH_LEGER'
  | 'BAYUH_KHUSUS'
  | 'BAYUH_PENYEIMBANG'
  | 'OTONAN_REGULER';

export type BayuhTriggerTier = 1 | 2 | 3 | 'KONTEKS';

export type BayuhTriggerCategory =
  | 'WUKU_WAYANG'
  | 'RERAINAN'
  | 'ATRIBUT_KLASIK'
  | 'KONTEKS_KELUARGA';

export interface BayuhTriggerItem {
  id: string;
  tier: BayuhTriggerTier;
  category: BayuhTriggerCategory;
  title: string;
  detail: string;
  priority: 'tinggi' | 'sedang' | 'informasi';
}

export interface BayuhBirthFlags {
  isWukuWayang: boolean;
  isTumpekWayang?: boolean;
  isKajengKliwon: boolean;
  isTumpek: boolean;
  isPurnama: boolean;
  isTilem: boolean;
  isBudaCemeng: boolean;
  isAnggaraKasih: boolean;
  isGalungan?: boolean;
  isKuningan?: boolean;
  isSaraswati?: boolean;
  isPagerwesi?: boolean;
}

/**
 * Faktor kontekstual non-kalender (diisi opsional oleh pengguna via checkbox di Tab 4).
 */
export interface BayuhContextOptions {
  /** Otonan jatuh pada hari Pawukon yang sama dengan orang tua atau saudara sekandung */
  isOtonMatemu: boolean;
  /** Lahir bertepatan dengan gerhana bulan/matahari (Candra/Surya Grahana) */
  isBornDuringEclipse: boolean;
  /** Kondisi khusus keluarga (mis. Kembar Buncing atau petunjuk Sulinggih/Pemangku) */
  hasFamilySpecialBirth: boolean;
  /** Belum pernah melaksanakan upacara Bayuh Oton sebelumnya */
  hasNeverDoneBayuhOton: boolean;
}

export const DEFAULT_BAYUH_CONTEXT_OPTIONS: BayuhContextOptions = {
  isOtonMatemu: false,
  isBornDuringEclipse: false,
  hasFamilySpecialBirth: false,
  hasNeverDoneBayuhOton: false,
};

export interface SaptawaraSesayutRef {
  saptawara: SaptawaraKey;
  dayName: string;
  primarySesayut: string;
  alternateSesayut: string;
  focusMeaning: string;
}

export interface UpakaraOutlineItem {
  id: string;
  name: string;
  role: string;
  requiredFor: 'semua' | 'penyeimbang' | 'sapuh_leger';
}

export type BayuhDateCandidateKind =
  | 'OTONAN_BERIKUTNYA'
  | 'PURNAMA'
  | 'TILEM'
  | 'KAJENG_KLIWON'
  | 'BANYU_PINARUH';

export interface BayuhDateCandidate {
  isoDate: string;
  kind: BayuhDateCandidateKind;
  label: string;
  daysFromReference: number;
  reason: string;
}

/**
 * Kontrak adapter tipis agar `findRecommendedBayuhDates` dapat memakai engine
 * Kalender Bali Phase 2 tanpa menduplikasi rumus Pawukon/Saka.
 */
export interface BayuhCalendarDayProbe {
  isPurnama: boolean;
  isTilem: boolean;
  isKajengKliwon: boolean;
  isBanyuPinaruh: boolean;
}

export interface BayuhOtonInput {
  wuku: Pick<WukuProfileEntry, 'key' | 'name' | 'dewa' | 'pantangan'>;
  saptawara: SaptawaraKey;
  pancawara: PancawaraKey;
  flags: BayuhBirthFlags;
  /** Atribut klasik dari hasil Pewacakan (deteksi otomatis menggunakan `tone === 'waspada'`) */
  ekajalaresi: WarigaAttributeEntry | null;
  rakam: WarigaAttributeEntry;
  pancasuda: WarigaAttributeEntry;
  contextOptions?: Partial<BayuhContextOptions>;
  recommendedDates?: readonly BayuhDateCandidate[];
}

export interface BayuhOtonResult {
  level: BayuhRecommendationLevel;
  badgeLabel: string;
  tone: SentimentTone;
  headline: string;
  summary: string;
  triggers: readonly BayuhTriggerItem[];
  sesayutRef: SaptawaraSesayutRef;
  pengiderIderAlignment: {
    dewa: string;
    arah: string;
    warna: string;
    note: string;
  };
  upakaraOutline: readonly UpakaraOutlineItem[];
  recommendedDates: readonly BayuhDateCandidate[];
  contextApplied: BayuhContextOptions;
  desaKalaPatraNote: string;
}

// ============================================================================
// 2. DATASET REFERENSI TRADISIONAL & DESA KALA PATRA
// ============================================================================

export const BAYUH_DESA_KALA_PATRA_NOTE =
  'Indikasi Bayuh Oton di atas merupakan pembacaan awal berbasis kalender Pawukon dan Saka untuk literasi budaya. Jenis banten, rincian sesayut, tebusan wuku, serta tata cara pengelukatan berbeda-beda mengikuti Desa Kala Patra dan dresta soroh setempat—selalu konfirmasikan langsung kepada Sulinggih, Griya, atau Jro Mangku sebelum melaksanakan upacara.';

export const BAYUH_CONTEXT_LABELS: Record<
  keyof BayuhContextOptions,
  { label: string; helper: string }
> = {
  isOtonMatemu: {
    label: 'Otonan bertemu (Oton Matemu)',
    helper: 'Hari lahir Pawukon sama dengan orang tua atau saudara sekandung.',
  },
  isBornDuringEclipse: {
    label: 'Lahir saat gerhana (Candra / Surya Grahana)',
    helper: 'Kelahiran bertepatan dengan peristiwa gerhana bulan atau matahari.',
  },
  hasFamilySpecialBirth: {
    label: 'Kelahiran khusus keluarga / petunjuk Griya',
    helper: 'Misalnya Kembar Buncing atau pernah menerima saran pebayuhan dari Sulinggih/Pemangku.',
  },
  hasNeverDoneBayuhOton: {
    label: 'Belum pernah melaksanakan Bayuh Oton',
    helper: 'Menambahkan catatan pelaksanaan saat Otonan dewasa bagi yang belum pernah mebayuh.',
  },
};

/**
 * Referensi umum Sesayut penyelarasan berdasarkan Saptawara kelahiran.
 * Penamaan dapat bervariasi antar Griya/lontar; gunakan sebagai bahan diskusi saat mataken.
 */
export const SAPTAWARA_SESAYUT_DATASET: Record<SaptawaraKey, SaptawaraSesayutRef> = {
  REDITE: {
    saptawara: 'REDITE',
    dayName: 'Redite (Minggu)',
    primarySesayut: 'Sesayut Kusuma Dewa',
    alternateSesayut: 'Sesayut Surya / Pageh Urip',
    focusMeaning: 'Menyejukkan sifat tegas serta menguatkan keteduhan dan kewibawaan batin.',
  },
  SOMA: {
    saptawara: 'SOMA',
    dayName: 'Soma (Senin)',
    primarySesayut: 'Sesayut Candra / Merta Dewa',
    alternateSesayut: 'Sesayut Pengulapan',
    focusMeaning: 'Menyelaraskan kepekaan rasa, kejernihan pikiran, dan ketenteraman jiwa.',
  },
  ANGGARA: {
    saptawara: 'ANGGARA',
    dayName: 'Anggara (Selasa)',
    primarySesayut: 'Sesayut Sabuh Rah',
    alternateSesayut: 'Sesayut Bayu / Durmanggala',
    focusMeaning: 'Meredam energi panas atau spontanitas berlebih agar menjadi daya juang yang tenang.',
  },
  BUDA: {
    saptawara: 'BUDA',
    dayName: 'Buda (Rabu)',
    primarySesayut: 'Sesayut Merta Utama',
    alternateSesayut: 'Sesayut Dirgayusa / Pebersihan',
    focusMeaning: 'Menjaga keseimbangan kecerdasan, ketelitian, serta kelancaran penghidupan.',
  },
  WRASPATI: {
    saptawara: 'WRASPATI',
    dayName: 'Wraspati (Kamis)',
    primarySesayut: 'Sesayut Guru / Merta Sari',
    alternateSesayut: 'Sesayut Dirgayusa Bhumi',
    focusMeaning: 'Menguatkan kebijaksanaan, keteguhan tujuan, dan kerendahan hati.',
  },
  SUKRA: {
    saptawara: 'SUKRA',
    dayName: 'Sukra (Jumat)',
    primarySesayut: 'Sesayut Panca Lingga',
    alternateSesayut: 'Sesayut Amerta Sari',
    focusMeaning: 'Menjaga harmoni relasi, ketulusan kasih, serta keseimbangan pengelolaan rezeki.',
  },
  SANISCARA: {
    saptawara: 'SANISCARA',
    dayName: 'Saniscara (Sabtu)',
    primarySesayut: 'Sesayut Lara Melarad',
    alternateSesayut: 'Sesayut Sudamala / Pageh Urip',
    focusMeaning: 'Menetralisir beban batin, kelelahan, serta meneguhkan daya tahan hidup.',
  },
};

const UPAKARA_BASE_ITEMS: readonly UpakaraOutlineItem[] = [
  {
    id: 'banten_otonan',
    name: 'Banten Otonan & Pengambeyan',
    role: 'Sarana inti ungkapan syukur kelahiran serta penyelarasan diri dengan Kanda Pat dan leluhur.',
    requiredFor: 'semua',
  },
  {
    id: 'byakala_prayascita',
    name: 'Byakala & Prayascita',
    role: 'Pembersihan lahir-batin dari unsur mala atau kekeruhan energi sebelum penyelarasan utama.',
    requiredFor: 'penyeimbang',
  },
  {
    id: 'tirtha_pengelukatan',
    name: 'Tirtha Pengelukatan & Sesayut Penyeimbang',
    role: 'Penyejuk watak dan penebusan rintangan (baya) sesuai Saptawara, Wuku, dan petunjuk Sulinggih.',
    requiredFor: 'penyeimbang',
  },
  {
    id: 'wayang_sapuh_leger',
    name: 'Pementasan Wayang Kulit & Tirtha Sapuh Leger',
    role: 'Ruwatan khusus tradisi Lontar Kala Tattwa bagi kelahiran Wuku Wayang (khususnya Tumpek Wayang) yang dipuput oleh Dalang Sapuh Leger.',
    requiredFor: 'sapuh_leger',
  },
];

// ============================================================================
// 3. FUNGSI EVALUASI INDIKASI BAYUH OTON (3 TIER + KONTEKS)
// ============================================================================

function collectTriggers(
  input: BayuhOtonInput,
  context: BayuhContextOptions
): BayuhTriggerItem[] {
  const triggers: BayuhTriggerItem[] = [];
  const { wuku, flags, ekajalaresi, rakam, pancasuda } = input;

  // --- TIER 1: WUKU WAYANG / SAPUH LEGER ---
  const isWukuWayang = flags.isWukuWayang || wuku.key === ('WAYANG' as WukuKey);
  const isTumpekWayang =
    flags.isTumpekWayang ??
    (isWukuWayang && input.saptawara === 'SANISCARA' && input.pancawara === 'KLIWON');

  if (isWukuWayang) {
    triggers.push({
      id: isTumpekWayang ? 'tumpek_wayang' : 'wuku_wayang',
      tier: 1,
      category: 'WUKU_WAYANG',
      title: isTumpekWayang
        ? 'Kelahiran Tumpek Wayang (Saniscara Kliwon Wayang)'
        : 'Kelahiran Wuku Wayang',
      detail: isTumpekWayang
        ? 'Dalam tradisi Lontar Kala Tattwa, kelahiran tepat pada Tumpek Wayang merupakan indikasi utama pelaksanaan upacara Bayuh Oton Sapuh Leger.'
        : 'Kelahiran dalam rentang Wuku Wayang di sebagian besar tradisi Bali dianjurkan berkonsultasi mengenai ruwatan/pengelukatan Sapuh Leger sesuai dresta setempat.',
      priority: 'tinggi',
    });
  }

  // --- TIER 2: RERAINAN / HARI SUCI KELAHIRAN ---
  const rerainanChecks: ReadonlyArray<{
    active: boolean;
    id: string;
    title: string;
    detail: string;
  }> = [
    {
      active: flags.isKajengKliwon,
      id: 'kajeng_kliwon',
      title: 'Kelahiran Kajeng Kliwon',
      detail: 'Hari pertemuan energi bhuta dan kesucian; lazim diiringi pengelukatan penyeimbang agar kepekaan batin tetap teduh.',
    },
    {
      active: flags.isTumpek && !isTumpekWayang,
      id: 'tumpek',
      title: `Kelahiran Tumpek (${wuku.name})`,
      detail: 'Jatuh pada Saniscara Kliwon (Tumpek); tradisi menganjurkan penyelarasan otonan yang khidmat sesuai makna Tumpek terkait.',
    },
    {
      active: flags.isAnggaraKasih,
      id: 'anggara_kasih',
      title: 'Kelahiran Anggara Kasih (Anggara Kliwon)',
      detail: 'Hari suci penyucian diri; kerap disarankan pengelukatan untuk menyejukkan energi dinamis kelahiran Anggara.',
    },
    {
      active: flags.isBudaCemeng,
      id: 'buda_cemeng',
      title: 'Kelahiran Buda Cemeng (Buda Wage)',
      detail: 'Hari pemujaan keteguhan batin dan kemakmuran; baik diselaraskan melalui otonan dan pengelukatan sederhana.',
    },
    {
      active: flags.isPurnama,
      id: 'purnama',
      title: 'Kelahiran Purnama',
      detail: 'Bertepatan dengan puncak bulan terang; dalam tradisi dipandang memiliki aura terang yang baik dijaga keselarasan batinnya.',
    },
    {
      active: flags.isTilem,
      id: 'tilem',
      title: 'Kelahiran Tilem',
      detail: 'Bertepatan dengan puncak bulan mati (penyucian); dianjurkan penyejukan batin melalui tirtha pengelukatan.',
    },
    {
      active: Boolean(flags.isGalungan),
      id: 'galungan',
      title: 'Kelahiran Hari Raya Galungan',
      detail: 'Kelahiran pada rerainan ageng kemenangan dharma; disarankan berkonsultasi mengenai tata cara otonan dan pebayuhan bila bertepatan.',
    },
    {
      active: Boolean(flags.isKuningan),
      id: 'kuningan',
      title: 'Kelahiran Hari Raya Kuningan',
      detail: 'Bertepatan dengan Hari Raya Kuningan; lazim diselaraskan dengan doa syukur dan pengelukatan sesuai dresta keluarga.',
    },
    {
      active: Boolean(flags.isSaraswati),
      id: 'saraswati',
      title: 'Kelahiran Hari Raya Saraswati',
      detail: 'Jatuh pada Saniscara Umanis Watugunung (turunnya ilmu pengetahuan); baik diiringi pengelukatan kejernihan pikiran.',
    },
    {
      active: Boolean(flags.isPagerwesi),
      id: 'pagerwesi',
      title: 'Kelahiran Hari Raya Pagerwesi',
      detail: 'Hari pemuliaan keteguhan batin (Sang Hyang Pramesti Guru); sangat selaras dengan penyucian diri saat otonan.',
    },
  ];

  for (const item of rerainanChecks) {
    if (item.active) {
      triggers.push({
        id: item.id,
        tier: 2,
        category: 'RERAINAN',
        title: item.title,
        detail: item.detail,
        priority: 'sedang',
      });
    }
  }

  // --- TIER 3: ATRIBUT KLASIK BERNADA WASPADA ---
  if (ekajalaresi && ekajalaresi.tone === 'waspada') {
    triggers.push({
      id: `ekajalaresi_${ekajalaresi.id}`,
      tier: 3,
      category: 'ATRIBUT_KLASIK',
      title: `Ekajalaresi: ${ekajalaresi.name}`,
      detail: `${ekajalaresi.description.id} Dalam tradisi Wariga, atribut ini menjadi salah satu pertimbangan untuk Bayuh Penyeimbang / Pengelukatan.`,
      priority: 'sedang',
    });
  }

  if (rakam.tone === 'waspada') {
    triggers.push({
      id: `rakam_${rakam.id}`,
      tier: 3,
      category: 'ATRIBUT_KLASIK',
      title: `Rakam: ${rakam.name}`,
      detail: `${rakam.description.id} Penyejukan otonan bertujuan meredam potensi hambatan yang dilambangkan oleh Rakam ini.`,
      priority: 'informasi',
    });
  }

  if (pancasuda.tone === 'waspada') {
    triggers.push({
      id: `pancasuda_${pancasuda.id}`,
      tier: 3,
      category: 'ATRIBUT_KLASIK',
      title: `Pancasuda: ${pancasuda.name}`,
      detail: `${pancasuda.description.id} Dapat diselaraskan melalui pengelukatan dan pembiasaan sikap hidup seimbang.`,
      priority: 'informasi',
    });
  }

  // --- FAKTOR KONTEKSTUAL OPSIONAL (NON-KALENDER) ---
  if (context.isOtonMatemu) {
    triggers.push({
      id: 'ctx_oton_matemu',
      tier: 'KONTEKS',
      category: 'KONTEKS_KELUARGA',
      title: 'Faktor Konteks: Otonan Bertemu (Oton Matemu)',
      detail: 'Pertemuan otonan yang sama dalam satu keluarga inti lazimnya memerlukan penyeimbangan (Bayuh Patemuan / Oton) atas petunjuk Griya atau Pemangku.',
      priority: 'tinggi',
    });
  }

  if (context.isBornDuringEclipse) {
    triggers.push({
      id: 'ctx_eclipse',
      tier: 'KONTEKS',
      category: 'KONTEKS_KELUARGA',
      title: 'Faktor Konteks: Kelahiran Saat Gerhana',
      detail: 'Dalam tradisi Wariga, kelahiran saat Candra/Surya Grahana umumnya dianjurkan melaksanakan pengelukatan dan bayuh penyeimbang.',
      priority: 'tinggi',
    });
  }

  if (context.hasFamilySpecialBirth) {
    triggers.push({
      id: 'ctx_family_special',
      tier: 'KONTEKS',
      category: 'KONTEKS_KELUARGA',
      title: 'Faktor Konteks: Kelahiran Khusus Keluarga',
      detail: 'Kondisi khusus seperti Kembar Buncing atau saran Griya memerlukan tata cara pebayuhan tersendiri sesuai dresta setempat.',
      priority: 'tinggi',
    });
  }

  return triggers;
}

export function evaluateBayuhOton(input: BayuhOtonInput): BayuhOtonResult {
  const contextApplied: BayuhContextOptions = {
    ...DEFAULT_BAYUH_CONTEXT_OPTIONS,
    ...input.contextOptions,
  };

  const triggers = collectTriggers(input, contextApplied);
  const sesayutRef = SAPTAWARA_SESAYUT_DATASET[input.saptawara];
  const pengider: PengiderIderEntry = PENGIDER_IDER_PANCAWARA[input.pancawara];

  const hasTier1 = triggers.some((t) => t.tier === 1);
  const hasTier2 = triggers.some((t) => t.tier === 2);
  const hasHighContext = triggers.some(
    (t) => t.tier === 'KONTEKS' && t.priority === 'tinggi'
  );
  const hasTier3 = triggers.some((t) => t.tier === 3);

  let level: BayuhRecommendationLevel;
  let badgeLabel: string;
  let tone: SentimentTone;
  let headline: string;
  let summary: string;

  if (hasTier1) {
    level = 'SAPUH_LEGER';
    badgeLabel = 'Indikasi Bayuh Khusus (Sapuh Leger)';
    tone = 'waspada';
    headline = 'Terdeteksi Kelahiran Wuku Wayang — Tradisi Sapuh Leger';
    summary =
      'Hari lahir berada pada Wuku Wayang. Sesuai tradisi Bali, sangat dianjurkan berkonsultasi dengan Sulinggih atau Dalang Sapuh Leger terkait pelaksanaan ruwatan/pengelukatan Sapuh Leger.';
  } else if (hasTier2 || hasHighContext) {
    level = 'BAYUH_KHUSUS';
    badgeLabel = 'Indikasi Bayuh Oton & Pengelukatan';
    tone = 'netral';
    headline = 'Terdeteksi Hari Kelahiran Khusus / Rerainan';
    summary =
      'Terdapat indikasi kelahiran pada hari suci (Rerainan) atau konteks keluarga tertentu. Tradisi menyarankan pelaksanaan Bayuh Oton dan Pengelukatan penyeimbang sesuai dresta setempat.';
  } else if (hasTier3) {
    level = 'BAYUH_PENYEIMBANG';
    badgeLabel = 'Saran Bayuh Penyeimbang (Opsional)';
    tone = 'netral';
    headline = 'Terdapat Atribut Klasik Bernada Waspada';
    summary =
      'Beberapa atribut Pewacakan (Ekajalaresi/Rakam/Pancasuda) memberi catatan kehati-hatian. Anda dapat menyertakan pengelukatan dan Sesayut penyeimbang saat melaksanakan Otonan.';
  } else {
    level = 'OTONAN_REGULER';
    badgeLabel = 'Otonan Reguler';
    tone = 'positif';
    headline = 'Tidak Ada Indikasi Bayuh Khusus dari Kalender';
    summary =
      'Berdasarkan kalender Pawukon dan Saka, cukup melaksanakan Otonan rutin setiap 210 hari sebagai ungkapan syukur kelahiran. Pengelukatan sederhana tetap baik dilakukan secara sukarela.';
  }

  if (contextApplied.hasNeverDoneBayuhOton && level !== 'OTONAN_REGULER') {
    summary +=
      ' Karena ditandai belum pernah mebayuh, pelaksanaannya tetap dapat dilakukan pada usia dewasa bertepatan dengan Otonan berikutnya atau hari baik pengelukatan.';
  }

  // Susun garis besar sarana secara proporsional sesuai level indikasi
  const upakaraOutline: UpakaraOutlineItem[] = UPAKARA_BASE_ITEMS.filter((item) => {
    if (item.requiredFor === 'semua') return true;
    if (item.requiredFor === 'penyeimbang') return level !== 'OTONAN_REGULER';
    if (item.requiredFor === 'sapuh_leger') return level === 'SAPUH_LEGER';
    return false;
  }).map((item) => {
    if (item.id === 'tirtha_pengelukatan') {
      return {
        ...item,
        name: `Tirtha Pengelukatan & ${sesayutRef.primarySesayut}`,
        role: `${item.role} Referensi umum hari ${sesayutRef.dayName}: ${sesayutRef.primarySesayut} (alternatif: ${sesayutRef.alternateSesayut}).`,
      };
    }
    return item;
  });

  return {
    level,
    badgeLabel,
    tone,
    headline,
    summary,
    triggers,
    sesayutRef,
    pengiderIderAlignment: {
      dewa: pengider.dewa,
      arah: `${pengider.arah} (${pengider.arahSanskerta})`,
      warna: pengider.warna,
      note: `Dalam pemujaan penyelarasan kelahiran ${input.wuku.name}, fokus pengayoman dikaitkan dengan ${input.wuku.dewa} serta unsur Pengider-ider ${pengider.dewa} (${pengider.arah}, warna ${pengider.warna}).`,
    },
    upakaraOutline,
    recommendedDates: input.recommendedDates ?? [],
    contextApplied,
    desaKalaPatraNote: BAYUH_DESA_KALA_PATRA_NOTE,
  };
}

// ============================================================================
// 4. REKOMENDASI TANGGAL PELAKSANAAN (OTONAN + HARI PENGELUKATAN TERDEKAT)
// ============================================================================

/**
 * Mengumpulkan rekomendasi tanggal pelaksanaan Bayuh Oton / Pengelukatan:
 * 1) Selalu menempatkan Otonan berikutnya di urutan pertama (waktu paling utama).
 * 2) Menambahkan hingga `maxAdditionalDates` hari baik pengelukatan terdekat
 *    (Banyu Pinaruh, Purnama, Tilem, Kajeng Kliwon) dalam rentang `lookaheadDays`.
 */
export function findRecommendedBayuhDates(params: {
  referenceDate?: Date;
  nextOtonanDate: Date;
  probeDay: (date: Date) => BayuhCalendarDayProbe;
  lookaheadDays?: number;
  maxAdditionalDates?: number;
}): BayuhDateCandidate[] {
  const {
    referenceDate = new Date(),
    nextOtonanDate,
    probeDay,
    lookaheadDays = 60,
    maxAdditionalDates = 3,
  } = params;

  const referenceDay = witaDayNumber(referenceDate);
  const otonanDay = witaDayNumber(nextOtonanDate);
  const otonanIso = dayNumberToISO(otonanDay);

  const results: BayuhDateCandidate[] = [
    {
      isoDate: otonanIso,
      kind: 'OTONAN_BERIKUTNYA',
      label: 'Otonan Berikutnya (Utama)',
      daysFromReference: Math.max(0, otonanDay - referenceDay),
      reason:
        'Waktu paling lazim dan ideal untuk melaksanakan Bayuh Oton bersamaan dengan peringatan hari kelahiran Pawukon.',
    },
  ];

  const addedIso = new Set<string>([otonanIso]);
  const addedKinds = new Set<BayuhDateCandidateKind>();
  let extraCount = 0;

  for (let offset = 1; offset <= lookaheadDays && extraCount < maxAdditionalDates; offset += 1) {
    const isoDate = dayNumberToISO(referenceDay + offset);
    const candidateDate = new Date(isoDate + "T00:00:00+08:00");
    if (addedIso.has(isoDate)) continue;

    const probe = probeDay(candidateDate);

    let match: { kind: BayuhDateCandidateKind; label: string; reason: string } | null = null;

    if (probe.isBanyuPinaruh && !addedKinds.has('BANYU_PINARUH')) {
      match = {
        kind: 'BANYU_PINARUH',
        label: 'Banyu Pinaruh',
        reason: 'Hari penyucian diri dengan air suci sehari setelah Saraswati; sangat baik untuk pengelukatan.',
      };
    } else if (probe.isPurnama && !addedKinds.has('PURNAMA')) {
      match = {
        kind: 'PURNAMA',
        label: 'Purnama',
        reason: 'Puncak bulan terang yang penuh aura kesucian; pilihan populer untuk pengelukatan dan pebayuhan.',
      };
    } else if (probe.isTilem && !addedKinds.has('TILEM')) {
      match = {
        kind: 'TILEM',
        label: 'Tilem',
        reason: 'Puncak bulan mati yang dimaknai sebagai momentum peleburan mala dan penyucian batin.',
      };
    } else if (probe.isKajengKliwon && !addedKinds.has('KAJENG_KLIWON')) {
      match = {
        kind: 'KAJENG_KLIWON',
        label: 'Kajeng Kliwon',
        reason: 'Hari penyelarasan unsur bhuta dan kesucian; sering dipakai untuk pengelukatan penyeimbang.',
      };
    }

    if (match) {
      results.push({
        isoDate,
        kind: match.kind,
        label: match.label,
        daysFromReference: offset,
        reason: match.reason,
      });
      addedIso.add(isoDate);
      addedKinds.add(match.kind);
      extraCount += 1;
    }
  }

  return results;
}