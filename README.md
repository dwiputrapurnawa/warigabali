# Wariga Bali

Wariga Bali is a bilingual Balinese calendar with daily Pawukon and Saka details, a monthly calendar, a Rainan explorer, a Dewasa Ayu finder, an Otonan calculator, and a Wariga glossary.

Calendar calculations use WITA (UTC+8). The Saka chronology starts on 6 January 2000. Theme, language, and saved Otonan profiles are stored in the current browser.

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

The browser suite starts its own production server on port 3109. It checks six routes at 390, 768, and 1440 pixels in both themes, including keyboard interactions, axe checks, locale persistence, and the Calendar, Rainan, Dewasa Ayu, and Otonan flows. Screenshots go to `test-results/`. Set `WARIGA_BROWSER_CHANNEL=chrome` or `msedge` to use a locally installed browser.

## Deployment

Copy `.env.example` to `.env.local` for local configuration. For a hosted release, set `WARIGA_SITE_URL` to the public HTTPS origin during build and at runtime so social image URLs use the deployed host. No database, credentials, or external font requests are required.

For Docker, supply the same public origin as the build argument. The container listens on port 3000 and runs the Next.js standalone server as a non-root user.

```sh
docker build --build-arg WARIGA_SITE_URL=https://wariga.example -t wariga-bali .
docker run --rm -p 3000:3000 wariga-bali
```
