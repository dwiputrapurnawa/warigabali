# Wariga Bali

Wariga Bali is a bilingual Balinese calendar with daily Pawukon and Saka details, a monthly calendar, a Rainan explorer, a Dewasa Ayu finder, an Otonan calculator, Pewacakan readings, and a Wariga glossary.

Calendar calculations use WITA (UTC+8). The Saka chronology starts on 6 January 2000. Theme, language, and saved Otonan profiles are stored in the current browser.

## Pewacakan

Open `/pewacakan` and enter a birth date or choose a saved Otonan profile. The birth reading includes Wuku, Lintang, total Urip, Pararasan, Pancasuda, Rakam, Ekajalaresi when verified, and Pewatekan. You can copy the reading or open the Otonan schedule for the selected date.

Pal Sri Sedana plots verified scores and highlights the current six-year bracket. The number of brackets equals the birth Urip (7–18), and the cycle repeats after the last bracket. The Petemon tab accepts two birth dates, including identical dates, and shows both Urip contributions, their sum, and the traditional Sri, Dana, Lara, or Pati result. Pewacakan is presented for Balinese cultural learning and personal reflection.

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

The browser suite starts its own production server on port 3109 by default. Set `WARIGA_E2E_PORT` if that port is occupied. It checks seven routes at 390, 768, and 1440 pixels in both themes. Pewacakan covers populated birth readings and Petemon results in both languages. The suite also checks keyboard interactions, axe accessibility, locale persistence, and the Calendar, Rainan, Dewasa Ayu, and Otonan flows. Screenshots go to `test-results/`. Set `WARIGA_BROWSER_CHANNEL=chrome` or `msedge` to use a locally installed browser.

To test a production server you started yourself, set `WARIGA_E2E_EXTERNAL_SERVER=1` and set `WARIGA_E2E_PORT` to its port.

## Deployment

Copy `.env.example` to `.env.local` for local configuration. For a hosted release, set `WARIGA_SITE_URL` to the public HTTPS origin during build and at runtime so social image URLs use the deployed host. No database, credentials, or external font requests are required.

For Docker, supply the same public origin as the build argument. The container listens on port 3000 and runs the Next.js standalone server as a non-root user.

```sh
docker build --build-arg WARIGA_SITE_URL=https://wariga.example -t wariga-bali .
docker run --rm -p 3000:3000 wariga-bali
```
