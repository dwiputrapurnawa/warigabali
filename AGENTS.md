# AGENTS.md — Wariga Bali Web App

> **Source of Truth:** Always read and follow `PLAN.md` before executing any task.

## 1. Core Agent Directives
* **Design-First (`pen.dev`):** Never write UI layout code before creating, inspecting, and exporting tokens from `design/wariga-system.pen`.
* **Zero-Hallucination Math:** All *Pawukon* and *Saka* logic in `src/lib/wariga/` must be pure, deterministic TypeScript normalized to **WITA (`Asia/Makassar`, UTC+8)** and 100% verified by Vitest before UI work begins.
* **Strict TypeScript:** `strict: true` in `tsconfig.json`. Zero `any` types. Follow exact schemas in `PLAN.md` Section 3.
* **Exact Architecture:** Maintain the exact folder/file structure in `PLAN.md` Section 2.
* **Visual Fidelity:** Sync `src/app/globals.css` (`@theme`) 1:1 with `pen.dev` variables (*Rahina* Light / *Wengi* Dark modes, *Cormorant Garamond*, *Plus Jakarta Sans*, *JetBrains Mono*).
* **Verification Gate:** At the end of every phase, run:
  ```bash
  npm run typecheck && npm run test && npm run build
  ```
  Do not proceed to the next phase if any check fails.

## 2. Stack Quick Reference
* **Core:** Next.js 15+ (App Router, `src/`), TypeScript 5.x, Tailwind CSS v4
* **UI/Motion:** Radix UI (`dialog`, `popover`, `tabs`, `select`), Framer Motion, `lucide-react`
* **Testing/Utils:** Vitest, `@testing-library/react`, `date-fns`, `clsx`, `tailwind-merge`
* **State:** React Context + `localStorage` (saved *Otonan* profiles, theme, bilingual `ID`/`EN`)

---

## 3. Phase Execution Prompts (Phase 0 – Phase 7)

Copy and paste these prompts sequentially to drive the AI Agent through the entire build.

### Phase 0: Pre-Flight & Plan Alignment
> **Prompt:**
> "Read `AGENTS.md` and `PLAN.md` thoroughly. Audit the current workspace, verify Node/npm and `pen.dev` MCP tool availability, and summarize any missing prerequisites. Do not generate application code yet. Confirm you understand the directory structure, Wariga math constraints, and `pen.dev` design-first mandate."

### Phase 1: Project Scaffolding & Configuration
> **Prompt:**
> "Execute **Phase 1** of `PLAN.md`. Initialize the Next.js App Router project with TypeScript (`strict: true`), Tailwind CSS v4, ESLint, and `src/` directory. Install all required dependencies (`lucide-react`, `framer-motion`, `date-fns`, `clsx`, `tailwind-merge`, Radix UI primitives, `vitest`, `@vitejs/plugin-react`). Configure `vitest.config.ts` and add `typecheck` and `test` scripts to `package.json`. Run **Gate 1** (`npm run typecheck && npm run build`) and report results."

### Phase 2: Wariga Calculation Engine & Datasets
> **Prompt:**
> "Execute **Phase 2** of `PLAN.md`. Implement `src/lib/wariga/types.ts`, `constants.ts`, `pawukon.ts` (with WITA normalization and Jaya/Kala/Dangu repeat rules), and `saka.ts` (Pengalantaka Eka Sungsang, Ngunaratri, Nampih Sasih). Create bilingual (`id`, `en`) datasets in `src/lib/data/` (`dewasa-rules.json`, `wuku-profiles.json`, `pustaka-glossary.json`). Implement `dewasa.ts`, `rainan.ts`, `otonan.ts`, `src/lib/utils/ics.ts`, and `src/lib/wariga/index.ts`. Write Vitest suites in `src/tests/` verifying 2024–2026 Nyepi, Galungan, Kuningan, Purnama, and Tilem. Run **Gate 2** (`npm run test`) until 100% pass."

### Phase 3: UI/UX Design in `pen.dev`
> **Prompt:**
> "Execute **Phase 3** of `PLAN.md` using the `pen.dev` plugin. Create `design/wariga-system.pen` with Sacred Modernism aesthetics, *Rahina* (Light) and *Wengi* (Dark) color variables, and typography scales. Build all 5 reusable components on Canvas Page 1 (`Components`) and all Desktop (1440×900) and Mobile (390×844) screens on Canvas Page 2 (`Screens`). Visually inspect previews for WCAG AA contrast and mobile fit, then sync all finalized tokens into `src/app/globals.css` and load Google Fonts in `src/app/layout.tsx`."

### Phase 4: Core Layout & Today's Wariga Dashboard (`/`)
> **Prompt:**
> "Execute **Phase 4** of `PLAN.md`, matching `design/wariga-system.pen` 1:1. Build `ThemeToggle`, `LangToggle`, and responsive `Navbar` (desktop top bar, mobile bottom tabs). Build `LunarPhaseGraphic.tsx`, `WewaranGrid.tsx`, and `DewasaPill.tsx`. Assemble `src/app/page.tsx` with the Today's Wariga Hero Banner, *Rainan* alert/countdown, daily *Ala Ayuning Dewasa* summary, and 10-*Wewaran* + *Urip* grid. Run **Gate 4** (`npm run typecheck && npm run build`)."

### Phase 5: Interactive Monthly Calendar (`/calendar`)
> **Prompt:**
> "Execute **Phase 5** of `PLAN.md`. Build `CalendarGrid.tsx` (month/year navigation, Jump to Today, *Pancawara*, Sunday *Wuku* headers, *Purnama*/*Tilem* icons, *Rainan* dots) and `DayDetailDrawer.tsx` (Radix Dialog + Framer Motion slide-over displaying complete `WarigaDay` details). Wire them into `src/app/calendar/page.tsx`. Run `npm run typecheck && npm run build`."

### Phase 6: Specialized Tools (`/dewasa-ayu`, `/otonan`, `/pustaka`)
> **Prompt:**
> "Execute **Phase 6** of `PLAN.md`. Implement: (1) `/dewasa-ayu` with category filter chips, 30-day default date range, and *Ayu*/*Ala* result cards; (2) `/otonan` with birth date calculator, *Watak* profile, next 5 *Otonan* dates, `.ics` export, and `localStorage` family profiles; (3) `/pustaka` with instant search and category tabs over `pustaka-glossary.json`. Run `npm run typecheck && npm run build`."

### Phase 7: Final QA, Accessibility & Production Readiness
> **Prompt:**
> "Execute **Phase 7** of `PLAN.md`. Audit responsive layouts at `390px`, `768px`, and `1440px` across all 5 routes. Verify *Rahina* (Light) and *Wengi* (Dark) contrast and bilingual `ID`/`EN` switching. Add SEO and OpenGraph metadata in `src/app/layout.tsx`. Run the **Final Gate** (`npm run typecheck && npm run test && npm run build`) and confirm zero errors and zero warnings."

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
