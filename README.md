# Wariga Bali

Wariga Bali is a bilingual Balinese calendar with daily Pawukon and Saka details, a monthly calendar, a Rainan explorer, a Dewasa Ayu finder, an Otonan calculator, Pewacakan readings, and a Wariga glossary.

Calendar calculations use WITA (UTC+8). The Saka chronology starts on 6 January 2000. Theme, language, and saved Otonan profiles are stored in the current browser.

## Pewacakan

Open `/pewacakan` and enter a birth date or choose a saved Otonan profile. The header follows that birth selection across all five tabs and when opening the Otonan schedule in the same browser tab. It shows the Gregorian and available Saka birth dates, Wuku, Lintang, total Urip, and Pengider-ider Pancawara. **Salin Ringkasan Lengkap** copies the reading in Indonesian.

- **Ringkasan** shows Wuku and Lintang, Pengider-ider, eight classical attributes, and the active Pal Sri Sedana period.
- **Watak & Simbol** expands Wuku iconography, Palalintangan, the base elements and lunar phase, and the Wewaran 1–10 table.
- **Rejeki & Hidup** charts 7–18 six-year brackets by total Urip, with an active bracket, a 0–8 score legend, adjacent periods, and a repeated-cycle notice where applicable.
- **Otonan & Bayuh** shows the next Otonan, Bayuh Oton indications with four optional family and birth context checkboxes, Sesayut and Pengider-ider references, an upakara outline, and up to three Pengelukatan dates linked to Kalender Bali. The panel includes guidance on Desa Kala Patra and a sourced Kanda Pat reference. The active Bayuh reading appears in the copied summary and A4 reports.
- **Petemon** compares two dates, including identical dates, using Tenung Urip Bagi 4, Bagi 5, and Pengider-ider Pancawara harmony. It shows both Urip contributions and the synthesis.

The interface supports Rahina and Wengi and follows the app language preference. Expanded reference passages supplied in Indonesian retain their original wording. Birth dates earlier than 6 January 2000 still have Pawukon readings. Saka-dependent sections indicate when the source chronology does not cover the date. These readings support cultural learning and personal reflection.

Choose **Cetak / Simpan PDF** in the birth profile header to print or save an A4 PDF from your browser. Add an optional owner name, then choose **Lengkap** for all eight layers across two pages or **Ringkas** for a one-page summary with the active Pal Sri Sedana score, next Otonan, and Bayuh Oton badge. If you have evaluated a Petemon pair that includes the active profile, the full report includes its summary by default. Both layouts use a light print palette in either screen theme.

## Development

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The visual reference and exported tokens are in [design](design/wariga-handoff.md).

## Release checks

```sh
npm run typecheck
npm run test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

Run the release build with `npm start`. Next.js needs a server because the daily views resolve the current date in Bali at request time.

The browser suite starts its own production server on port 3109 by default. Set `WARIGA_E2E_PORT` if that port is occupied. It checks seven routes at 375, 390, 768, and 1440 pixels in both themes. Pewacakan covers populated birth readings and Petemon results in both languages. The suite also checks keyboard interactions, axe accessibility, locale persistence, Bayuh links into Kalender Bali, and A4 page counts for both print layouts. Screenshots and PDFs go to `test-results/`. Set `WARIGA_BROWSER_CHANNEL=chrome` or `msedge` to use a locally installed browser.

To test a production server you started yourself, set `WARIGA_E2E_EXTERNAL_SERVER=1` and set `WARIGA_E2E_PORT` to its port.

## Deployment

Production uses [Wariga Bali](https://wariga.dwiputra.my.id). Copy `.env.example` to `.env.local` for local configuration. Set `NEXT_PUBLIC_SITE_URL=https://wariga.dwiputra.my.id` before building. Next.js embeds the origin in canonical links, social previews, and the sitemap. Rebuild when changing domains. Existing deployments can still use `WARIGA_SITE_URL` when `NEXT_PUBLIC_SITE_URL` is unset.

For Docker, supply the same public origin as the build argument. The container listens on port 3000 and runs the Next.js standalone server as a non-root user.

```sh
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://wariga.dwiputra.my.id -t wariga-bali .
docker run --rm -p 3000:3000 wariga-bali
```
