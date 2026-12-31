# AI-Executable Project Plan: Balinese Wariga System Web App

> **Target Executor:** Autonomous AI Coding Agent (with `pen.dev` plugin / MCP access)
> **Project Name:** *Wariga Bali* — Sacred Modernist Balinese Calendar & Astrological Web App
> **Primary Language of Codebase & UI:** TypeScript / React (Next.js App Router) with Bilingual UI Support (Indonesian/Balinese & English)

---

## 0. Agent Execution Rules & Constraints

1. **Design-First Mandate (`pen.dev`):** Do NOT write UI layout components before generating and verifying the corresponding design tokens, component frames, and screen mockups in `pen.dev`.
2. **Zero-Hallucination Wariga Math:** All *Pawukon* and *Saka* calculations MUST be deterministic, pure TypeScript functions in `src/lib/wariga/`, anchored to verified reference epochs and validated by automated Vitest unit tests before proceeding to UI integration.
3. **Type Safety:** `strict: true` in `tsconfig.json`. Zero `any` types allowed.
4. **Verification Gate:** After completing each Phase, run `npm run typecheck && npm run test && npm run build`. Do not advance to the next phase if any command fails.
5. **Visual Fidelity:** Every Tailwind token, spacing value, font family, and color hex in `src/app/globals.css` must match the `pen.dev` design system 1:1.

---

## 1. Tech Stack & Dependencies

* **Framework:** Next.js 15+ (App Router, `src/` directory)
* **Language:** TypeScript 5.x
* **Styling:** Tailwind CSS v4 (CSS-first configuration via `@theme`)
* **UI Primitives:** Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-popover`, `@radix-ui/react-tabs`, `@radix-ui/react-select`)
* **Animations:** Framer Motion (`framer-motion`)
* **Icons:** `lucide-react` + custom inline SVGs for lunar phases and Balinese motifs
* **Date Utilities:** `date-fns` (for Gregorian grid generation only; all Balinese math is custom)
* **Testing:** `vitest` + `@testing-library/react`
* **State & Persistence:** React Context + `localStorage` (for saved *Otonan* profiles, theme, and language)

---

## 2. Target Directory & File Structure

The AI Agent MUST scaffold and maintain this exact folder structure:

```text
/
├── design/
│   └── wariga-system.pen            # Master pen.dev design file (tokens, components, screens)
├── src/
│   ├── app/
│   │   ├── layout.tsx               # Root layout, Google Fonts, ThemeProvider, Navigation
│   │   ├── globals.css              # Tailwind v4 @theme tokens synced from pen.dev
│   │   ├── page.tsx                 # Route: "/" (Today's Wariga Dashboard)
│   │   ├── calendar/
│   │   │   └── page.tsx             # Route: "/calendar" (Interactive Monthly Kalender Bali)
│   │   ├── dewasa-ayu/
│   │   │   └── page.tsx             # Route: "/dewasa-ayu" (Auspicious Day Finder)
│   │   ├── otonan/
│   │   │   └── page.tsx             # Route: "/otonan" (Otonan & Birth Watak Calculator)
│   │   └── pustaka/
│   │       └── page.tsx             # Route: "/pustaka" (Wariga Glossary & Knowledge Base)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx           # Responsive top bar + mobile bottom nav
│   │   │   ├── ThemeToggle.tsx      # Rahina (Light) / Wengi (Dark) switcher
│   │   │   └── LangToggle.tsx       # ID/Bali <-> EN switcher
│   │   ├── wariga/
│   │   │   ├── LunarPhaseGraphic.tsx# Dynamic SVG moon synced to Penanggal/Pangelong
│   │   │   ├── WewaranGrid.tsx      # 10-card grid (Ekawara to Dasawara + Urip)
│   │   │   ├── CalendarGrid.tsx     # Monthly grid with Pawukon alignment & Rainan dots
│   │   │   ├── DayDetailDrawer.tsx  # Slide-over drawer for full daily Wariga breakdown
│   │   │   ├── DewasaPill.tsx       # Status badge (Ayu / Ala) with tooltip/description
│   │   │   └── OtonanCard.tsx       # Birth profile card + next 5 Otonan + .ics export
│   │   └── ui/                      # Reusable primitives (Button, Card, Input, Badge, Drawer)
│   ├── lib/
│   │   ├── wariga/
│   │   │   ├── types.ts             # All TypeScript interfaces & enums
│   │   │   ├── constants.ts         # Wuku (30), Wewaran (1-10), Sasih (12), Urip tables
│   │   │   ├── pawukon.ts           # Deterministic 210-day Pawukon & Wewaran engine
│   │   │   ├── saka.ts              # Deterministic Saka calendar (Pengalantaka & Nampih Sasih)
│   │   │   ├── dewasa.ts            # Rule engine for Ala Ayuning Dewasa
│   │   │   ├── rainan.ts            # Rule engine for Purnama, Tilem, Tumpek, Galungan, etc.
│   │   │   ├── otonan.ts            # Otonan calculator + .ics generator
│   │   │   └── index.ts             # Unified `getWarigaForDate(date: Date): WarigaDay` API
│   │   ├── data/
│   │   │   ├── dewasa-rules.json    # Structured rules & bilingual descriptions
│   │   │   ├── wuku-profiles.json   # 30 Wuku mythology, Dewa, Kayu, Burung, Watak
│   │   │   └── pustaka-glossary.json# Searchable Wariga dictionary
│   │   └── utils/
│   │       ├── ics.ts               # RFC 5545 .ics file generator for Otonan/Rainan
│   │       └── cn.ts                # clsx + tailwind-merge utility
│   └── tests/
│       ├── pawukon.test.ts          # Unit tests for Wuku & Wewaran accuracy
│       ├── saka.test.ts             # Unit tests for Nyepi, Purnama, Tilem, Nampih Sasih
│       └── otonan.test.ts           # Unit tests for 210-day Otonan cycles
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 3. Core Data Schemas (`src/lib/wariga/types.ts`)

