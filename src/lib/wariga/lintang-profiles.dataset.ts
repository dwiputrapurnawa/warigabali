import type { LintangKey, LintangProfileEntry, PancawaraKey, SaptawaraKey } from './pewacakan.types';
export type { LintangProfileEntry } from './pewacakan.types';

/**
 * Dataset Palalintangan Lengkap (35 Kombinasi Saptawara x Pancawara).
 * Seluruh uraian disusun sebagai literasi budaya tradisional Bali untuk refleksi
 * karakter dan potensi diri, bukan penentu mutlak nasib.
 */
export const LINTANG_DATASET: Record<LintangKey, LintangProfileEntry> = {
  // ==========================================================================
  // REDITE (MINGGU)
  // ==========================================================================
  REDITE_UMANIS: {
    key: 'REDITE_UMANIS',
    name: 'Lintang Kala Sungsang',
    saptawara: 'REDITE',
    pancawara: 'UMANIS',
    summary: 'Berwibawa, dermawan, gemar menolong, namun perlu menjaga ketenangan emosi.',
    strengths: [
      'Berjiwa sosial tinggi dan mudah tergerak membantu sesama',
      'Memiliki kharisma alami serta keberanian mengambil inisiatif',
      'Terbuka dalam berbagi ilmu maupun sumber daya',
    ],
    challenges: [
      'Mudah terpancing emosi bila merasa tidak dihargai',
      'Cenderung terburu-buru saat mengambil keputusan penting',
      'Perlu menjaga konsistensi fokus pada satu target hingga tuntas',
    ],
    relationshipStyle:
      'Hangat dan protektif terhadap lingkaran dekat, namun paling selaras dengan pasangan atau rekan yang sabar dan komunikatif.',
    careerTendencies: [
      'Kepemimpinan komunitas atau manajemen proyek',
      'Bidang sosial, pelayanan publik, atau edukasi',
      'Kewirausahaan kreatif dan kemitraan bisnis',
    ],
  },
  REDITE_PAING: {
    key: 'REDITE_PAING',
    name: 'Lintang Gajah',
    saptawara: 'REDITE',
    pancawara: 'PAING',
    summary: 'Tegas, berpendirian kuat, pandai menyimpan rahasia, dan ulet dalam berkarya.',
    strengths: [
      'Konsisten memegang prinsip dan komitmen jangka panjang',
      'Dapat dipercaya menjaga amanah serta informasi sensitif',
      'Memiliki daya tahan mental tinggi saat menghadapi tekanan',
    ],
    challenges: [
      'Terkadang terlihat kaku atau lambat menerima masukan mendadak',
      'Cenderung memendam beban pikiran sendirian',
      'Perlu melatih fleksibilitas ketika rencana berubah di tengah jalan',
    ],
    relationshipStyle:
      'Setia dan mengutamakan rasa saling percaya, meski membutuhkan waktu untuk benar-benar terbuka di awal perkenalan.',
    careerTendencies: [
      'Manajemen operasional atau tata kelola organisasi',
      'Hukum, kepatuhan (compliance), atau administrasi strategis',
      'Keuangan, audit, dan riset mendalam',
    ],
  },
  REDITE_PON: {
    key: 'REDITE_PON',
    name: 'Lintang Patrem',
    saptawara: 'REDITE',
    pancawara: 'PON',
    summary: 'Cerdas, cepat menangkap peluang, ramah, dan memiliki daya tarik sosial.',
    strengths: [
      'Tajam membaca situasi dan peluang baru sebelum orang lain sadar',
      'Komunikatif, luwes bergaul, dan mudah membangun jejaring luas',
      'Cekatan memecahkan persoalan secara praktis',
    ],
    challenges: [
      'Mudah bosan dengan rutinitas yang terlalu monoton',
      'Terkadang terlalu optimis tanpa mengecek detail teknis terlebih dahulu',
      'Perlu disiplin menuntaskan satu proyek sebelum membuka proyek baru',
    ],
    relationshipStyle:
      'Ceria, ekspresif, dan mudah mencairkan suasana; menyukai relasi yang dinamis serta penuh diskusi bermakna.',
    careerTendencies: [
      'Pengembangan bisnis, pemasaran, dan relasi publik',
      'Konsultasi strategi atau negosiasi komersial',
      'Media, komunikasi digital, dan industri kreatif',
    ],
  },
  REDITE_WAGE: {
    key: 'REDITE_WAGE',
    name: 'Lintang Waluku',
    saptawara: 'REDITE',
    pancawara: 'WAGE',
    summary: 'Pekerja keras, tabah, berjiwa kepemimpinan, dan menyukai keteraturan.',
    strengths: [
      'Disiplin tinggi, terstruktur, dan menghargai proses bertahap',
      'Tabah menghadapi tantangan berat tanpa mudah mengeluh',
      'Mampu mengarahkan tim melalui contoh kerja nyata',
    ],
    challenges: [
      'Rentan kelelahan karena menetapkan standar terlalu tinggi pada diri sendiri',
      'Kurang sabar menghadapi rekan yang lamban atau tidak rapi',
      'Perlu melatih delegasi serta menjaga jadwal istirahat',
    ],
    relationshipStyle:
      'Menunjukkan kasih lewat tanggung jawab dan tindakan nyata; sangat menghargai kesetiaan serta kejujuran.',
    careerTendencies: [
      'Teknik, arsitektur, atau pengembangan sistem',
      'Manajemen produksi, logistik, dan agribisnis modern',
      'Perencanaan keuangan atau kepemimpinan operasional',
    ],
  },
  REDITE_KLIWON: {
    key: 'REDITE_KLIWON',
    name: 'Lintang Lawean',
    saptawara: 'REDITE',
    pancawara: 'KLIWON',
    summary: 'Kreatif, senang keindahan, lemah lembut tutur katanya, dan cepat beradaptasi.',
    strengths: [
      'Memiliki kepekaan estetika dan daya imajinasi yang kaya',
      'Tutur kata halus yang mampu meredakan ketegangan sekitar',
      'Mudah menyesuaikan diri di lingkungan lintas latar belakang',
    ],
    challenges: [
      'Sensitif terhadap kritik keras atau lingkungan kerja yang terlalu kaku',
      'Terkadang ragu saat harus bersikap tegas dalam konflik',
      'Perlu menjaga struktur jadwal agar ide kreatif benar-benar terwujud',
    ],
    relationshipStyle:
      'Penuh perhatian, hangat, dan mengutamakan keharmonisan; menyukai komunikasi lembut dan saling menghargai.',
    careerTendencies: [
      'Desain visual, seni, arsitektur interior, atau kriya',
      'Penulisan kreatif, kurasi budaya, dan pendidikan seni',
      'Hospitality, layanan pelanggan, atau konseling',
    ],
  },

  // ==========================================================================
  // SOMA (SENIN)
  // ==========================================================================
  SOMA_UMANIS: {
    key: 'SOMA_UMANIS',
    name: 'Lintang Kelapa',
    saptawara: 'SOMA',
    pancawara: 'UMANIS',
    summary: 'Sopan, senang belajar hal baru, berpikiran terbuka, dan suka merantau.',
    strengths: [
      'Berwawasan luas dengan rasa ingin tahu intelektual yang tinggi',
      'Menjunjung tata krama sehingga mudah diterima di lingkungan baru',
      'Berani keluar dari zona nyaman demi pertumbuhan diri',
    ],
    challenges: [
      'Mudah tertarik pada banyak bidang baru sekaligus',
      'Cenderung kurang betah di satu peran jika tidak ada ruang belajar',
      'Perlu menyeimbangkan semangat eksplorasi dengan kestabilan jangka panjang',
    ],
    relationshipStyle:
      'Ramah, menghargai ruang pribadi, dan senang bertukar wawasan; selaras dengan relasi yang saling mendukung perkembangan.',
    careerTendencies: [
      'Akademisi, riset, dan pelatihan profesional',
      'Pariwisata, diplomasi, atau pekerjaan lintas daerah/remote',
      'Jurnalisme, penerbitan, dan pengembangan produk',
    ],
  },
  SOMA_PAING: {
    key: 'SOMA_PAING',
    name: 'Lintang Kukus',
    saptawara: 'SOMA',
    pancawara: 'PAING',
    summary: 'Jujur, halus perasaannya, pekerja tekun, dan cenderung rendah hati.',
    strengths: [
      'Memegang teguh kejujuran dan integritas dalam bekerja',
      'Tekun menyelesaikan tugas detail secara rapi tanpa banyak keluhan',
      'Rendah hati dan tidak mencari sorotan berlebihan',
    ],
    challenges: [
      'Sering mengalah meski gagasan atau kontribusinya sangat berharga',
      'Mudah merasa tertekan di lingkungan kerja yang terlalu agresif',
      'Perlu melatih kepercayaan diri saat memaparkan hasil kerja',
    ],
    relationshipStyle:
      'Tulus, lembut, dan pendengar yang baik; mengutamakan ketenangan serta kedalaman ikatan emosional.',
    careerTendencies: [
      'Riset ilmiah, laboratorium, atau pengendalian mutu (QA)',
      'Kesehatan, keperawatan, dan pendampingan sosial',
      'Administrasi teliti, akuntansi, dan kearsipan',
    ],
  },
  SOMA_PON: {
    key: 'SOMA_PON',
    name: 'Lintang Kiriman',
    saptawara: 'SOMA',
    pancawara: 'PON',
    summary: 'Lugas, berani membela kebenaran, mudah iba, dan cekatan dalam bekerja.',
    strengths: [
      'Jujur apa adanya dan berani menyuarakan keadilan',
      'Cepat tanggap saat orang sekitar membutuhkan pertolongan',
      'Efisien dan gesit dalam mengeksekusi tugas lapangan',
    ],
    challenges: [
      'Ucapan yang terlalu lugas kadang disalahpahami orang sensitif',
      'Mudah tersentuh secara emosional oleh kesulitan orang lain',
      'Perlu menjaga batas antara membantu dan memikul beban berlebih',
    ],
    relationshipStyle:
      'Terbuka tanpa basa-basi; sangat loyal kepada orang yang jujur, konsisten, dan tidak bermuka dua.',
    careerTendencies: [
      'Advokasi, hukum, dan pelayanan masyarakat',
      'Manajemen krisis, logistik cepat, atau jurnalisme investigasi',
      'Kesehatan, kegawatdaruratan, dan kerja kemanusiaan',
    ],
  },
  SOMA_WAGE: {
    key: 'SOMA_WAGE',
    name: 'Lintang Lembu',
    saptawara: 'SOMA',
    pancawara: 'WAGE',
    summary: 'Suka menolong, teguh memegang janji, hemat, namun agak sensitif saat tersinggung.',
    strengths: [
      'Sangat dapat diandalkan karena selalu menepati komitmen',
      'Cermat, hemat, dan bijak mengelola sumber daya',
      'Tulus membantu tanpa mengharapkan pamrih',
    ],
    challenges: [
      'Membutuhkan waktu lama untuk pulih bila kepercayaannya dilukai',
      'Cenderung menahan ketidaknyamanan sampai menumpuk',
      'Perlu melatih komunikasi asertif sebelum rasa kecewa membesar',
    ],
    relationshipStyle:
      'Setia, tenang, dan berorientasi jangka panjang; membangun relasi di atas rasa aman dan keandalan.',
    careerTendencies: [
      'Perbankan, akuntansi, dan manajemen aset',
      'Manajemen proyek jangka panjang atau rantai pasok',
      'Properti, pertanian berkelanjutan, dan operasional usaha',
    ],
  },
  SOMA_KLIWON: {
    key: 'SOMA_KLIWON',
    name: 'Lintang Pedati',
    saptawara: 'SOMA',
    pancawara: 'KLIWON',
    summary: 'Menyayangi keluarga, tenang, mudah dipercaya, dan pandai merangkul orang lain.',
    strengths: [
      'Berjiwa pengayom yang mampu menyatukan berbagai karakter dalam tim',
      'Tenang dan tidak mudah panik ketika menghadapi kendala',
      'Sering dipercaya sebagai penengah dalam keluarga maupun pekerjaan',
    ],
    challenges: [
      'Sering mendahulukan kepentingan orang lain di atas kebutuhannya sendiri',
      'Ragu mengambil keputusan tegas bila berpotensi membuat pihak lain kecewa',
      'Perlu menetapkan prioritas pribadi secara lebih disiplin',
    ],
    relationshipStyle:
      'Hangat, penuh kasih, dan sangat menghargai keharmonisan keluarga serta lingkaran terdekat.',
    careerTendencies: [
      'Sumber daya manusia (HR), mediasi, dan manajemen tim',
      'Pendidikan, bimbingan konseling, dan layanan keluarga',
      'Usaha kuliner, hospitality, dan pengelolaan komunitas',
    ],
  },

  // ==========================================================================
  // ANGGARA (SELASA)
  // ==========================================================================
  ANGGARA_UMANIS: {
    key: 'ANGGARA_UMANIS',
    name: 'Lintang Kuda',
    saptawara: 'ANGGARA',
    pancawara: 'UMANIS',
    summary: 'Lincah, penuh inisiatif, pemberani, dan memiliki semangat juang tinggi.',
    strengths: [
      'Berenergi besar dan siap menjadi penggerak awal proyek baru',
      'Berani menghadapi ketidakpastian dengan risiko terukur',
      'Cepat belajar langsung melalui praktik lapangan',
    ],
    challenges: [
      'Terkadang bertindak lebih cepat daripada perencanaan detail',
      'Kurang sabar menghadapi birokrasi atau prosedur berbelit',
      'Perlu mitra kerja yang teliti untuk mengawal sisi administratif',
    ],
    relationshipStyle:
      'Spontan, antusias, dan suka pengalaman baru; menghargai pasangan yang mandiri dan saling menyemangati.',
    careerTendencies: [
      'Kewirausahaan, startup, dan ekspansi pasar',
      'Olahraga, kebugaran, atau manajemen acara',
      'Penjualan lapangan dan kepemimpinan proyek dinamis',
    ],
  },
  ANGGARA_PAING: {
    key: 'ANGGARA_PAING',
    name: 'Lintang Yuyu',
    saptawara: 'ANGGARA',
    pancawara: 'PAING',
    summary: 'Tekun, cermat dalam keuangan, protektif terhadap orang terdekat, dan tidak mudah menyerah.',
    strengths: [
      'Ulet mengejar target meski menghadapi hambatan berulang',
      'Teliti menghitung nilai, biaya, dan keamanan finansial',
      'Sangat protektif terhadap keluarga serta tim inti',
    ],
    challenges: [
      'Lambat memercayai orang baru karena kewaspadaan yang tinggi',
      'Cenderung defensif saat merasa wilayah tanggung jawabnya diganggu',
      'Perlu menjaga kelapangan hati dalam kolaborasi lintas pihak',
    ],
    relationshipStyle:
      'Setia dan menjaga ketat kesejahteraan orang terkasih; hangat di lingkaran inti meski tampak berjaga di luar.',
    careerTendencies: [
      'Keuangan, investasi, perpajakan, dan manajemen risiko',
      'Bisnis keluarga, perdagangan, dan pengembangan properti',
      'Keamanan informasi, hukum aset, dan operasional presisi',
    ],
  },
  ANGGARA_PON: {
    key: 'ANGGARA_PON',
    name: 'Lintang Asu',
    saptawara: 'ANGGARA',
    pancawara: 'PON',
    summary: 'Setia, waspada, tangkas menghadapi masalah, dan berhati tulus.',
    strengths: [
      'Loyalitas tinggi terhadap prinsip, rekan kerja, dan keluarga',
      'Insting kewaspadaan tajam untuk mendeteksi masalah sejak dini',
      'Tangkas mencari jalan keluar saat terjadi situasi mendesak',
    ],
    challenges: [
      'Mudah merasa curiga atau terlalu siaga pada perubahan baru',
      'Sulit benar-benar rileks sebelum semua hal terasa aman',
      'Perlu melatih kepercayaan bertahap saat mendelegasikan tugas',
    ],
    relationshipStyle:
      'Sangat setia, jujur, dan siap membela orang terdekat; membutuhkan keterbukaan penuh tanpa drama.',
    careerTendencies: [
      'Audit, pengawasan mutu, dan keamanan siber atau fisik',
      'Manajemen operasi, logistik, dan investigasi teknis',
      'Pelayanan publik, kesehatan, atau pendampingan komunitas',
    ],
  },
  ANGGARA_WAGE: {
    key: 'ANGGARA_WAGE',
    name: 'Lintang Jong Sarat',
    saptawara: 'ANGGARA',
    pancawara: 'WAGE',
    summary: 'Sabar, suka mengalah demi harmoni, tekun belajar, dan berhati lapang.',
    strengths: [
      'Kesabaran tinggi dan mampu meredam gejolak emosi',
      'Tekun mendalami satu bidang hingga benar-benar mahir',
      'Berhati lapang serta tidak menyimpan dendam',
    ],
    challenges: [
      'Potensi dirinya bisa kurang terlihat bila terlalu sering mengalah',
      'Cenderung menunda menyampaikan keberatan sampai terasa berat',
      'Perlu melatih ketegasan yang santun saat mempertahankan hak',
    ],
    relationshipStyle:
      'Teduh, penuh pengertian, dan mengutamakan kedamaian; nyaman dengan komunikasi jujur yang tidak konfrontatif.',
    careerTendencies: [
      'Riset jangka panjang, rekayasa perangkat lunak, dan analisis data',
      'Pendidikan, kepustakaan, dan pelatihan keahlian teknis',
      'Kriya presisi, kearsipan, serta operasional yang menuntut ketenangan',
    ],
  },
  ANGGARA_KLIWON: {
    key: 'ANGGARA_KLIWON',
    name: 'Lintang Depat (Sidamalung)',
    saptawara: 'ANGGARA',
    pancawara: 'KLIWON',
    summary: 'Pandai berbicara, cerdas membaca situasi, berjiwa sosial, namun mudah berubah minat.',
    strengths: [
      'Keterampilan komunikasi dan persuasi yang menonjol',
      'Cepat membaca dinamika psikologis lawan bicara',
      'Kreatif menawarkan sudut pandang segar dalam diskusi',
    ],
    challenges: [
      'Minat mudah berpindah setelah fase tantangan awal selesai',
      'Perlu menjaga konsistensi antara ide yang disampaikan dan tindak lanjut',
      'Rentan terdistraksi bila memegang terlalu banyak proyek sekaligus',
    ],
    relationshipStyle:
      'Menyenangkan, cerdas bercakap, dan penuh warna; membutuhkan komunikasi aktif agar kedekatan tetap terjaga.',
    careerTendencies: [
      'Komunikasi korporat, hubungan masyarakat, dan moderator/presenter',
      'Pemasaran kreatif, penjualan konsultatif, dan negosiasi',
      'Media, periklanan, serta pelatihan komunikasi',
    ],
  },

  // ==========================================================================
  // BUDA (RABU)
  // ==========================================================================
  BUDA_UMANIS: {
    key: 'BUDA_UMANIS',
    name: 'Lintang Tangis',
    saptawara: 'BUDA',
    pancawara: 'UMANIS',
    summary: 'Bijaksana, menghormati tata krama, berhati-hati, dan memiliki empati tinggi.',
    strengths: [
      'Empati mendalam sehingga peka terhadap kebutuhan orang lain',
      'Penuh pertimbangan etis dan hati-hati sebelum mengambil keputusan',
      'Sopan santun serta menjaga reputasi diri maupun keluarga',
    ],
    challenges: [
      'Mudah memikirkan skenario terburuk secara berlebihan (overthinking)',
      'Rentan terbawa suasana hati lingkungan sekitar',
      'Perlu melatih ketegasan agar tidak ragu terlalu lama',
    ],
    relationshipStyle:
      'Lembut, penuh perhatian, dan menjunjung kesetiaan emosional; nyaman dalam hubungan tenang yang saling menghormati.',
    careerTendencies: [
      'Psikologi, konseling, kesehatan, dan pendampingan sosial',
      'Pendidikan, etika profesi, dan pengelolaan SDM',
      'Penulisan reflektif, seni, dan layanan kemanusiaan',
    ],
  },
  BUDA_PAING: {
    key: 'BUDA_PAING',
    name: 'Lintang Gajah Mina',
    saptawara: 'BUDA',
    pancawara: 'PAING',
    summary: 'Teliti, tenang dalam mengambil keputusan, disiplin, dan dipercaya memegang tanggung jawab.',
    strengths: [
      'Keputusan selalu bertumpu pada pertimbangan jernih dan data',
      'Disiplin tinggi serta rapi menuntaskan tanggung jawab besar',
      'Mampu menjaga ketenangan tim di tengah situasi rumit',
    ],
    challenges: [
      'Terkadang terkesan terlalu serius atau kurang ekspresif',
      'Butuh waktu lebih lama untuk memutuskan karena mengecek banyak sudut',
      'Perlu memberi ruang bagi eksperimen cepat saat kondisi menuntut',
    ],
    relationshipStyle:
      'Dewasa, stabil, dan dapat diandalkan; menunjukkan kasih lewat komitmen dan konsistensi jangka panjang.',
    careerTendencies: [
      'Arsitektur sistem, teknik, dan manajemen strategis',
      'Hukum, pemerintahan, dan kepemimpinan institusi',
      'Analisis keuangan, riset medis, atau konsultasi manajemen',
    ],
  },
  BUDA_PON: {
    key: 'BUDA_PON',
    name: 'Lintang Lumbung',
    saptawara: 'BUDA',
    pancawara: 'PON',
    summary: 'Rapi, terencana, penuh perhitungan, dan memiliki bakat pengelolaan sumber daya.',
    strengths: [
      'Terstruktur dalam perencanaan anggaran, waktu, dan aset',
      'Mampu membangun kestabilan jangka panjang dari langkah bertahap',
      'Cermat mengidentifikasi efisiensi serta potensi pemborosan',
    ],
    challenges: [
      'Terlalu mengutamakan rasa aman dapat membuat peluang baru terlewat',
      'Kurang nyaman menghadapi perubahan mendadak tanpa rencana cadangan',
      'Perlu menyeimbangkan kehati-hatian dengan inovasi terukur',
    ],
    relationshipStyle:
      'Praktis, protektif terhadap kestabilan rumah tangga, dan menghargai transparansi rencana masa depan.',
    careerTendencies: [
      'Manajemen keuangan, akuntansi, dan perencanaan bisnis',
      'Logistik, manajemen inventori/ERP, dan operasional rantai pasok',
      'Perbankan, properti, serta manajemen proyek terstruktur',
    ],
  },
  BUDA_WAGE: {
    key: 'BUDA_WAGE',
    name: 'Lintang Kartika',
    saptawara: 'BUDA',
    pancawara: 'WAGE',
    summary: 'Ramah, berwawasan luas, menjunjung kejujuran, dan senang berbagi ilmu.',
    strengths: [
      'Cerdas, komunikatif, dan mampu menjelaskan konsep rumit secara sederhana',
      'Berintegritas tinggi serta disegani karena konsistensi ucapannya',
      'Terbuka terhadap kolaborasi lintas keahlian',
    ],
    challenges: [
      'Terkadang terlalu idealis terhadap standar kejujuran di lingkungan kerja',
      'Bisa kelelahan karena sering dimintai bantuan dan nasihat',
      'Perlu menjaga alokasi waktu untuk fokus pada karya pribadi',
    ],
    relationshipStyle:
      'Hangat, setara, dan menyukai percakapan bermakna; membangun kedekatan melalui keterbukaan pikiran.',
    careerTendencies: [
      'Dosen, guru, mentor, dan fasilitator pelatihan',
      'Riset, teknologi informasi, dan dokumentasi teknis',
      'Konsultasi profesional, media edukasi, dan penerbitan',
    ],
  },
  BUDA_KLIWON: {
    key: 'BUDA_KLIWON',
    name: 'Lintang Tiwa-tiwa',
    saptawara: 'BUDA',
    pancawara: 'KLIWON',
    summary: 'Disiplin, peka terhadap nilai spiritual, sopan, dan kuat menghadapi ujian hidup.',
    strengths: [
      'Memiliki ketenangan batin dan kematangan berpikir',
      'Disiplin memegang nilai moral serta etika kerja',
      'Tangguh bangkit kembali setelah melewati masa sulit',
    ],
    challenges: [
      'Terkadang memikul ekspektasi batin yang terlalu berat',
      'Selektif dan tidak mudah memperlihatkan sisi rapuh kepada orang lain',
      'Perlu menyeimbangkan kedalaman refleksi dengan waktu santai',
    ],
    relationshipStyle:
      'Mendalam, setia, dan menghargai keselarasan nilai hidup; lebih memilih sedikit relasi yang benar-benar tulus.',
    careerTendencies: [
      'Kesehatan, terapi holistik, dan pelayanan masyarakat',
      'Pendidikan karakter, pelestarian budaya, dan riset humaniora',
      'Kepemimpinan beretika, tata kelola, dan penasihat strategis',
    ],
  },

  // ==========================================================================
  // WRASPATI (KAMIS)
  // ==========================================================================
  WRASPATI_UMANIS: {
    key: 'WRASPATI_UMANIS',
    name: 'Lintang Sangkatikel',
    saptawara: 'WRASPATI',
    pancawara: 'UMANIS',
    summary: 'Bercita-cita tinggi, mandiri, banyak ide, dan senang berkarya secara bebas.',
    strengths: [
      'Kreatif, visioner, dan mampu menciptakan terobosan baru',
      'Mandiri tanpa perlu menunggu dorongan pihak lain untuk memulai',
      'Memiliki motivasi kuat untuk terus meningkatkan kualitas karya',
    ],
    challenges: [
      'Kurang nyaman dengan pengawasan mikro yang terlalu mengekang',
      'Terkadang menetapkan target terlalu ambisius dalam waktu singkat',
      'Perlu menyelaraskan visi besar dengan tahapan eksekusi realistis',
    ],
    relationshipStyle:
      'Menghargai kemandirian yang saling percaya; antusias berbagi visi dan rencana masa depan bersama pasangan.',
    careerTendencies: [
      'Kewirausahaan mandiri, produk digital, dan inovasi teknologi',
      'Desain, arsitektur, dan industri kreatif independen',
      'Konsultasi strategis dan riset pengembangan (R&D)',
    ],
  },
  WRASPATI_PAING: {
    key: 'WRASPATI_PAING',
    name: 'Lintang Salah Ukur',
    saptawara: 'WRASPATI',
    pancawara: 'PAING',
    summary: 'Berani bermimpi besar, cerdas, cekatan, namun perlu menjaga kesabaran agar tidak terburu-buru.',
    strengths: [
      'Berani mengambil inisiatif besar yang dihindari banyak orang',
      'Cepat belajar dan tangkas merespons perubahan situasi',
      'Percaya diri saat mempresentasikan gagasan di depan umum',
    ],
    challenges: [
      'Rawan salah perhitungan bila terlalu tergesa mengeksekusi rencana',
      'Terkadang sensitif saat strateginya mendapat kritik langsung',
      'Perlu membiasakan verifikasi data sebelum mengambil keputusan besar',
    ],
    relationshipStyle:
      'Penuh semangat dan perhatian, tetapi paling harmonis bersama pasangan yang tenang untuk menyeimbangkan tempo.',
    careerTendencies: [
      'Pengembangan bisnis, manajemen pertumbuhan, dan perdagangan',
      'Rekayasa kreatif, pemasaran strategis, dan manajemen acara',
      'Kewirausahaan dengan mitra operasional yang teliti',
    ],
  },
  WRASPATI_PON: {
    key: 'WRASPATI_PON',
    name: 'Lintang Bade',
    saptawara: 'WRASPATI',
    pancawara: 'PON',
    summary: 'Berwibawa, pendiam tetapi tajam analisisnya, setia kawan, dan tegas.',
    strengths: [
      'Mampu menemukan akar persoalan secara jernih tanpa banyak bicara',
      'Berwibawa alami sehingga pendapatnya didengar di saat penting',
      'Sangat loyal kepada sahabat dan rekan yang sejalan',
    ],
    challenges: [
      'Sering dikira dingin atau terlalu menjaga jarak di awal pertemuan',
      'Enggan meminta bantuan meski beban kerja sedang menumpuk',
      'Perlu lebih rutin mengomunikasikan rencana kerjanya kepada tim',
    ],
    relationshipStyle:
      'Tidak banyak mengumbar janji, tetapi sangat setia dan selalu hadir saat orang terdekat menghadapi masa genting.',
    careerTendencies: [
      'Analisis sistem, rekayasa perangkat lunak, dan keamanan siber',
      'Riset medis atau ilmiah, hukum, dan investigasi',
      'Manajemen strategis, perencanaan, dan keuangan',
    ],
  },
  WRASPATI_WAGE: {
    key: 'WRASPATI_WAGE',
    name: 'Lintang Kumba',
    saptawara: 'WRASPATI',
    pancawara: 'WAGE',
    summary: 'Berhati-hati, pandai bergaul, tekun mengejar target, dan menyukai kestabilan.',
    strengths: [
      'Seimbang antara kecakapan sosial dan ketelitian kerja',
      'Tekun membangun hasil yang awet serta berkelanjutan',
      'Pandai merawat hubungan profesional jangka panjang',
    ],
    challenges: [
      'Cenderung menunda perubahan besar bila situasi saat ini terasa aman',
      'Terkadang terlalu lama mempertimbangkan pendapat banyak pihak',
      'Perlu lebih berani mengambil peluang pada momentum yang tepat',
    ],
    relationshipStyle:
      'Stabil, hangat, dan memperhatikan kenyamanan bersama; sangat cocok untuk kemitraan jangka panjang.',
    careerTendencies: [
      'Manajemen akun klien, kemitraan bisnis, dan perbankan',
      'Operasional perusahaan, administrasi, dan manajemen proyek',
      'Pendidikan, layanan kesehatan, serta properti',
    ],
  },
  WRASPATI_KLIWON: {
    key: 'WRASPATI_KLIWON',
    name: 'Lintang Naga',
    saptawara: 'WRASPATI',
    pancawara: 'KLIWON',
    summary: 'Tahan banting, ambisius secara positif, murah hati, dan memiliki daya tahan mental tinggi.',
    strengths: [
      'Memiliki visi besar sekaligus ketangguhan untuk mewujudkannya',
      'Dermawan dan suka mengangkat potensi orang di sekitarnya',
      'Tetap kokoh berdiri ketika menghadapi krisis berat',
    ],
    challenges: [
      'Terkadang terlalu dominan atau ingin memegang kendali penuh',
      'Sulit menurunkan tempo kerja sehingga rentan kelelahan',
      'Perlu melatih kerendahan hati dan delegasi yang sehat',
    ],
    relationshipStyle:
      'Protektif, setia, dan bersemangat membangun masa depan besar bersama; menghargai pasangan yang tegas dan setara.',
    careerTendencies: [
      'Eksekutif, pendiri usaha, dan kepemimpinan organisasi',
      'Investasi, pengembangan properti, dan manajemen proyek skala besar',
      'Hukum bisnis, kebijakan publik, dan diplomasi',
    ],
  },

  // ==========================================================================
  // SUKRA (JUMAT)
  // ==========================================================================
  SUKRA_UMANIS: {
    key: 'SUKRA_UMANIS',
    name: 'Lintang Angsa Angrem',
    saptawara: 'SUKRA',
    pancawara: 'UMANIS',
    summary: 'Jujur, pengayom, hangat dalam pergaulan, dan konsisten dalam prinsip.',
    strengths: [
      'Dipercaya karena konsistensi antara perkataan dan perbuatan',
      'Menciptakan rasa aman dan nyaman bagi keluarga maupun tim',
      'Sabar membimbing proses pertumbuhan orang lain',
    ],
    challenges: [
      'Terlalu memikul tanggung jawab atas kenyamanan semua pihak',
      'Kurang betah di lingkungan kerja yang penuh intrik politik',
      'Perlu berani menetapkan batasan saat dimintai tolong berlebihan',
    ],
    relationshipStyle:
      'Lembut, penuh kesetiaan, dan sangat menghargai kehangatan keluarga serta rasa saling percaya.',
    careerTendencies: [
      'Pendidikan, layanan kesehatan, dan psikologi',
      'Manajemen SDM, hospitality, dan organisasi nirlaba',
      'Usaha kuliner, layanan keluarga, dan pembinaan komunitas',
    ],
  },
  SUKRA_PAING: {
    key: 'SUKRA_PAING',
    name: 'Lintang Bubu Bolong',
    saptawara: 'SUKRA',
    pancawara: 'PAING',
    summary: 'Dermawan, mudah bergaul, energik, namun perlu disiplin mengelola keuangan.',
    strengths: [
      'Sangat ramah dan mudah menarik peluang lewat jejaring luas',
      'Murah hati serta cepat membantu tanpa perhitungan rumit',
      'Energik dan mampu menghidupkan semangat kerja tim',
    ],
    challenges: [
      'Pengeluaran mudah membengkak tanpa pos tabungan yang dipisahkan di awal',
      'Terkadang terlalu cepat memercayai tawaran sebelum mengecek rincian',
      'Perlu sistem pencatatan keuangan yang disiplin dan transparan',
    ],
    relationshipStyle:
      'Ceria, hangat, dan senang membahagiakan orang terdekat; selaras dengan pasangan yang saling melengkapi dalam perencanaan.',
    careerTendencies: [
      'Pemasaran, event organizer, pariwisata, dan relasi publik',
      'Penjualan kreatif, perdagangan ritel, dan industri hiburan',
      'Kolaborasi brand, hospitality, serta komunitas bisnis',
    ],
  },
  SUKRA_PON: {
    key: 'SUKRA_PON',
    name: 'Lintang Perahu Pegat',
    saptawara: 'SUKRA',
    pancawara: 'PON',
    summary: 'Tenang, bijak, menyukai kedamaian, dan cenderung memikirkan langkah secara mendalam.',
    strengths: [
      'Mampu melihat persoalan secara jernih dan tidak reaktif',
      'Menjunjung nilai kedamaian serta etika dalam setiap keputusan',
      'Tekun mendalami bidang keahlian secara menyeluruh',
    ],
    challenges: [
      'Terkadang terlalu lama menimbang sehingga momentum cepat terlewat',
      'Cenderung menarik diri ketika suasana sekitar terlalu gaduh',
      'Perlu menjaga jejaring pendukung agar tidak berjalan sendirian',
    ],
    relationshipStyle:
      'Tenang, tulus, dan mengutamakan kedalaman batin; nyaman dengan pasangan yang sabar dan menghindari drama.',
    careerTendencies: [
      'Riset, penulisan, analisis kebijakan, dan kepustakaan',
      'Seni rupa, desain minimalis, dan pelestarian budaya',
      'Konseling, kesehatan, serta pekerjaan spesialis mandiri',
    ],
  },
  SUKRA_WAGE: {
    key: 'SUKRA_WAGE',
    name: 'Lintang Magelut',
    saptawara: 'SUKRA',
    pancawara: 'WAGE',
    summary: 'Tulus, suka menolong tanpa pamrih, jujur, dan teguh pada keyakinan.',
    strengths: [
      'Keikhlasan tinggi dan dedikasi kuat dalam pengabdian',
      'Jujur serta tidak tergoda jalan pintas yang melanggar etika',
      'Teguh memegang nilai meski keadaan sekitar berubah',
    ],
    challenges: [
      'Ketulusannya rawan dimanfaatkan bila tidak disertai batasan jelas',
      'Kurang luwes saat harus bernegosiasi soal imbalan atau nilai karyanya',
      'Perlu melatih ketegasan dalam menetapkan kesepakatan kerja',
    ],
    relationshipStyle:
      'Sangat setia, hangat, dan penuh pengorbanan; paling bahagia bersama pasangan yang sama-sama tulus dan menghargai.',
    careerTendencies: [
      'Kesehatan, pendidikan, dan pelayanan sosial',
      'Pengendalian mutu, layanan publik, dan tata kelola amanah',
      'Kriya, pertanian organik, dan usaha berbasis keberlanjutan',
    ],
  },
  SUKRA_KLIWON: {
    key: 'SUKRA_KLIWON',
    name: 'Lintang Udang',
    saptawara: 'SUKRA',
    pancawara: 'KLIWON',
    summary: 'Berdaya cipta tinggi, halus budi pekerti, sabar, dan mampu menenangkan suasana.',
    strengths: [
      'Kreativitas tinggi yang berpadu dengan kehalusan rasa',
      'Sabar mengurai konflik menjadi kompromi yang menyejukkan',
      'Berbakat menghadirkan sentuhan estetis pada setiap karya',
    ],
    challenges: [
      'Mudah lelah secara emosional di lingkungan penuh tekanan tajam',
      'Terkadang menunda keputusan sulit demi menjaga perasaan orang lain',
      'Perlu menjaga ritme pemulihan energi dan ketegasan batas diri',
    ],
    relationshipStyle:
      'Penuh kasih, halus tutur katanya, dan peka terhadap kebutuhan emosional pasangan maupun keluarga.',
    careerTendencies: [
      'Seni, musik, desain grafis/UI, dan industri kreatif',
      'Hospitality, wellness, dan layanan konsultasi',
      'Komunikasi, diplomasi budaya, dan pendidikan seni',
    ],
  },

  // ==========================================================================
  // SANISCARA (SABTU)
  // ==========================================================================
  SANISCARA_UMANIS: {
    key: 'SANISCARA_UMANIS',
    name: 'Lintang Begong',
    saptawara: 'SANISCARA',
    pancawara: 'UMANIS',
    summary: 'Ceria, senang berinteraksi, tangkas mencari solusi, dan bersemangat tinggi.',
    strengths: [
      'Optimis dan cepat membawa energi positif ke dalam tim',
      'Kreatif menemukan solusi praktis saat menemui jalan buntu',
      'Mudah akrab dengan orang dari berbagai latar belakang',
    ],
    challenges: [
      'Terkadang berbicara terlalu cepat sebelum menimbang dampaknya',
      'Kurang teliti pada pekerjaan administrasi rutin yang berulang',
      'Perlu menyeimbangkan spontanitas dengan pencatatan rapi',
    ],
    relationshipStyle:
      'Hangat, humoris, dan ekspresif; senang membangun kebersamaan yang aktif dan penuh keceriaan.',
    careerTendencies: [
      'Media, hiburan, pemasaran konten, dan komunikasi publik',
      'Pariwisata, hospitality, dan manajemen komunitas',
      'Penjualan, pengajaran interaktif, dan pengembangan bisnis',
    ],
  },
  SANISCARA_PAING: {
    key: 'SANISCARA_PAING',
    name: 'Lintang Ru',
    saptawara: 'SANISCARA',
    pancawara: 'PAING',
    summary: 'Berani mengambil tanggung jawab, tegas, pemaaf, dan berjiwa pelindung.',
    strengths: [
      'Tidak menghindar dari persoalan besar dan siap berdiri di garis depan',
      'Tegas dalam keputusan namun tetap berhati lapang untuk memaafkan',
      'Mampu melindungi tim dan keluarga secara konsisten',
    ],
    challenges: [
      'Memikul beban tanggung jawab terlalu banyak berisiko memicu kelelahan',
      'Terkadang terlalu keras menilai diri sendiri saat terjadi kekeliruan',
      'Perlu membiasakan berbagi peran dan menerima dukungan sekitar',
    ],
    relationshipStyle:
      'Dapat diandalkan, jujur, dan sangat protektif; menghargai komunikasi yang terus terang dan saling menghormati.',
    careerTendencies: [
      'Manajemen krisis, operasional lapangan, dan kepemimpinan tim',
      'Hukum, keamanan, konstruksi, atau manajemen proyek besar',
      'Kesehatan klinis dan layanan publik strategis',
    ],
  },
  SANISCARA_PON: {
    key: 'SANISCARA_PON',
    name: 'Lintang Srengenge',
    saptawara: 'SANISCARA',
    pancawara: 'PON',
    summary: 'Berwibawa, memiliki selera tinggi, teliti, dan mampu memotivasi lingkungan sekitar.',
    strengths: [
      'Memiliki standar kualitas dan estetika yang tinggi',
      'Berwibawa serta mampu menginspirasi sekitar mengejar keunggulan',
      'Teliti memperhatikan detail yang kerap terlewat orang lain',
    ],
    challenges: [
      'Perfeksionisme dapat memperlambat penyelesaian atau peluncuran proyek',
      'Terkadang peka terhadap pengakuan dan apresiasi atas hasil kerjanya',
      'Perlu menyeimbangkan standar tinggi dengan tenggat waktu realistis',
    ],
    relationshipStyle:
      'Hangat, murah hati, dan menghargai kualitas kebersamaan; senang membangun rumah tangga yang tertata rapi.',
    careerTendencies: [
      'Direksi kreatif, arsitektur, desain produk, dan manajemen brand',
      'Kepemimpinan eksekutif, perhotelan, dan konsultasi bisnis',
      'Kewirausahaan di bidang gaya hidup, teknologi, atau pendidikan',
    ],
  },
  SANISCARA_WAGE: {
    key: 'SANISCARA_WAGE',
    name: 'Lintang Puwuh Atarung',
    saptawara: 'SANISCARA',
    pancawara: 'WAGE',
    summary: 'Mandiri, teratur, sabar, dan mampu bertahan dalam situasi penuh tekanan.',
    strengths: [
      'Kemandirian tinggi dan efektif bekerja tanpa pengawasan ketat',
      'Sabar, disiplin, dan terorganisasi dalam menuntaskan target',
      'Tahan banting menghadapi tekanan maupun persaingan sehat',
    ],
    challenges: [
      'Terkadang terlalu keras mempertahankan metode kerja sendiri',
      'Terlihat sulit didekati ketika sedang berkonsentrasi penuh',
      'Perlu membuka ruang kolaborasi agar beban kerja lebih ringan',
    ],
    relationshipStyle:
      'Setia, tenang, dan bertanggung jawab; butuh waktu di awal untuk terbuka, namun sangat konsisten setelah berkomitmen.',
    careerTendencies: [
      'Rekayasa perangkat lunak, administrasi sistem/server, dan teknik',
      'Akuntansi, audit, manajemen risiko, dan penelitian mandiri',
      'Operasional presisi, manufaktur, serta analisis data',
    ],
  },
  SANISCARA_KLIWON: {
    key: 'SANISCARA_KLIWON',
    name: 'Lintang Pagelangan',
    saptawara: 'SANISCARA',
    pancawara: 'KLIWON',
    summary: 'Ramah, lembut, berbakat membimbing orang lain, dan terampil dalam berbagai pekerjaan.',
    strengths: [
      'Multitalenta dan cepat menguasai keterampilan teknis maupun sosial',
      'Tutur kata ramah yang menenangkan serta memotivasi orang lain',
      'Tekun dan rapi saat merawat proyek jangka panjang',
    ],
    challenges: [
      'Sering dipercaya menangani terlalu banyak peran sekaligus',
      'Kesulitan menolak permintaan tambahan demi menjaga hubungan baik',
      'Perlu memfokuskan energi pada satu atau dua keahlian unggulan',
    ],
    relationshipStyle:
      'Hangat, suportif, dan penuh pengertian; mampu berperan sebagai pasangan sekaligus sahabat diskusi yang baik.',
    careerTendencies: [
      'Pendidikan, pelatihan, bimbingan karir, dan manajemen SDM',
      'Kesehatan, layanan konsultasi, dan pengembangan masyarakat',
      'Kriya, desain multifungsi, serta manajemen operasional tim',
    ],
  },
};

export function getLintangProfile(
  saptawara: SaptawaraKey,
  pancawara: PancawaraKey
): LintangProfileEntry {
  const key: LintangKey = `${saptawara}_${pancawara}`;
  return LINTANG_DATASET[key];
}
