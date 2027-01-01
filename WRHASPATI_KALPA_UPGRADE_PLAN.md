# WRHASPATI_KALPA_UPGRADE_PLAN.md

## 0. Tujuan & Sumber Rujukan Primer

Dokumen ini adalah spesifikasi teknis untuk mengintegrasikan pakem **Pawacakan Pawatekan Wrhaspati Kalpa** dan **Tenung Alaki-Rabi** ke dalam modul `/pewacakan`, `bayuh-oton.ts`, `petemon.dataset.ts`, serta laporan cetak PDF A4 (`PewacakanPrintReport.tsx`).

* **Sumber Rujukan Primer:** *Pawacakan Pawatekan Wrhaspati Kalpa dan Tenung Alaki Rabi (Perjodohan)* — Ida Bagus Warsaka, S.Sn, M.Si, Griya Tegal Sari Mas (2022).
* **Aturan Etika & Privasi (WAJIB DIPATUHI):**
  1. **Jangan publikasikan nomor HP pribadi penyusun** di kode, UI, maupun kredit footer/halaman Tentang. Cantumkan hanya nama penyusun, judul naskah, Griya, dan tahun.
  2. **Jangan tampilkan teks mantra / *Puja Panglukatan* secara mentah** di antarmuka publik. Tampilkan hanya **nama Puja**, **lokasi**, dan **jumlah mata air** dengan catatan bahwa *pengelukatan* dipuput oleh *Sulinggih* atau *Jro Mangku*.
  3. **Kurasi bahasa *Lara / Baya*:** Sajikan makna tradisional secara tenang, edukatif, dan reflektif (literasi budaya non-medis, non-fatalistik). Hindari kalimat absolut seperti *"pasti mati"* atau klaim diagnosis medis.
  4. **Pertahankan seluruh dataset terverifikasi sebelumnya:** Jangan ubah `EKAJALARESI_210_TABLE`, `PAL_SRI_SEDANA_MATRIX` (segitiga), `WUKU_PROFILES_DATASET`, dan `LINTANG_DATASET`.

---

## 1. Fitur 1 — Padewasan Dauh & Batas Ganti Hari Bali (`06:00` WITA)

### 1.1 Aturan Domain
Dalam *Padewasan Dauh*, pergantian hari Bali terjadi saat matahari terbit (**06:00**):
* **Dina Rahina (`06:00–17:59`):** Masuk tanggal Masehi yang bersangkutan.
* **Dina Wengi Malam (`18:00–23:59`):** Masih masuk tanggal Masehi yang bersangkutan.
* **Dina Wengi Dini Hari (`00:00–05:59`):** Secara Wariga masih terhitung **hari kemarin** (`effectiveWarigaDate = birthDate - 1 hari`).

### 1.2 Tabel Lookup Dauh (`padewasan-dauh.ts`)
Buat file baru `padewasan-dauh.ts` di direktori Wariga dengan tabel persis berikut:

| Fase | Dauh | Rentang Jam (WITA) | Pergeseran Hari Wariga |
|---|---|---|---|
| `RAHINA` | Dauh 1 Rahina | `06:00 – 08:23` | `0` hari |
| `RAHINA` | Dauh 2 Rahina | `08:24 – 10:47` | `0` hari |
| `RAHINA` | Dauh 3 Rahina | `10:48 – 13:11` | `0` hari |
| `RAHINA` | Dauh 4 Rahina | `13:12 – 15:35` | `0` hari |
| `RAHINA` | Dauh 5 Rahina | `15:36 – 17:59` | `0` hari |
| `WENGI` | Dauh 5 Wengi | `18:00 – 20:23` | `0` hari |
| `WENGI` | Dauh 4 Wengi | `20:24 – 22:47` | `0` hari |
| `WENGI` | Dauh 3 Wengi | `22:48 – 01:11` | `0` (`22:48–23:59`), `-1` (`00:00–01:11`) |
| `WENGI` | Dauh 2 Wengi | `01:12 – 03:35` | `-1` hari |
| `WENGI` | Dauh 1 Wengi | `03:36 – 05:59` | `-1` hari |

