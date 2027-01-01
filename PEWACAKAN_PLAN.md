# Feature Plan: Pewacakan Module (Phase 8)

> **Target Executor:** Autonomous AI Coding Agent (working on an existing *Wariga Bali* Next.js + TypeScript codebase)
> **Git Workflow:** Execute on a dedicated feature branch (`git checkout -b feat/pewacakan`)
> **Compatibility:** Reuses the existing `src/lib/wariga/` engine (`Saptawara`, `Pancawara`, `Wuku`, `pawukonDay`, `Urip`), `Otonan` birth-date state, and `Rahina`/`Wengi` design tokens.

---

## 0. Non-Negotiable Agent & Data Integrity Rules

1. **Zero Math Duplication:** Reuse the existing `getWarigaForDate()` / Pawukon engine outputs. Do NOT re-implement calendar or timezone math.
2. **Strict TypeScript:** `strict: true`, zero `any` types.
3. **No Hallucinated Wariga Tables:**
   * **35 Lintang** & **Pararasan (`uripTotal % 10`)**: Deterministic and fully specified in Section 3.
   * **Pancasuda (`% 7`) & Rakam (`% 6`)**: Keep *Urip* weight tables isolated in `pewacakan.datasets.ts` so they can be verified against anchor dates in unit tests.
   * **Ekajalaresi**: **NEVER** compute via `pawukonDay % 28`. Use the verified 210-day lookup array (`0 = Redite Paing Sinta` .. `209 = Saniscara Umanis Watugunung`).
   * **Pal Sri Sedana**: **NEVER** invent or randomize missing scores. Use the verified triangular matrix and retain a graceful fallback for unverified data.
4. **Cultural Literacy Disclaimer:** Display a subtle, respectful banner noting that *Pewacakan* is presented for Balinese cultural heritage and personal reflection, not absolute fortune-telling.
5. **Verification Gate:** Run `npm run typecheck && npm run test && npm run build` after every major step.

---

## 1. Target File Additions & Modifications

### Step 8.1 repository map

| Surface | Existing paths and integration points |
| --- | --- |
| Core engine | `src/lib/wariga/index.ts` exports `getWarigaForDate`. `src/lib/wariga/pawukon.ts` exports `getPawukon` and the WITA civil-day helpers. Use its Pawukon-only result for birth dates outside the Saka range in `src/lib/wariga/saka.ts`. |
| Types and source data | `src/lib/wariga/types.ts` defines `WewaranItem`, `WukuInfo`, `WarigaDay`, and `PawukonInfo`. `src/lib/wariga/constants.ts` holds the cycle, Urip, and existing classification tables. `src/lib/data/wuku-profiles.json` supplies bilingual Wuku profiles. |
| Otonan and dates | `src/app/otonan/page.tsx` mounts `src/components/wariga/OtonanCard.tsx`. The calculator calls `src/lib/wariga/otonan.ts`, using civil date helpers in `src/components/wariga/civil-date.ts` and calendar export in `src/lib/utils/ics.ts`. |
| Otonan persistence | `src/components/wariga/OtonanCard.tsx` owns draft and calculated birth dates in component state. Saved profiles use `wariga.otonan.profiles`, a JSON array of `{ name, birth }` records with ISO civil dates. Step 8.3 should share the existing parser and subscription with Pewacakan, preserving cross-tab storage events and the same-tab update event. Pass the selected date when following a cross-link. |
| Shell and routes | `src/app/layout.tsx` mounts `Navbar` and `MobileNavigation` from `src/components/layout/Navbar.tsx`. Routes are `src/app/page.tsx`, `src/app/calendar/page.tsx`, `src/app/rainan/page.tsx`, `src/app/dewasa-ayu/page.tsx`, `src/app/otonan/page.tsx`, and `src/app/pustaka/page.tsx`. Pustaka stays in the mobile header. Update the four-column mobile navigation rule in `src/app/globals.css` for the fifth tab in Step 8.3. |
| Themes and primitives | `design/wariga-system.pen`, `design/wariga-tokens.css`, and `src/app/globals.css` define the Rahina/Wengi palette and layout scales. The root layout imports `globals.css`, which loads the three fonts from Fontsource. Preferences live in `src/components/layout/preferences.ts` and `src/components/layout/initialize-preferences.ts`, with controls in `ThemeToggle.tsx` and `LangToggle.tsx` in that directory. Reuse `Button.tsx`, `Card.tsx`, `DatePicker.tsx`, `Input.tsx`, `Badge.tsx`, `MetadataChip.tsx`, and `Tabs.tsx` under `src/components/ui/`. |
| Tests | Calendar and engine baselines are `src/tests/pawukon.test.ts`, `src/tests/saka.test.ts`, `src/tests/otonan.test.ts`, and `src/tests/dewasa.test.ts`. Otonan integration is covered by `src/tests/otonan-tools.test.tsx`, with primitive tests in `src/tests/ui-primitives.test.tsx` and browser coverage in `src/tests/release.e2e.ts`. |

