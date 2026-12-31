# Wariga Bali design handoff

The pen.dev document has two pages, **Components** and **Screens**. Each screen has four variants. Desktop frames are 1440 × 900 and mobile frames are 390 × 844. Rahina and Wengi use the same geometry.

| Screen | Canvas prefix | Intended surface |
| --- | --- | --- |
| Wariga Hari Ini | 01_Dashboard | Daily Wuku, Rainan, Dewasa and Wewaran at `/` |
| Kalender Bali | 02_Calendar | Monthly grid and selected-day summary at `/calendar` |
| Dewasa Ayu | 03_DewasaAyu | Category and date filters at `/dewasa-ayu` |
| Otonan | 04_Otonan | Date input, birth profile and next five occurrences at `/otonan` |
| Pustaka | 05_Pustaka | Searchable terminology at `/pustaka` |
| Detail Hari | 06_DayDetail | Modal state owned by `/calendar` |
| Rainan | 07_Rainan | Explorer linked from the shell. Its route is a design proposal. |

## Tokens

[wariga-tokens.css](./wariga-tokens.css) exports the canvas variables as CSS custom properties. Use `data-theme="rahina"` or `data-theme="wengi"` on the app root. Map semantic colors into the Tailwind v4 theme during integration if utilities are needed. Load the three font families in the app before visual comparison.

| Role | Family | Size | Weight |
| --- | --- | --- | --- |
| Display XL | Cormorant Garamond | 48 px | 600 |
| Display L | Cormorant Garamond | 32 px | 600 |
| Heading M | Cormorant Garamond | 20 px | 600 |
| Body M | Plus Jakarta Sans | 15 px | 400 |
| Caption S | Plus Jakarta Sans | 12 px | 400–700 |
| Dates and Urip | JetBrains Mono | 10–15 px | 400–600 |

The spacing scale is 4, 8, 12, 16, 20, 24, 32, 40, 48 and 64 px. Border radii are 8, 14 and 20 px. Base surfaces are flat with a single-pixel border. Overlay elevation uses a 12 px vertical offset and 32 px blur with a theme-specific shadow color and scrim. Use primary or secondary text on surfaces. Gold, palm, and terracotta communicate state via indicators paired with labels, outlines, or glyphs. Gold buttons use dark ink in both themes.

Rahina pairs paper-toned surfaces with a sun icon. Wengi pairs volcanic-stone surfaces with a moon icon. The mobile header displays the active theme by name. Heading accents and selected-day borders use the theme's focus color. Calendar legends repeat the glyphs from the cells, with an outlined moon for Purnama and a filled moon for Tilem.

The dashboard visualizes the 30 Wuku in a Pawukon cycle. Highlight the selected Wuku and label its position using a one-based number. The mockup highlights Dungulan, the eleventh Wuku. The mobile birth profile includes a save action adjacent to its heading.

## Components and behavior

| Component | Geometry and states | Implementation contract |
| --- | --- | --- |
| CalendarCell | Seven equal columns. Cells are 83 px desktop and 56 px mobile. Default, Today, Selected, HasRainan, Purnama and Tilem are shown. | Statuses can coexist. Keep date and Pancawara visible, and show Wuku on Sundays. Use an outlined icon for Purnama and a filled icon for Tilem. Provide the full date and statuses in the accessible name and distinguish today from selection. |
| WewaranCard | Cycle label above the day name with a 27 px circular Urip token. | Use all ten cycles in the dashboard. Allow a text fallback when a value is unavailable. |
| RainanTag and DewasaPill | Compact labels with a 7 px semantic marker. Rainan and Ala use terracotta, Ayu uses palm. | Always include the literal label. Expose category and details in the result content. |
| DewasaCard | Date and status above the rule title and description. | Render Ayu reasons and Ala considerations from the selected category and date range. Default to 30 days. |
| LunarPhaseWidget | 72 px circular graphic alongside Sasih and phase text. | Bind the illustration to Penanggal or Pangelong and include a textual phase. |
| OtonanTimelineCard | Gregorian date and Pawukon metadata with a countdown and download affordance. | Render the next five occurrences after the reference date. Label each export action by date. |
| ThemeSwitcher | Rahina and Wengi segments with sun and moon cues. | Expose selected state, support keyboard navigation, and preserve the user's choice. |
| NavigationShell | 72 px desktop top bar. Mobile uses a 64 px header and 64 px bottom bar, with Pustaka in the header. | Brand returns to the dashboard. Mark the active surface, label icon-only actions, and reserve space for the mobile bottom bar and safe area. Desktop and mobile content insets are 64 and 16 px. |
| DayDetailDrawer | 460 px desktop panel. Mobile uses a full-width sheet with 20 px top corners. | Use a dialog with initial focus, Escape dismissal, focus return, and a scrollable interior. The selected date stays identifiable. Ringkasan presents the summary, Wewaran exposes all ten cycles and related values, and Dewasa exposes the day's full guidance. The mockup shows the initial Ringkasan state. |

UI copy in the mockups is Indonesian. Retain Balinese terms in both languages and allow labels to grow or wrap for English. Calendar, lunar, Dewasa and Otonan content serves as design fixture data. The calculation engine and datasets must supply the implementation values.

## Design verification

All 28 frames were checked for canvas dimensions and content bounds. Representative screenshots for every view were visually inspected, including the 390 px calendar in each theme. The final mobile dashboard content clears the bottom bar. Contrast ratios were calculated for text against canvas, surface and elevated backgrounds.

| Pair | Rahina minimum | Wengi minimum |
| --- | ---: | ---: |
| Primary text against the three surfaces | 15.01:1 | 13.98:1 |
| Secondary text against the three surfaces | 6.55:1 | 6.20:1 |
| Focus color against the three surfaces | 5.32:1 | 7.43:1 |
| Dark ink on gold action | 6.74:1 | 8.32:1 |

The npm gate is blocked by the missing `package.json`. Keyboard interaction, reflow in a live browser, and screen reader behavior remain implementation checks.
