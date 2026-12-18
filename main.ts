// main.ts — make.fun hand-in entry point (Node 22+, no dependencies).
// Copies the playable game and its screenshots into the output
// directory, then writes dossier.json with the official kit builder
// so the handed-in dossier matches the scorer's byte for byte.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

for (const part of ['game', 'screenshots']) {
  const from = join(here, part);
  const to = join(outputDir, part);
  if (!existsSync(from)) {
    throw new Error(`missing ${part}/ next to main.ts — nothing to hand in`);
  }
  rmSync(to, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });
  cpSync(from, to, { recursive: true });
  console.log(`copied ${part}/ -> ${to}`);
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`wrote ${join(outputDir, 'dossier.json')} (${Buffer.byteLength(dossier)} bytes)`);