The Pawukon engine supplies WITA civil dates, cycle positions, and standard Urip. Section 3 records the reference classification order. The expanded Indonesian profile text is preserved alongside the existing bilingual display fields.

```text
src/
├── app/
│   └── pewacakan/
│       └── page.tsx                      # NEW: Route "/pewacakan"
├── components/
│   ├── layout/
│   │   └── Navbar.tsx                    # UPDATE: Add "Pewacakan" nav item (desktop + mobile)
│   └── wariga/
│       ├── PewacakanProfileHeader.tsx    # NEW: Birth date picker (shared with Otonan), Wuku, Lintang, Total Urip
│       ├── WukuLintangCards.tsx          # NEW: Wuku (Dewa, Kayu, Burung, Watak) & Lintang symbolism cards
│       ├── ClassicalAttributesGrid.tsx   # NEW: Badges for Pararasan, Pancasuda, Rakam, Ekajalaresi, Pewatekan
│       ├── PalSriSedanaChart.tsx         # NEW: Responsive 6-year life-cycle SVG chart with current-age marker
│       └── PetemonTab.tsx                # NEW: Two-date Urip compatibility calculator tab
├── lib/
│   └── wariga/
│       ├── ekajalaresi-210.generated.ts  # Verified Ekajalaresi lookup and name map
│       ├── wuku-profiles.dataset.ts      # 30 indexed Wuku profiles
│       ├── pewacakan-elements.dataset.ts # Pengider-Ider, Ingkel, Watek, Sasih, Pratiti
│       ├── lintang-profiles.dataset.ts  # 35 keyed Palalintangan profiles
│       ├── pewacakan.types.ts            # NEW: Strict TypeScript interfaces for Pewacakan & Petemon
│       ├── pewacakan.datasets.ts         # NEW: 35 Lintang, Pararasan, Pancasuda, Rakam, Ekajalaresi, Pal Sri Sedana
│       └── pewacakan.engine.ts           # NEW: Pure deterministic functions (`calculatePewacakan`, `calculatePetemon`)
└── tests/
    └── pewacakan.test.ts                 # NEW: Unit tests for Lintang, Pararasan, age brackets, Petemon & edge cases
```

---

## 2. Core TypeScript Schemas (`src/lib/wariga/pewacakan.types.ts`)

