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
   * **Pal Sri Sedana**: **NEVER** invent or randomize missing scores. If any cell in the 12×14 matrix is `null`, render a graceful fallback/placeholder state in the chart UI until verified reference numbers are populated.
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

Existing classification tables contain spelling and ordering differences from Section 3. Keep the Pawukon engine unchanged and validate the Pewacakan-specific mappings against the plan's reference anchors.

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
  index: number;          // 0..13
  minAge: number;         // 0, 6, 12, ...
  maxAge: number;         // 6, 12, 18, ...
  label: string;          // "0–6", "6–12", ...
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
* `5`: Laku Surya | `6`: Laku Air | `7`: Laku Bumi | `8`: Laku Geni | `9`: Laku Angin

### 3.4 Pancasuda (`% 7`) & Rakam (`% 6`)
* **Pancasuda (`% 7`):** `1` Wisesa Segara, `2` Tunggak Semi, `3` Satria Wibawa, `4` Sumur Sinaba, `5` Bumi Kepetak, `6` Satria Wirang, `0` Lebu Katiub Angin.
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
* 14 brackets: `0–6`, `6–12`, `12–18`, ..., `78–84` years.
* Current age bracket: `Math.floor(ageYears / 6) % 14`.
* Matrix shape: `Record<UripTotal, readonly (number | null)[]>` (12 rows × 14 columns, scores `0..8`).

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
  5. **Pal Sri Sedana Interactive Chart:** Lightweight responsive SVG bar/area chart (14 age brackets, Y-axis `0–8`) highlighting `isCurrentAge` in `--accent-gold`, with hover/tap readout and graceful fallback banner if matrix values are `null`.
  6. **Actions & Disclaimer:** "Copy Summary" button + subtle cultural literacy disclaimer footer.

### Step 8.1 canvas handoff

The **Screens** page in `design/wariga-system.pen` has the `08_Pewacakan` desktop (1440 × 900) and mobile (390 × 844) frames in Rahina and Wengi. Each has a birth reading and a Petemon state. The mobile `_Chart` frames show the continuation of the same vertically scrolling page above the fixed navigation. The chart templates show the 0–8 score axis and the current-age band in gold. Use verified scores for the bars and show the bracket and score on focus, hover, or tap. On narrow screens, keep the active bracket in view and expose all 14 brackets through horizontal scrolling when the verified chart renders. The fallback shows all 14 brackets in two rows on mobile, preserves the current-age marker, and omits the plot. Values in the birth and Petemon frames are illustrative design fixtures.

---

## 5. Step-by-Step AI Agent Execution Prompts

Execute these 4 prompts sequentially on branch `feat/pewacakan` (1 prompt per fresh context, committing after each Verification Gate).

### Step 1 — Codebase Audit & `pen.dev` Design
> "Read `AGENTS.md`, `PLAN.md`, and `PEWACAKAN_PLAN.md`. Inspect the existing `src/lib/wariga/` engine, `Otonan` state/storage, `Navbar`, and `globals.css`. Using `pen.dev`, design Desktop (1440×900) and Mobile (390×844) frames for `/pewacakan` in both *Rahina* and *Wengi* themes matching Section 4 of `PEWACAKAN_PLAN.md`. Do NOT write application code yet. Report inspected paths and designed frames."

### Step 2 — Pewacakan Engine & Unit Tests
> "Read `AGENTS.md` and `PEWACAKAN_PLAN.md`. Implement `src/lib/wariga/pewacakan.types.ts`, `pewacakan.datasets.ts`, and `pewacakan.engine.ts` reusing existing Pawukon/Urip outputs. Strictly obey all Data Integrity Rules in Section 0 (no `% 28` for Ekajalaresi, no invented Pal Sri Sedana numbers). Write comprehensive Vitest unit tests in `src/tests/pewacakan.test.ts`. Run `npm run typecheck && npm run test` until 100% pass."

### Step 3 — `/pewacakan` UI, Navigation & Otonan Integration
> "Read `AGENTS.md` and `PEWACAKAN_PLAN.md`. Register `/pewacakan` in `Navbar.tsx` (desktop + mobile). Build `PewacakanProfileHeader`, `WukuLintangCards`, `ClassicalAttributesGrid`, `PalSriSedanaChart`, `PetemonTab`, and `src/app/pewacakan/page.tsx` matching the Step 1 `pen.dev` design and sharing birth profiles seamlessly with `/otonan`. Add cross-link buttons between `/otonan` and `/pewacakan`. Run `npm run typecheck && npm run test && npm run build`."

### Step 4 — Final QA & Regression Audit
> "Read `AGENTS.md` and `PEWACAKAN_PLAN.md`. Audit `/pewacakan` across `390px`, `768px`, and `1440px` in both *Rahina* (Light) and *Wengi* (Dark) modes and `ID`/`EN` languages. Verify zero regressions in `/`, `/calendar`, `/rainan`, `/dewasa-ayu`, `/otonan`, and `/pustaka`. Run `npm run typecheck && npm run test && npm run build` and report exact outputs."
