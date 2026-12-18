// EMBERFALL — Duel of the Ashen Court (Node 22, standard library only).
//
// The entry is a complete, original fantasy card battler that plays offline in a
// desktop browser from static files: game/index.html + game/style.css + game/game.js,
// no libraries and no network request. Two heroes at 30 HP duel on a floating
// obsidian table above a lava sea — 20-card decks, rising mana, a fanned hand,
// taunt / charge / lifesteal / aegis, targeted spells, a trading AI rival,
// WebAudio synth sounds, mouse + keyboard, title / victory / defeat screens.
//
// This program hands the game in: it copies game/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads, with the vendored make.fun library. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally by serving game/ with any static server, e.g.
//   python3 -m http.server --directory game 8080   →   http://localhost:8080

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

// The scorer's own caps: at most 4 screenshots of 256 KiB, game/ within its
// file-count and byte budgets, and a dossier text budget the outline fits in.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('EMBERFALL dossier written to ' + join(out, 'dossier.json'));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written: ' + err.message);
  process.exitCode = 1;
}