```typescript
export type SaptawaraKey =
  | 'REDITE'
  | 'SOMA'
  | 'ANGGARA'
  | 'BUDA'
  | 'WRASPATI'
  | 'SUKRA'
  | 'SANISCARA';

export type PancawaraKey = 'UMANIS' | 'PAING' | 'PON' | 'WAGE' | 'KLIWON';

export type UripTotal = 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18;

export type LintangKey = `${SaptawaraKey}_${PancawaraKey}`;

export type SentimentTone = 'positif' | 'netral' | 'waspada';

export interface BilingualText {
  id: string;
  en: string;
}

export interface LintangEntry {
  key: LintangKey;
  name: string;
  saptawara: SaptawaraKey;
  pancawara: PancawaraKey;
  summary: BilingualText;
}

export interface WarigaAttributeEntry {
  id: string;
  name: string;
  tone: SentimentTone;
  description: BilingualText;
}

export interface PalSriSedanaBracket {
  index: number;          // 0..17, limited by Urip
  minAge: number;         // 0, 7, 13, ...
  maxAge: number;         // 6, 12, 18, ...
  label: string;          // "0–6 th", "7–12 th", ...
  score: number | null;   // 0..8 (null if unpopulated)
  level: 'sangat_rendah' | 'rendah' | 'sedang' | 'baik' | 'sangat_baik' | 'belum_terisi';
  isCurrentAge: boolean;
}

export interface PewacakanResult {
  birthDateISO: string;
  ageYears: number;
  saptawara: SaptawaraKey;
  pancawara: PancawaraKey;
  pawukonDay: number;     // 0..209
  uripSaptawara: number;
  uripPancawara: number;
  uripTotal: UripTotal;
  lintang: LintangEntry;
  pararasan: WarigaAttributeEntry;
  pancasuda: WarigaAttributeEntry;
  rakam: WarigaAttributeEntry;
  ekajalaresi: WarigaAttributeEntry | null;
  palSriSedana: {
    uripTotal: UripTotal;
    currentBracketIndex: number;
    isWrappedCycle: boolean;
    hasVerifiedData: boolean;
    brackets: PalSriSedanaBracket[];
  };
}

export interface PetemonResult {
  personA: { dateISO: string; uripTotal: UripTotal; lintangName: string };
  personB: { dateISO: string; uripTotal: UripTotal; lintangName: string };
  combinedUrip: number;
  cycleMod4: { index: number; name: string; tone: SentimentTone; description: BilingualText };
}
```

---

## 3. Wariga Calculation Rules & Datasets (`src/lib/wariga/pewacakan.datasets.ts`)

### 3.1 Standard Urip
* **Saptawara:** `REDITE: 5`, `SOMA: 4`, `ANGGARA: 3`, `BUDA: 7`, `WRASPATI: 8`, `SUKRA: 6`, `SANISCARA: 9`
* **Pancawara:** `UMANIS: 5`, `PAING: 9`, `PON: 7`, `WAGE: 4`, `KLIWON: 8`
* **Total Urip:** `uripSaptawara + uripPancawara` (range `7..18`)

### 3.2 Complete 35 Lintang Lookup (`Saptawara_Pancawara`)
* **Redite:** Umanis (*Kala Sungsang*), Paing (*Gajah*), Pon (*Patrem*), Wage (*Waluku*), Kliwon (*Lawean*)
* **Soma:** Umanis (*Kelapa*), Paing (*Kukus*), Pon (*Kiriman*), Wage (*Lembu*), Kliwon (*Pedati*)
* **Anggara:** Umanis (*Kuda*), Paing (*Yuyu*), Pon (*Asu*), Wage (*Jong Sarat*), Kliwon (*Depat / Sidamalung*)
* **Buda:** Umanis (*Tangis*), Paing (*Gajah Mina*), Pon (*Lumbung*), Wage (*Kartika*), Kliwon (*Tiwa-tiwa*)
* **Wraspati:** Umanis (*Sangkatikel*), Paing (*Salah Ukur*), Pon (*Bade*), Wage (*Kumba*), Kliwon (*Naga*)
* **Sukra:** Umanis (*Angsa Angrem*), Paing (*Bubu Bolong*), Pon (*Perahu Pegat*), Wage (*Magelut*), Kliwon (*Udang*)
* **Saniscara:** Umanis (*Begong*), Paing (*Ru*), Pon (*Srengenge*), Wage (*Puwuh Atarung*), Kliwon (*Pagelangan*)

### 3.3 Pararasan (`uripTotal % 10`)
* `0`: Laku Pandita Sakti | `1`: Aras Tuding | `2`: Aras Kembang | `3`: Laku Bintang | `4`: Laku Bulan
* `5`: Laku Surya | `6`: Laku Air | `7`: Laku Bumi | `8`: Laku Api | `9`: Laku Angin