### 1.3 Spesifikasi Fungsi & UI
* Fungsi: `resolveBirthDauh(birthDateISO: string, birthTimeHHmm?: string | null)` mengembalikan:
  * `dauhLabel`: misal `"Dauh 2 Wengi (01:12–03:35)"` atau `null` jika jam tidak diisi.
  * `phase`: `'RAHINA' | 'WENGI' | null`.
  * `isShiftedToPreviousDay`: `boolean` (`true` jika `00:00 <= time <= 05:59`).
  * `effectiveWarigaDateISO`: `string` (`birthDateISO` atau mundur 1 hari via UTC noon).
* UI di Header `/pewacakan`:
  * Tambahkan input **Jam Lahir (Opsional)** (`type="time"`).
  * Jika `isShiftedToPreviousDay === true`, tampilkan *badge* informatif: *"Lahir Dina Wengi (sebelum 06:00) — perhitungan Wariga menggunakan hari sebelumnya (`effectiveWarigaDateISO`)"*.

---

## 2. Fitur 2 — Dataset Pawatekan Wrhaspati Kalpa (`wrhaspati-kalpa.dataset.ts`)

Buat file baru `wrhaspati-kalpa.dataset.ts` yang mengekspor dua dataset utama:

### 2.1 `WRHASPATI_KALPA_PANCAWARA` (5 Entri)
Setiap entri memuat: `pancawara`, `dewa`, `watekWrhaspatiKalpa`, `uripWrhaspatiKalpa`, `pangawak`, `kayu`, `burung`, `satwa`, `telaga`, `lumbung`, `watakReflektif`, `fokusKesehatanTradisional` (non-medis), `pengelukatan` (`lokasi`, `jumlahMataAir`, `namaPuja`), `catatanPenebusan`.

| Pancawara | Dewa | Watek / Urip | Pangawak | Kayu | Burung / Satwa | Telaga / Lumbung | Pengelukatan (Lokasi, Mata Air, Nama Puja) |
|---|---|---|---|---|---|---|---|
| `UMANIS` | Bhatara Iswara | `8 / 1` | Wanara (Monyet) | Nangka | Merak / Kambing | Telaga Wadhu (tanpa ikan) | Tepi jalan, **18 mata air**, *Puja Marga Gamana* |
| `PAING` | Bhatara Brahma | `12 / 5` | Api | Pakem | Pipit / Ular | Telaga Mumbul / Lumbung tertutup | Dikitari api, **12 mata air**, *Puja Siwa Agni Gamana* |
| `PON` | Bhatara Mahadewa | `8 / 1` | Baruna (Laut) | Rangdu | Brihi / Beruang | Telaga Kanta / Lumbung boros | Di laut, **8 mata air**, *Puja Siwa Bharuna Aghni* |
| `WAGE` | Bhatara Wisnu | `6 / 4` | Jaya (Kemenangan) | Wangkal | Gagak / Kambing | Telaga Agung / Gedong Mnga (terbuka) | Pintu masuk rumah, **6 mata air**, *Puja Giri Uma Gamana* |
| `KLIWON` | Bhatara Siwa | `14 / 7` | Ukon (Waktu) | Kusambi | Kalilingan / Kerbau | Lumbung penuh tanpa guna | Pinggir sungai/danau, **14 mata air**, *Puja Kalika Gamana* (catatan tradisi: penebusan hingga 4× otonan) |

### 2.2 `WRHASPATI_KALPA_SAPTAWARA` (7 Entri)
Setiap entri memuat: `saptawara`, `dewa`, `kayu`, `manuk`, `maya`, `wayang`, `santunKrepaSoroh`, `tebasan`, `sesayut`, `catatanKhusus`.

