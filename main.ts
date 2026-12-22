// LANTERN GP — Night Market Grand Prix, a best-kart-racer-game entry.
// Node 22, standard library only. The game is the static site under game/:
// a pseudo-3D kart racer through a lantern-lit coastal night market, three
// laps against seven AI rivals, drift-charge boosts, item boxes, a live
// standings tower and a podium finish, all painted on one canvas with
// WebAudio-synthesised sound and no network request.
//
// This program hands the entry in: it copies game/ and screenshots/ beside
// this file into /output (MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the kit's buildDossier, under the scorer's caps.
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The sealed scorer's caps: only text_max_bytes shapes the dossier bytes;
// the rest refuse an entry that breaks them, so they are checked here first.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('LANTERN GP handed in: game/, screenshots/ and dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused: ' + err.message);
  process.exitCode = 1;
}