### 3.4 Pancasuda (`% 7`) & Rakam (`% 6`)
* **Pancasuda (`% 7`):** `1` Wisesa Segara, `2` Tunggak Semi, `3` Satria Wibawa, `4` Sumur Sinaba, `5` Satria Wirang, `6` Bumi Kapetak, `0` Lebu Katiup Angin.
* **Rakam (`% 6`):** `1` Kala Tinantang, `2` Demang Kandhuruwan, `3` Sanggar Waringin, `4` Mantri Sinaroja, `5` Macan Katawan, `0` Nuju Pati.
* *Verification Note:* Isolate Saptawara Kerta weights (`REDITE: 6, SOMA: 4, ANGGARA: 3, BUDA: 6, WRASPATI: 5, SUKRA: 7, SANISCARA: 8`) in `pewacakan.datasets.ts` and validate against 5 concrete anchor dates from the primary Balinese Calendar reference.

### 3.5 Ekajalaresi (210-Day Lookup)
* `src/lib/wariga/ekajalaresi-210.generated.ts` exports `EKAJALARESI_NAME_MAP`, `EkajalaresiKey`, and `EKAJALARESI_210_TABLE`. The table contains one key per Pawukon day, grouped by the 30 Wuku.
* The table was generated with `balinese-date-js-lib` 0.4.3 from UTC noon dates spanning 2023-12-17 through 2024-07-13. The temporary generator and npm devDependency were removed after generation.
* Resolve readings through `EKAJALARESI_210_TABLE[pawukonDay]` and `EKAJALARESI_CATALOG`. The catalog is typed as `Record<EkajalaresiKey, WarigaAttributeEntry>` and provides bilingual descriptions and tones for all 28 keys. Vitest checks the 210-day length, catalog coverage, and the anchor readings below.

| Pawukon day | ISO date | Pawukon | Ekajalaresi |
| --- | --- | --- | --- |
| 0 | 2023-12-17 | Redite Paing Sinta | Suka Pinanggih |
| 73 | 2024-02-28 | Buda Kliwon Dungulan (Galungan) | Buat Suka |
| 209 | 2024-07-13 | Saniscara Umanis Watugunung (Saraswati) | Manggih Suka |

### 3.6 Pal Sri Sedana (6-Year Life-Cycle Matrix)
* Up to 18 brackets: `0–6 th`, `7–12 th`, `13–18 th`, ..., `103–108 th`.
* Current age bracket: `(ageYears <= 6 ? 0 : Math.floor((ageYears - 1) / 6)) % scores.length`.
* The verified matrix has one row per Urip from 7 through 18. Each row contains as many integer scores as its Urip, with values from 0 through 8.
* `isWrappedCycle` becomes true after age `uripTotal * 6`. For Urip 14, age 30 selects index 4 and score 4, age 84 selects index 13, and age 85 returns to index 0. The existing chart reads the bilingual `PAL_SRI_SEDANA_SCORE_LEGEND` for scores 0 through 8.

### 3.7 Petemon (Two-Date Compatibility)
* Compute `combinedUrip = personA.uripTotal + personB.uripTotal`.
* Evaluate traditional 4-cycle (*Sri, Dana, Lara, Pati*) via `combinedUrip % 4` (`1: Sri`, `2: Dana`, `3: Lara`, `0: Pati`) with transparent breakdown of both individuals' *Urip* and *Lintang*.

---

## 4. UI/UX & Design Specifications (`pen.dev` + Existing System)