| Saptawara | Dewa | Kayu | Manuk | Maya | Wayang | Santun Krepa | Tebasan & Sesayut Wrhaspati Kalpa |
|---|---|---|---|---|---|---|---|
| `REDITE` | Bhatara Indra | Kayu Putih | Syung | Panji | Sangenge | Soroh 5 (beras 5 catu, jinah 500) | Tebasan Putih & **Sesayut Kusuma Jati** |
| `SOMA` | Bhatari Uma | Lekak | Jangkung | Ulan | Togog | Soroh 4 (beras 4 catu, jinah 400) | Tebasan Puspa Lingga & **Sesayut Citta Rengga** |
| `ANGGARA` | Bhatara Rudra | Ambulu | Gagak | Api | Wayapat | Soroh 3 (beras 3 catu, jinah 300) | **Tebasan / Sesayut Wira Kusuma** + Pengambeyan di tretepan |
| `BUDA` | Bhatari Uma | Bunut | Dara | Pratiwi | Birun | Soroh 7 (beras 7 catu, jinah 700) | **Tebasan / Sesayut Purna Suka** |
| `WRASPATI` | Bhatara Guru | Waringin | Merak | Amretta | Smar | Soroh 8 (beras 8 catu, jinah 800) | **Tebasan / Sesayut Kusuma Ganda Wati** + **Banten Salah Ukur** (bantal pudak 8; ulam bebek guling untuk lanang / ayam panggang untuk istri) |
| `SUKRA` | Bhatari Sri | Ancak | Titiran | Toya | Sangut | Soroh 6 (beras 6 catu, jinah 600) | **Tebasan / Sesayut Wilet Raja** |
| `SANISCARA` | Bhatari Durga | Kepuh | Tutukutu | Hyang Lalah | Delem | Soroh 9 (beras 9 catu, jinah 900) | **Tebasan / Sesayut Kusuma Yuda** + Caru |

---

## 3. Fitur 3 — Upgrade `bayuh-oton.ts` (Wrhaspati Kalpa, Purnama Kala Gra & Melik)

Perbarui `bayuh-oton.ts` dengan perubahan berikut:

1. **Sinkronkan `SAPTAWARA_SESAYUT_DATASET`** agar menggunakan nama *Tebasan/Sesayut* dan `santunKrepaSoroh` dari `WRHASPATI_KALPA_SAPTAWARA` (Tabel 2.2 di atas), termasuk catatan khusus **Banten Salah Ukur** untuk kelahiran `WRASPATI`.
2. **Aturan Khusus Paweton Nemu Purnama (`flags.isPurnama === true`):**
   * Tambahkan item otomatis ke `upakaraOutline` dan `triggers`: **Sesayut Kala Gra**.
   * Hitung jumlah *penek gempel* secara deterministik dari `wuku.urip` (contoh: Sinta = 7, Landep = 1, Ukir = 4, ..., Watugunung = 8), disertai keterangan ringkas sarana (*lawar, sate, kacang komak, toya ning + 5 muncuk dadap + kwangen benang Tridatu, pis bolong 200*).
3. **Referensi Pengelukatan Pancawara:**
   * Ekspos field `pancawaraPengelukatan` di `BayuhOtonResult` berisi `lokasi`, `jumlahMataAir` (18/12/8/6/14), dan `namaPuja` dari `WRHASPATI_KALPA_PANCAWARA`.
4. **Opsi Konteks Baru (`isKelahiranMelik`):**
   * Tambahkan `isKelahiranMelik: boolean` ke `BayuhContextOptions` (checkbox ke-5 di Tab 4: *"Indikasi Kelahiran Melik (Kelahiran Bercahaya)"*).
   * Jika dicentang, naikkan level minimal ke `BAYUH_KHUSUS` dan tampilkan daftar ringkas **Banten Paweweh Penglukatan Melik** (8 sarana: Pejati Pura Dalem, Pejati Prajapati, Pejati Pemuwun Setra + Nasi Angkeb + Bubur Pirata, Payuk Tirta Pura Dalem & Prajapati, Bungkak Gadang, Bungkak Gading, Kasa Putih 1m).
5. **Daftar Referensi Banten Upasaksi Pebayuhan Paweton (16 Item):**
   * Ekspor konstanta `BAYUH_UPASAKSI_OUTLINE` (Pejati Surya, Pertiwi, Saraswati, Dewan Pancawara, Dewan Saptawara, Siwa, Brahma Gni, Penguntap Taksu, Ajuman pelinggih, Tataban Oton, Byakala, Toya Mumbul sesuai bilangan Pancawara, Bungkak Nyuh Gading, Segehan, Prayascita, Pakaian pengganti) untuk ditampilkan sebagai daftar *collapsible* (tertutup secara default agar UI tetap minimalis) di Tab 4.

---

## 4. Fitur 4 — Upgrade Tab 5 (`Petemon`) dengan Tenung Alaki-Rabi

Perluas `petemon.dataset.ts` dengan **2 metode tambahan** berdampingan dengan Bagi 4, Bagi 5, dan Pengider-ider Pancawara:

### 4.1 Metode A — Tenung Jodoh Tri Premana (Mod 16)
* **Input tambahan per orang:** `sadwara` (dari Phase 2 engine) dan `uripSadwara`:
  * `TUNGLEH = 7`, `ARYANG = 6`, `URUKUNG = 5`, `PANIRON = 8`, `WAS = 9`, `MAULU = 3`.
* **Rumus:**
  * `totalA = uripPancawaraA + uripSadwaraA + uripSaptawaraA`
  * `totalB = uripPancawaraB + uripSadwaraB + uripSaptawaraB`
  * `combinedTriPremana = totalA + totalB`
  * `sisa16 = ((combinedTriPremana - 1) % 16) + 1` *(pengurangan 16 berulang hingga tersisa `1..16`; contoh: `45 -> 29 -> 13 = Laba`)*.
* **Tabel Lookup Sisa `1..16`:**

| Sisa | Nama | Tone | Makna Ringkas (Kurasi) | Ringkasan Pengelukatan |
|---|---|---|---|---|
| `1` | Temu Sogo | `waspada` | Tantangan kecukupan sandang pangan | Matahari terbit di halaman, 10 mata air, Sasayut Abang |
| `2` | Durbala | `waspada` | Ujian materi & keharmonisan relasi | Tengah sawah, 3 mata air, Sasayut Ireng |
| `3` | Tigama | `waspada` | Rentan perselisihan berulang | Halaman rumah, 4 mata air, Sasayut Petak |
| `4` | Tukaran | `waspada` | Sering berbeda pendapat / cekcok | Sanggah/Merajan menghadap Timur, sarana melukat lengkap |
| `5` | Rahayu | `positif` | Berbahagia & tenteram | Jalan besar, 5 mata air, Sasayut Merah |
| `6` | Ala Dahat | `waspada` | Ujian kesehatan & ketenangan batin | Halaman rumah menghadap Timur Laut, 6 mata air, Sasayut Biru |
| `7` | Werdhi | `positif` | Keturunan berbakti & harmonis | Halaman rumah menghadap Barat, 7 mata air, Sasayut Nagasari |
| `8` | Ala | `waspada` | Pengingat kewaspadaan & keselamatan | Halaman rumah menghadap Barat Daya, 8 mata air, Sasayut Petak |
| `9` | Nemu Lara | `waspada` | Rangkaian ujian kesabaran & musibah | Halaman rumah menghadap Selatan, 9 mata air, Sasayut Bang |
| `10` | Temudasa | `positif` | Suka, bahagia, dan disegani | Jalan besar, 5 mata air, Sasayut Bang |
| `11` | Dahat Werdhi | `positif` | Sangat bahagia & berkembang | Halaman rumah, 8 mata air, Sasayut Bang |
| `12` | Rahayu | `positif` | Kesetiaan & keharmonisan pasangan | Sasayut Biru (ayam brumbun) |
| `13` | Laba | `positif` | Potensi kemajuan & kemakmuran cepat | Halaman rumah, 3 mata air, Sasayut Putih |
| `14` | Ala Dahat | `waspada` | Tantangan relasi dengan keluarga besar | Halaman rumah, 10 mata air, Sasayut Nagasari |
| `15` | Ala-Ayu | `netral` | Ujian di awal, berangsur bahagia | Jalan besar, 5 mata air, Sasayut Bang |
| `16` | Kurang Pangan | `waspada` | Perlu kerja keras & disiplin rezeki | Jalan besar, 6 mata air, Sasayut Biru |

### 4.2 Metode B — Tenung Perjodohan 5 Tahunan (Siklus Usia Pernikahan)
* **Rumus Iteratif:**
  * Mulai dengan `current = uripTotalA + uripTotalB` (Pancawara + Saptawara masing-masing).
  * Untuk periode ke-`i` (`0–5 th`, `5–10 th`, `10–15 th`, ... hingga maksimal 8 periode / 40 tahun atau berhenti jika `current < 5`):
    * `quotient = Math.floor(current / 5)`
    * `remainder = current % 5`
    * `next = current - quotient`
  * Contoh verifikasi wajib: `21 -> 21:5=4 sisa 1 (Sri)` → `17 -> 17:5=3 sisa 2 (Gedong)` → `14 -> 14:5=2 sisa 4 (Pati)`.