The AI Agent MUST implement these exact TypeScript interfaces:

```typescript
export type WewaranItem = {
  index: number;
  name: string;
  urip: number;
};

export type WukuInfo = {
  index: number;       // 0 (Sinta) to 29 (Watugunung)
  name: string;
  urip: number;
  dewa: string;
  kayu: string;
  burung: string;
  watak: { id: string; en: string };
};

export type LunarPhaseType = 'PENANGGAL' | 'PANGELONG';

export type SakaInfo = {
  year: number;        // e.g., 1948
  sasihIndex: number;  // 1 (Kasa) to 12 (Sada)
  sasihName: string;
  isNampih: boolean;   // True if intercalary month (Mala/Nampih Sasih)
  phase: LunarPhaseType;
  day: number;         // 1 to 15 (15 Penanggal = Purnama, 15 Pangelong = Tilem)
  isPurnama: boolean;
  isTilem: boolean;
  isNgunaratri: boolean;
};

export type DewasaCategory =
  | 'DEWA_YADNYA'
  | 'PITRA_YADNYA'
  | 'MANUSA_YADNYA'
  | 'RSI_YADNYA'
  | 'BHUTA_YADNYA'
  | 'AGRICULTURE'
  | 'CONSTRUCTION'
  | 'BUSINESS';

export type DewasaItem = {
  id: string;
  name: string;
  type: 'AYU' | 'ALA';
  categories: DewasaCategory[];
  description: { id: string; en: string };
};

export type RainanItem = {
  id: string;
  name: string;
  importance: 'MAJOR' | 'REGULAR'; // MAJOR: Nyepi, Galungan, Kuningan, Saraswati, Pagerwesi
  description: { id: string; en: string };
};

export type WarigaDay = {
  dateISO: string;     // YYYY-MM-DD (WITA / UTC+8 normalized)
  pawukonDay: number;  // 0 to 209
  wuku: WukuInfo;
  wewaran: {
    ekawara: WewaranItem;
    dwiwara: WewaranItem;
    triwara: WewaranItem;
    caturwara: WewaranItem;
    pancawara: WewaranItem;
    sadwara: WewaranItem;
    saptawara: WewaranItem;
    astawara: WewaranItem;
    sangawara: WewaranItem;
    dasawara: WewaranItem;
  };
  totalUrip: number;   // Saptawara Urip + Pancawara Urip
  ingkel: string;
  jejepan: string;
  watekAlit: string;
  watekMadya: string;
  lintang: string;
  pancasuda: string;
  pararasan: string;
  rakam: string;
  saka: SakaInfo;
  rainan: RainanItem[];
  dewasa: DewasaItem[];
};
```

