import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const buildId = readFileSync(".next/BUILD_ID", "utf8").trim();
const assets = readdirSync(".next/static", { recursive: true })
  .filter(file => /\.(js|css|woff2)$/.test(file))
  .map(file => "/_next/static/" + file.replaceAll("\\", "/"));

writeFileSync("public/sw.js", [
  `const buildId = ${JSON.stringify(buildId)};`,
  `const assets = ${JSON.stringify(assets)};`,
  readFileSync("worker.js", "utf8"),
].join("\n"));