* **Theme Parity:** Strictly use existing `--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--accent-gold`, `--accent-palm` (`positif`), `--accent-terracotta` (`waspada`), and `Cormorant Garamond` / `Plus Jakarta Sans` / `JetBrains Mono`.
* **Layout Sections on `/pewacakan`:**
  1. **Shared Birth Profile Header:** Date input + saved *Otonan* profile selector dropdown + quick cross-link button (`View Otonan Schedule →`).
  2. **Tab Switcher:** `Pewacakan Kelahiran` (default) | `Petemon (Kecocokan)`.
  3. **Wuku & Lintang Hero Cards:** 2-column grid (1-column on mobile) displaying *Wuku* mythology (*Dewa, Kayu, Burung, Watak*) and *Lintang* character summary.
  4. **Classical Wariga Attributes Grid:** Compact cards/badges for *Pararasan*, *Pancasuda*, *Rakam*, *Ekajalaresi*, *Pewatekan Alit*, and *Pewatekan Madya* with tone indicators.
  5. **Pal Sri Sedana Interactive Chart:** Responsive SVG bar chart (7–18 age brackets, Y-axis `0–8`) highlighting `isCurrentAge` in `--accent-gold`, with a bilingual score readout on hover, focus, or tap.
  6. **Actions & Disclaimer:** "Copy Summary" button + subtle cultural literacy disclaimer footer.

### Step 8.1 canvas handoff

The **Screens** page in `design/wariga-system.pen` has the `08_Pewacakan` desktop (1440 × 900) and mobile (390 × 844) frames in Rahina and Wengi. Each has a birth reading and a Petemon state. The mobile `_Chart` frames show the continuation of the same vertically scrolling page above the fixed navigation. The chart templates show the 0–8 score axis and the current-age band in gold. Use verified scores for the bars and show the bracket and score on focus, hover, or tap. When the chart exceeds its available width, keep the active bracket in view and make the full cycle accessible through horizontal scrolling. Values in the birth and Petemon frames are illustrative design fixtures.

---

## 5. Existing Two-Tab Release

These steps record the original two-tab implementation and its release checks.

### Step 1 — Codebase Audit & `pen.dev` Design
> "Read `AGENTS.md`, `PLAN.md`, and `PEWACAKAN_PLAN.md`. Inspect the existing `src/lib/wariga/` engine, `Otonan` state/storage, `Navbar`, and `globals.css`. Using `pen.dev`, design Desktop (1440×900) and Mobile (390×844) frames for `/pewacakan` in both *Rahina* and *Wengi* themes matching Section 4 of `PEWACAKAN_PLAN.md`. Do NOT write application code yet. Report inspected paths and designed frames."

### Step 2 — Pewacakan Engine & Unit Tests
> "Read `AGENTS.md` and `PEWACAKAN_PLAN.md`. Implement `src/lib/wariga/pewacakan.types.ts`, `pewacakan.datasets.ts`, and `pewacakan.engine.ts` reusing existing Pawukon/Urip outputs. Strictly obey all Data Integrity Rules in Section 0 (no `% 28` for Ekajalaresi, no invented Pal Sri Sedana numbers). Write comprehensive Vitest unit tests in `src/tests/pewacakan.test.ts`. Run `npm run typecheck && npm run test` until 100% pass."

### Step 3 — `/pewacakan` UI, Navigation & Otonan Integration
> "Read `AGENTS.md` and `PEWACAKAN_PLAN.md`. Register `/pewacakan` in `Navbar.tsx` (desktop + mobile). Build `PewacakanProfileHeader`, `WukuLintangCards`, `ClassicalAttributesGrid`, `PalSriSedanaChart`, `PetemonTab`, and `src/app/pewacakan/page.tsx` matching the Step 1 `pen.dev` design and sharing birth profiles seamlessly with `/otonan`. Add cross-link buttons between `/otonan` and `/pewacakan`. Run `npm run typecheck && npm run test && npm run build`."

### Step 4 — Final QA & Regression Audit
> "Read `AGENTS.md` and `PEWACAKAN_PLAN.md`. Audit `/pewacakan` across `390px`, `768px`, and `1440px` in both *Rahina* (Light) and *Wengi* (Dark) modes and `ID`/`EN` languages. Verify zero regressions in `/`, `/calendar`, `/rainan`, `/dewasa-ayu`, `/otonan`, and `/pustaka`. Run `npm run typecheck && npm run test && npm run build` and report exact outputs."