---

## 4. Wariga Engine Algorithmic Specification

### 4.1 Timezone Normalization
* Always normalize input `Date` objects to **WITA (`Asia/Makassar`, UTC+8)** calendar date `(year, month, day)` before computing day offsets. Never rely on local browser timezone offsets that could shift dates across midnight.

### 4.2 Pawukon Engine (`src/lib/wariga/pawukon.ts`)
* **Reference Epoch:** `1970-01-01` (Thursday / *Wraspati*, *Wage*, *Wuku Sinta* day 4? **Verify & Anchor:** Use a known modern anchor such as `2000-01-01` = *Saniscara* (Saturday), *Umanis*, *Wuku Sinta* -> `pawukonDay = 6`, or `2024-02-28` = *Buda Kliwon Dungulan* (Galungan) -> `pawukonDay = 73`).
* **Formula:**
  * `deltaDays = differenceInCalendarDays(targetDate, EPOCH_DATE)`
  * `pawukonDay = ((EPOCH_PAWUKON_DAY + deltaDays) % 210 + 210) % 210`
  * `wukuIndex = Math.floor(pawukonDay / 7)` (0..29)
  * `saptawaraIndex = pawukonDay % 7` (0 = Redite/Sunday .. 6 = Saniscara/Saturday)
  * `pancawaraIndex = pawukonDay % 5` (0 = Umanis, 1 = Paing, 2 = Pon, 3 = Wage, 4 = Kliwon)
  * `triwaraIndex = pawukonDay % 3` (0 = Pasah, 1 = Beteng, 2 = Kajeng)
  * `sadwaraIndex = pawukonDay % 6` (0 = Tungleh .. 5 = Maulu)
  * **Special Rules (Jaya/Ngunaratri in Wewaran):**
    * *Caturwara* (4): On `pawukonDay` 70, 71, 72 (Wuku Dungulan: Redite, Soma, Anggara), *Jaya* repeats 3 times.
    * *Astawara* (8): On `pawukonDay` 70, 71, 72, *Kala* repeats 3 times.
    * *Sangawara* (9): On `pawukonDay` 0, 1, 2, 3 (Wuku Sinta: Redite–Buda), *Dangu* repeats 4 times.
    * *Ekawara* (1): Derived from `(saptawara.urip + pancawara.urip) % 2 === 1 ? 'Luang' : ''`.
    * *Dwiwara* (2): Derived from `(saptawara.urip + pancawara.urip) % 2 === 0 ? 'Menga' : 'Pepet'`.
    * *Dasawara* (10): Derived from `(saptawara.urip + pancawara.urip + 1) % 10`.

