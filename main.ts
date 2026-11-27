// DealBeacon entry point (Node 22, standard library only).
//
// What this does: it takes the finished static site in app/ and the four
// screenshots in screenshots/, lays them out in the output directory the
// grader reads, and writes dossier.json there — the summary the judge reads
// (first-load files and bytes, screenshots, and a source outline), produced
// by the vendored make.fun library so the dossier bytes match the scorer's
// own copy exactly. Leave vendor/makefun-frontend.ts untouched.
//
// The site itself is plain static files: app/index.html plus its ES modules
// and CSS, with every deal baked into app/data.js. No build step, no network
// request at runtime. Run it locally with:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// then serve the output (or run `node serve.ts` for the source tree) and
// open http://localhost:8080. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Directory this file lives in, and where the graded output goes.
const sourceDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's own caps for this competition (see the kit's reference
// gate): only text_max_bytes shapes the dossier bytes; the rest refuse an
// entry the scorer would refuse — more than 4 screenshots, one over
// 256 KiB, more than 993 entries under app/, or app/ over 16 MiB.
const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function layOutEntry() {
  mkdirSync(outputDir, { recursive: true });

  // The whole site, as-is.
  cpSync(join(sourceDir, "app"), join(outputDir, "app"), { recursive: true });

  // The screenshots, when present beside this file.
  const shotsDir = join(sourceDir, "screenshots");
  const shotsOut = join(outputDir, "screenshots");
  mkdirSync(shotsOut, { recursive: true });
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, shotsOut, { recursive: true });
  }

  // The judge's summary of the entry.
  const dossier = buildDossier(outputDir, dossierOptions);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
}

layOutEntry();
