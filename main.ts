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
// It also writes /output/manifest.json: a deterministic inventory of the
// hand-in (every copied file with its byte size, sorted by path, no
// timestamps) plus the race summary, so a reader can verify the bundle
// contents without unpacking the dossier. Screenshot count and sizes are
// checked against the caps before anything is copied, failing early with
// the offending file named instead of a late dossier refusal.
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The race as shipped in game/index.html (TOTAL_LAPS, RIVAL_DEFS, item set).
const race = {
  title: 'LANTERN GP — Night Market Grand Prix',
  laps: 3,
  rivals: 7,
  grid: 8,
  items: ['Lantern Boost', 'Chili Pepper', 'Soap Slick', 'Bubble Shield'],
  controls: 'Arrows/WASD steer-gas-brake, Shift drift, Space/E item, P/Esc pause, H help, M mute; touch pedals on touch devices',
  network: 'none — single static page, canvas rendering, WebAudio synthesis',
};

// Deterministic inventory: relative paths sorted, byte sizes, no timestamps,
// so two runs over the same tree write byte-identical manifest.json.
function inventory(root: string, prefix: string): { path: string; bytes: number }[] {
  if (!existsSync(root)) return [];
  const rows: { path: string; bytes: number }[] = [];
  for (const name of readdirSync(root).sort()) {
    const full = join(root, name);
    if (statSync(full).isDirectory()) rows.push(...inventory(full, prefix + name + '/'));
    else rows.push({ path: prefix + name, bytes: statSync(full).size });
  }
  return rows;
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

// Pre-flight: name the offending screenshot here rather than failing inside
// buildDossier after the copy, where the refusal is harder to act on.
const shots = inventory(join(here, 'screenshots'), 'screenshots/');
if (shots.length > caps.screenshots.max) {
  console.error('too many screenshots: ' + shots.length + ' > ' + caps.screenshots.max);
  process.exit(1);
}
for (const shot of shots) {
  if (shot.bytes > caps.screenshots.max_bytes) {
    console.error('screenshot over cap: ' + shot.path + ' is ' + shot.bytes +
      ' bytes > ' + caps.screenshots.max_bytes);
    process.exit(1);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const files = [...inventory(join(here, 'game'), 'game/'), ...shots]
  .sort((a, b) => (a.path < b.path ? -1 : 1));
const manifest = {
  race,
  files,
  total_bytes: files.reduce((sum, f) => sum + f.bytes, 0),
};
writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('LANTERN GP handed in: game/, screenshots/, manifest.json and dossier.json written to ' + out);
  console.log('manifest: ' + files.length + ' files, ' + manifest.total_bytes + ' bytes, ' +
    shots.length + ' screenshots within caps');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused: ' + err.message);
  process.exitCode = 1;
}