### 4.3 Saka Engine (`src/lib/wariga/saka.ts`)
* Implement the **Pengalantaka Eka Sungsang** system (standard Balinese *Kalender Bali* PHDI / Bambang Gde Rawi):
  * Anchor to a verified *Tilem* / *Purnama* epoch (e.g., `2000-01-06` or `2024-03-11` = *Nyepi*, *Penanggal 1 Sasih Kedasa*, *Saka 1946*).
  * Apply the **Ngunaratri** rule: every 63 days, the lunar day advances by 2 instead of 1.
  * Apply the **Nampih Sasih** (intercalary month) rule based on the 19-year Metonic/Saka cycle (`sakaYear % 19`), inserting *Nampih Desta* or *Nampih Sada* according to standard PHDI *Pengalantaka* rules.
  * **Mandatory Unit Test Verification Dates:**
    * `2024-02-28`: Galungan (*Buda Kliwon Dungulan*)
    * `2024-03-11`: Nyepi (*Saka 1946*, *Penanggal 1 Sasih Kedasa*)
    * `2025-03-29`: Nyepi (*Saka 1947*, *Penanggal 1 Sasih Kedasa*)
    * `2026-03-19`: Nyepi (*Saka 1948*, *Penanggal 1 Sasih Kedasa*)

---

## 5. `pen.dev` Design System & Execution Protocol

The AI Agent MUST use the **`pen.dev`** plugin to design the application before implementing React components.

### 5.1 Design Aesthetic: "Sacred Modernism"
* **Vibe:** Editorial, serene, museum-grade typography, generous whitespace, warm organic tones inspired by *Lontar* manuscripts and Balinese volcanic stone, paired with crisp modern data visualization.
* **Typography:**
  * `--font-display`: `'Cormorant Garamond', Georgia, serif` (Weights: 500, 600, 700) — Used for *Wuku*, *Sasih*, *Rainan* headers, and Hero dates.
  * `--font-sans`: `'Plus Jakarta Sans', system-ui, sans-serif` (Weights: 400, 500, 600, 700) — Used for UI controls, calendar numbers, *Wewaran* tables, and body text.
  * `--font-mono`: `'JetBrains Mono', monospace` — Used for *Urip* numbers and date codes.

### 5.2 Exact Color Tokens (Create in `pen.dev` Variables)

| Token Name | Light Mode (*Rahina*) | Dark Mode (*Wengi*) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAF7F2` | `#121110` | Main page background (*Lontar* parchment / Obsidian) |
| `--bg-surface` | `#FFFFFF` | `#1C1A18` | Cards, calendar cells, drawers |
| `--bg-elevated` | `#F3EDE2` | `#262320` | Subtle highlights, active tabs, hover states |
| `--text-primary` | `#1C1917` | `#F5F2EB` | Primary headings & body |
| `--text-secondary` | `#57534E` | `#A8A29E` | Metadata, labels, captions |
| `--border-subtle` | `#E7E0D3` | `#2E2A26` | Hairline borders & grid dividers |
| `--accent-gold` | `#C59B27` | `#D4AF37` | Active states, *Wuku* badges, primary highlights |
| `--accent-terracotta` | `#B84A39` | `#D96B59` | *Rainan* markers, *Ala* (inauspicious) indicators |
| `--accent-palm` | `#2D5A27` | `#4E8C46` | *Ayu* (auspicious) indicators, *Dewasa Ayu* tags |

### 5.3 Step-by-Step `pen.dev` Agent Workflow
1. **Initialize File:** Create/open `design/wariga-system.pen` using `pen.dev`.
2. **Define Variables:** Register all color tokens (with `Rahina` and `Wengi` modes), typography scales (`display-xl` 48px, `display-lg` 32px, `heading-md` 20px, `body-md` 15px, `caption-sm` 12px), and spacing/radius tokens (`radius-sm: 8px`, `radius-md: 14px`, `radius-lg: 20px`).
3. **Create Component Frames (Canvas Page 1: `Components`):**
   * `CalendarCell` (Variants: `Default`, `Today`, `Selected`, `HasRainan`, `Purnama`, `Tilem`).
   * `WewaranCard` (Compact 2-line card showing Wewaran level, Balinese name, and circular *Urip* badge).
   * `DewasaPill` (Variants: `Ayu` in Palm Green, `Ala` in Terracotta).
   * `LunarPhaseWidget` (Circular moon visualization with *Sasih* + *Penanggal/Pangelong* label).
   * `OtonanTimelineCard` (Countdown badge + Gregorian date + *Wuku*/*Saptawara*/*Pancawara* + Export `.ics` button).