* **Pemetaan Sisa:**
  * `0`: **Sama** (`positif` — berkecukupan, selalu sejahtera) *(catatan kode: naskah juga mencantumkan `5 = Lungguh`; gunakan `0 = Sama` untuk hasil modulo 5 dan beri komentar TODO klarifikasi jika diperlukan)*.
  * `1`: **Sri** (`positif` — selalu sejahtera dan bahagia).
  * `2`: **Gedong** (`positif` — berkecukupan sandang pangan).
  * `3`: **Pete** (`waspada` — rentan perselisihan, perlu kesabaran).
  * `4`: **Pati** (`waspada` — masa ujian berat, perlu kehati-hatian & penyelarasan).

---

## 5. Integrasi UI & Laporan Cetak PDF A4

1. **Header `/pewacakan`:** Input opsional **Jam Lahir (`HH:mm`)** + *badge* Dauh + notifikasi otomatis jika mundur 1 hari (*Dina Wengi*).
2. **Tab 2 (`Watak & Simbol`):** Tambahkan kartu terstruktur **Pawatekan Wrhaspati Kalpa** (ikonografi Pancawara & Saptawara) di bawah Wuku & Lintang.
3. **Tab 4 (`Otonan & Bayuh`):**
   * Tampilkan *Sesayut* Wrhaspati Kalpa + *Santun Krepa*, kartu otomatis **Sesayut Kala Gra** bila lahir Purnama (dengan jumlah *penek* = Urip Wuku), info **Pengelukatan Pancawara** (lokasi, jumlah mata air, nama puja tanpa teks mantra), checkbox ke-5 **Kelahiran Melik**, serta *accordion* tertutup untuk **16 Sarana Upasaksi Pebayuhan**.
4. **Tab 5 (`Petemon`):**
   * Tambahkan kartu **Tenung Tri Premana (Sisa 1–16)** lengkap dengan rumus transparan (`Pancawara + Sadwara + Saptawara`) dan ringkasan pengelukatan.
   * Tambahkan bagian **Siklus 5 Tahunan Pernikahan** dalam bentuk tabel/linimasa responsif (selaras dengan tema Rahina & Wengi).
5. **Laporan PDF A4 (`PewacakanPrintReport.tsx`):**
   * Cetak info **Dauh / Jam Lahir** di kop Halaman 1 jika diisi.
   * Cetak *Sesayut* Wrhaspati Kalpa, *Sesayut Kala Gra* (jika Purnama), dan ringkasan *Pengelukatan Pancawara* di Halaman 2.
   * Jika Petemon ikut dicetak, sertakan hasil **Tri Premana (Sisa 1–16)** dan 3 periode awal siklus 5 tahunan.
6. **Kredit Rujukan:** Tambahkan atribusi *"Pawacakan Pawatekan Wrhaspati Kalpa & Tenung Alaki Rabi — Ida Bagus Warsaka, S.Sn, M.Si (Griya Tegal Sari Mas, 2022)"* di footer/bagian sumber rujukan tanpa nomor telepon.

---

## 6. Strategi Eksekusi Bertahap & Verification Gate

Jalankan dalam **2 sesi terpisah** agar tetap bersih dan bebas regresi:
* **Sesi 1 (Engine & Datasets):** Buat `padewasan-dauh.ts`, `wrhaspati-kalpa.dataset.ts`, upgrade `bayuh-oton.ts`, upgrade `petemon.dataset.ts`, sambungkan ke `pewacakan.engine.ts`, dan tulis unit test lengkap (termasuk tes batas `05:59` vs `06:00`, Purnama *Kala Gra* per Urip Wuku, Tri Premana `45 -> 13 Laba`, dan siklus 5 tahunan `21 -> 17 -> 14`).
* **Sesi 2 (UI & Print PDF):** Integrasikan input Jam Lahir/Dauh di Header, kartu Wrhaspati Kalpa di Tab 2, upgrade Tab 4 (*Kala Gra*, *Melik*, *Upasaksi*), upgrade Tab 5 (*Tri Premana 16* & *Linimasa 5 Tahunan*), serta update `PewacakanPrintReport.tsx` & *Salin Ringkasan*.
* **Verification Gate (Wajib di setiap sesi):** Full test suite, strict TypeScript typecheck, linter, dan clean production build.