- [x] Compare the populated birth and Petemon views with the pen.dev frame structure and exported tokens. Check both themes and languages at 390, 768, and 1440 pixels for contrast, label fit, and horizontal overflow.
- [x] Check Lintang, Pararasan, Pancasuda, and Rakam on sample dates. The 24 May 2026 sample yields Kala Sungsang, Laku Pandita Sakti, Sumur Sinaba, and Macan Katawan. [Kalender Bali Digital](https://m.kalenderbali.org/?bl=5&tg=24&th=2026), [Wariga Bali](https://warigabali.com/tanggal/2026-05-24).
- [x] Verify Pal Sri Sedana's WITA birthday boundaries, Urip-specific cycle wrap, and live score readouts.
- [x] Verify Petemon's four outcomes, invalid inputs, and identical dates. Two instances of 28 February 2024 produce 30 Urip and Dana.
- [x] Document Pewacakan and the release checks in `README.md`.
- [x] Verify the Dashboard, Kalender Bali, Rainan, Dewasa Ayu, Otonan, and Pustaka regression flows. The browser checks recorded zero console errors or warnings, including hydration warnings.
- [x] Pass the final verification gate. Strict typecheck, ESLint, and the clean production build exited 0. Vitest passed 108 tests across 11 files. Playwright passed 29 tests against the production build.

## 6. Pre-Tahap A Reference Baseline

| Dataset | Verified structure and integration |
| --- | --- |
| `ekajalaresi-210.generated.ts` | All 210 Pawukon positions resolve through the 28-entry typed catalog. See the cycle anchors in Section 3.5. |
| `wuku-profiles.dataset.ts` | All 30 profiles follow Pawukon order. The existing bilingual reading exposes the Indonesian reference under `wuku.profile`. |
| `lintang-profiles.dataset.ts` | All 35 Saptawara–Pancawara keys carry strengths, challenges, relationship style, and career tendencies. `lintang.profile` provides these fields while `LintangEntry` retains its existing name and bilingual summary. |
| `pewacakan-elements.dataset.ts` | Provides Pengider-Ider, Ingkel, Watek Alit/Madya, Sasih profiles, and Pratiti. Pewacakan uses its Watek helpers. `getPratitiForDate` uses the supported WITA Saka chronology. |
| `petemon.dataset.ts` | Supplied dataset and evaluator for Bagi 4, Bagi 5, Pengider-Ider Pancawara harmony, overall synthesis, and the cultural disclaimer. Tahap A tests cover every combined Urip from 14 through 36, all four harmony categories, and identical birth dates. Verification covers the supplied method mappings and integration. |

The temporary `balinese-date-js-lib` 0.4.3 audit used UTC noon dates. It checked the entire Pawukon cycle for Ekajalaresi, Lintang classification, Pancasuda, Rakam, Pararasan, both Watek, and Ingkel, and compared Pratiti indices daily from 2000-01-06 through 2030-12-31. Lintang display spellings and Pratiti transliterations retain their existing catalog forms. Reference data and test fixtures remain local after removal of the package and script.

Watek Madya uses remainder order Wong, Gajah, Watu, Buta, Suku. Pratiti steps backward from the base Sasih using separate Penanggal and Pangelong rules. On Nguna Ratri it uses the second tithi and accounts for a change of base Sasih after a doubled Tilem. Permanent fixtures cover 2024-01-09 (Nguna Ratri), 2024-01-10 (Tilem), 2024-01-11 (Penanggal 1), 2024-01-25 (Purnama), and 2024-01-26 (Pangelong 1).

## 7. Tahap A–D Implementation

### Tahap A — Eight-layer engine

Extend the pure WITA engine in eight layers. Preserve existing result fields throughout the upgrade.

1. WITA birth date, Pawukon, all ten Wewaran, Urip, and the Saka date.
2. Deep Wuku profile.
3. Expanded Lintang profile.
4. Saptawara, Pancawara Pengider-Ider, Sasih birth profile with Nampih status, and lunar phase.
5. Pararasan, Pancasuda, Rakam, Ekajalaresi, Watek Alit, Watek Madya, Ingkel, and Pratiti.
6. Pal Sri Sedana scores and active cycle.
7. Special birth-day flags derived from verified calendar markers, with independent flags when observances coincide.
8. A sourced educational Kanda Pat reference about the four siblings associated with birth. [Journal of Indian and Buddhist Studies, vol. 64, no. 3, note 8](https://www.jstage.jst.go.jp/article/ibk/64/3/64_KJ00010258004/_pdf#page=7).

`calculatePetemon` delegates to `evaluatePetemon` and retains the bilingual Bagi 4 display fields for the existing tab. The expanded result includes each person's Urip weights, divisors and remainders, harmony pairing, synthesis, and disclaimer. Before 2000-01-06 WITA, the birth profile retains Pawukon readings and uses `null` for Saka-dependent fields. Wuku Wayang uses the existing Wuku dataset's Sapuh Leger note. Buda Cemeng follows Buda Wage and Anggara Kasih follows Anggara Kliwon. [Kalender Bali Rahina listing](https://kalenderbali.swift.id/rahina/2027/).

### Tahap B — Five-tab Pewacakan

- [x] Design and inspect Ringkasan, Watak & Simbol, Rejeki & Hidup, Otonan & Tradisi, and Petemon in `design/wariga-system.pen` with the existing Rahina and Wengi token export.
- [x] Keep the shared birth picker and saved Otonan profiles above the tabs. Show the Gregorian and available Saka identity, a Pengider-ider chip, a complete Indonesian clipboard summary, and the Otonan cross-link.
- [x] Surface the eight engine layers through the five panels, including all classical attributes, Wewaran 1–10, Pal Sri Sedana's full cycle and legend, special birth-day observances, and Kanda Pat.
- [x] Show the three Petemon methods and overall synthesis with saved-profile selection, strict date validation, swapping, identical-date handling, and the cultural disclaimer.
- [x] Cover the shared Otonan selection, all five panels, the Wewaran disclosure, 7- and 18-bracket cycles and wrapping, Sapuh Leger, and Petemon validation and results in tests.
- [x] Exercise keyboard tabs, axe accessibility, console and hydration checks, and layout fit at 390, 768, and 1440 pixels in Rahina and Wengi and in ID and EN. Verify the production regression flows for the other Wariga routes.
- [x] Pass strict typecheck, ESLint, Vitest, and the production build. Document the complete module in `README.md`.

### Tahap C — A4 Print / Save as PDF

The birth profile header opens native print options in Rahina and Wengi. An optional name appears in the report heading and suggested PDF filename. The default Lengkap layout prints all eight layers across two A4 pages. Ringkas prints the identity, eight pillars, Wuku and Lintang, active Pal Sri Sedana score, and next Otonan on one A4 page. The full layout offers a Petemon strip when the active profile is part of an evaluated pair. The report uses a light paper palette, native browser printing, and a static vector chart.

### Tahap D — Bayuh Oton

`src/lib/wariga/bayuh-oton.ts` evaluates the three Bayuh tiers and optional context. The Pewacakan engine reuses Pawukon, Saka, Rainan, and Otonan to supply birth flags and recommend the next Otonan plus up to three distinct Pengelukatan dates. Before the supported Saka era, Pawukon observances still contribute while lunar flags are unavailable.

Tab 4 is **Otonan & Bayuh**. Its four optional checkboxes update the current birth reading, the upakara outline, and the shared export data. The report includes the indication badge in both A4 modes. Lengkap adds triggers, primary Sesayut, the top two dates, and the Desa Kala Patra note. The clipboard summary also includes the active Bayuh reading.

The pre-merge browser suite includes 375 × 812 mobile and 1440 × 900 desktop. It exercises navigation label fit, the five Pewacakan panels, Bayuh links into Kalender Bali, both Pal Sri Sedana chart extremes, and compact and full A4 pagination.