4. **Create High-Fidelity Screen Frames (Canvas Page 2: `Screens`):**
   * `01_Dashboard_Desktop` (1440×900) & `01_Dashboard_Mobile` (390×844)
   * `02_Calendar_Desktop` (1440×900) & `02_Calendar_Mobile` (390×844)
   * `03_DewasaAyu_Desktop` (1440×900)
   * `04_Otonan_Desktop` (1440×900)
   * `05_Pustaka_Desktop` (1440×900)
5. **Visual Audit:** Inspect generated `pen.dev` screenshots/previews to ensure:
   * High contrast (WCAG AA minimum 4.5:1 for text).
   * No overlapping text in calendar cells on 390px mobile viewports.
   * Balanced visual hierarchy (Hero date & *Wuku* immediately scannable).
6. **Token Export:** Translate the finalized `pen.dev` variables into `src/app/globals.css`.

---

## 6. Atomic Execution Roadmap (Task-by-Task for AI Agent)

### Phase 1: Project Scaffolding & Configuration
* [ ] **Task 1.1:** Initialize Next.js App Router project with TypeScript, Tailwind CSS v4, ESLint, and `src/` directory.
* [ ] **Task 1.2:** Install dependencies: `lucide-react`, `framer-motion`, `date-fns`, `clsx`, `tailwind-merge`, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `vitest`, `@vitejs/plugin-react`.
* [ ] **Task 1.3:** Configure `vitest.config.ts` and add `"typecheck": "tsc --noEmit"` and `"test": "vitest run"` to `package.json`.
* [ ] **Gate 1:** Run `npm run typecheck && npm run build`.

### Phase 2: Wariga Calculation Engine & Datasets
* [ ] **Task 2.1:** Create `src/lib/wariga/types.ts` and `src/lib/wariga/constants.ts` (all 30 *Wuku*, *Wewaran* 1–10 with *Urip*, 12 *Sasih*, *Ingkel*, *Jejepan*, *Watek*, *Lintang*, *Pancasuda*, *Pararasan*, *Rakam*).
* [ ] **Task 2.2:** Implement `src/lib/wariga/pawukon.ts` including special *Jaya*/*Kala*/*Dangu* repeat rules.
* [ ] **Task 2.3:** Implement `src/lib/wariga/saka.ts` with *Pengalantaka*, *Ngunaratri*, and *Nampih Sasih*.
* [ ] **Task 2.4:** Create `src/lib/data/dewasa-rules.json`, `wuku-profiles.json`, and `pustaka-glossary.json` with bilingual (`id`, `en`) content.
* [ ] **Task 2.5:** Implement `src/lib/wariga/dewasa.ts`, `rainan.ts`, `otonan.ts`, `src/lib/utils/ics.ts`, and unified `src/lib/wariga/index.ts`.
* [ ] **Task 2.6:** Write comprehensive unit tests in `src/tests/pawukon.test.ts`, `saka.test.ts`, and `otonan.test.ts` verifying 2024–2026 *Nyepi*, *Galungan*, *Kuningan*, *Purnama*, and *Tilem*.
* [ ] **Gate 2:** Run `npm run test` — **100% of tests MUST pass**.

### Phase 3: UI/UX Design in `pen.dev`
* [ ] **Task 3.1:** Execute Section 5.3 steps 1–3: Create `design/wariga-system.pen`, define *Rahina* & *Wengi* variables, and design all 5 core reusable components.
* [ ] **Task 3.2:** Execute Section 5.3 step 4: Design all Desktop (1440px) and Mobile (390px) screen mockups.
* [ ] **Task 3.3:** Perform visual inspection via `pen.dev` preview tools; refine spacing, alignment, and contrast.
* [ ] **Task 3.4:** Sync all finalized design tokens into `src/app/globals.css` and load Google Fonts (*Cormorant Garamond*, *Plus Jakarta Sans*, *JetBrains Mono*) in `src/app/layout.tsx`.

### Phase 4: Core Layout & Today's Wariga Dashboard (`/`)
* [ ] **Task 4.1:** Build `ThemeToggle` (*Rahina*/*Wengi*), `LangToggle` (`ID`/`EN`), and responsive `Navbar` (top bar on desktop, bottom tab bar on mobile).
* [ ] **Task 4.2:** Build `LunarPhaseGraphic.tsx` (crisp SVG rendering waxing/waning moon based on *Penanggal*/*Pangelong* 1–15).
* [ ] **Task 4.3:** Build `WewaranGrid.tsx` and `DewasaPill.tsx`.
* [ ] **Task 4.4:** Assemble `src/app/page.tsx` (Today's Wariga Dashboard):
  * Hero Banner: Today's Gregorian Date, *Wuku*, *Saptawara* + *Pancawara*, *Sasih* + *Saka Year*, and `LunarPhaseGraphic`.
  * Quick *Rainan* Alert Banner (if today is a *Rainan*, or countdown to the next major *Rainan*).
  * Daily *Ala Ayuning Dewasa* summary section.
  * Full 10-*Wewaran* & *Urip* breakdown grid.
* [ ] **Gate 4:** Run `npm run typecheck && npm run build`.

### Phase 5: Interactive Monthly Calendar (`/calendar`)
* [ ] **Task 5.1:** Build `CalendarGrid.tsx` displaying a full Gregorian month with:
  * Month/Year navigation + "Jump to Today" button.
  * Each cell showing: Gregorian day, *Pancawara*, *Wuku* label (on Sundays/Redite), *Purnama* (gold hollow/filled circle) / *Tilem* (obsidian circle), and *Rainan* dot indicator.
* [ ] **Task 5.2:** Build `DayDetailDrawer.tsx` (Radix Dialog / Framer Motion slide-over) that opens when any date cell is clicked, showing complete `WarigaDay` data.
* [ ] **Task 5.3:** Implement `src/app/calendar/page.tsx`.

### Phase 6: Specialized Tools (`/dewasa-ayu`, `/otonan`, `/pustaka`)
* [ ] **Task 6.1:** Implement `/dewasa-ayu`:
  * Category filter chips (`DEWA_YADNYA`, `MANUSA_YADNYA`, `CONSTRUCTION`, `BUSINESS`, etc.) + Date Range picker (default: next 30 days).
  * Results list showing matching dates with their *Ayu* reasons and any *Ala* warnings.
* [ ] **Task 6.2:** Implement `/otonan`:
  * Birth date input form -> computes *Wuku*, *Saptawara*, *Pancawara*, total *Urip*, and *Watak* profile.
  * Displays next 5 upcoming *Otonan* dates (every 210 days) with one-click `.ics` calendar download.
  * `localStorage` persistence to save/manage multiple family member profiles.
* [ ] **Task 6.3:** Implement `/pustaka`:
  * Instant search bar + category tabs (*Wewaran*, *Wuku*, *Sasih*, *Dewasa*) rendering `pustaka-glossary.json`.

### Phase 7: Final QA, Accessibility & Production Readiness
* [x] **Task 7.1:** Verify responsive layouts at `390px` (Mobile), `768px` (Tablet), and `1440px` (Desktop) across all six implemented routes.
* [x] **Task 7.2:** Verify *Rahina* and *Wengi*, Indonesian and English, keyboard focus, and axe WCAG A/AA checks, including the Calendar drawer and populated Otonan profile.
* [x] **Task 7.3:** Add page titles and descriptions, site Open Graph metadata and artwork, and a browser icon.
* [x] **Final Gate:** Run `npm run typecheck && npm run test && npm run lint && npm run build && npm run test:e2e`. The clean production run passed 74 Vitest tests and 23 Playwright tests with zero warnings and errors in the gate output and no browser console errors or hydration warnings in the tested flows.
