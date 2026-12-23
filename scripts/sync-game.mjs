#!/usr/bin/env node
// Copies the game files listed in sync.manifest.json and writes src/data/game.json from the game's catalogs.
// Usage: npm run sync [-- --force]. GAME_DIR overrides the game checkout (default ../spacout_privateer).
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { availableParallelism } from 'node:os';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, extname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { buildFacts } from './lib/facts.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(root, 'sync.manifest.json');
const lockPath = join(root, 'sync.lock.json');
const factsPath = join(root, 'src/data/game.json');
const DEST_ROOTS = ['public/models/', 'src/assets/game/', 'src/assets/fonts/', 'public/media/radio/'];
const RADIO_DIR = 'public/media/radio';
const SONG_KBPS = 96;
const IMAGE_OUT = ['.webp', '.png', '.jpg'];
const force = process.argv.includes('--force');

function die(msg) {
  console.error(`sync: ${msg}`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const gameDir = resolve(root, process.env.GAME_DIR ?? manifest.gameDir);
if (!existsSync(join(gameDir, 'project.godot'))) {
  die(`game repo not found at ${gameDir}. Clone it there or set GAME_DIR=/path/to/spacout_privateer.`);
}
const maxSide = manifest.maxImageSide;
const quality = manifest.webpQuality;

// Check the whole manifest before touching anything.
const seen = new Set();
for (const { src, dest } of manifest.files) {
  const where = `manifest entry ${src} -> ${dest}`;
  if (!/\.(png|glb|ttf)$/.test(src)) die(`${where}: only .png, .glb and .ttf sources are synced`);
  if (src.includes('_midjourney/') || src.startsWith('assets/art/story/')) die(`${where}: _midjourney and story art stay out of the public site`);
  if (!DEST_ROOTS.some((r) => dest.startsWith(r)) || dest.includes('..')) die(`${where}: dest must be under ${DEST_ROOTS.join(' or ')}`);
  if (seen.has(dest)) die(`${where}: dest listed twice`);
  seen.add(dest);
  const out = extname(dest);
  if (/\.(glb|ttf)$/.test(src) ? out !== extname(src) : !IMAGE_OUT.includes(out)) die(`${where}: can't turn ${extname(src)} into ${out}`);
  if (!existsSync(join(gameDir, src))) die(`${where}: source missing in the game repo`);
}

// Facts first: if a catalog changed shape, stop before any file moves.
let facts;
try {
  facts = buildFacts(gameDir, manifest.facts ?? {});
} catch (err) {
  die(`${err.message}\nNothing was written. Update scripts/lib/facts.mjs to the game's new shape.`);
}

// The radio's songs and host clips come from the facts, not the manifest: re-encode songs to AAC (Safari has no
// Vorbis), copy the clips as they are, and point game.json at the public URLs.
const jobs = [...manifest.files];
for (const song of facts.radio.songs) {
  const dest = `${RADIO_DIR}/songs/${song.id}.m4a`;
  jobs.push({ src: song.src, dest });
  song.url = '/' + dest.slice('public/'.length);
  delete song.src;
}
for (const station of facts.radio.stations) {
  for (const kind of ['intro', 'banter', 'pirates']) {
    station[kind] = station[kind].map(({ text, key, src }) => {
      const dest = `${RADIO_DIR}/${station.sector}/${key}.mp3`;
      jobs.push({ src, dest });
      return { text, url: '/' + dest.slice('public/'.length) };
    });
  }
}

const lock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, 'utf8')) : {};
const settings = JSON.stringify({ maxSide, quality, SONG_KBPS });
const nextLock = {};
const counts = { copied: 0, skipped: 0, removed: 0 };

async function syncOne({ src, dest }) {
  const srcBytes = readFileSync(join(gameDir, src));
  const hash = createHash('sha256').update(srcBytes).update(settings).digest('hex').slice(0, 16);
  const destAbs = join(root, dest);
  nextLock[dest] = { src, hash };
  if (!force && lock[dest]?.hash === hash && lock[dest]?.src === src && existsSync(destAbs)) {
    counts.skipped++;
    return;
  }
  mkdirSync(dirname(destAbs), { recursive: true });
  if (/\.(glb|ttf|mp3)$/.test(src)) {
    copyFileSync(join(gameDir, src), destAbs);
  } else if (src.endsWith('.ogg')) {
    await run('ffmpeg', ['-v', 'error', '-y', '-i', join(gameDir, src), '-vn', '-c:a', 'aac', '-b:a', `${SONG_KBPS}k`, '-movflags', '+faststart', destAbs]);
  } else {
    let img = sharp(srcBytes).resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true });
    const out = extname(dest);
    img = out === '.webp' ? img.webp({ quality, effort: 6 }) : out === '.png' ? img.png({ compressionLevel: 9 }) : img.jpeg({ quality, mozjpeg: true });
    await img.toFile(destAbs);
  }
  counts.copied++;
  console.log(`  + ${dest}`);
}

const run = promisify(execFile);
const queue = jobs;
const workers = Array.from({ length: availableParallelism() }, async () => {
  while (queue.length) await syncOne(queue.shift());
});
await Promise.all(workers);

for (const dest of Object.keys(lock)) {
  if (dest in nextLock) continue;
  if (!DEST_ROOTS.some((r) => dest.startsWith(r)) || dest.includes('..')) die(`sync.lock.json: refusing to delete ${dest}`);
  rmSync(join(root, dest), { force: true });
  counts.removed++;
  console.log(`  - ${dest}`);
}

const sorted = Object.fromEntries(Object.entries(nextLock).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(lockPath, JSON.stringify(sorted, null, 2) + '\n');
mkdirSync(dirname(factsPath), { recursive: true });
writeFileSync(factsPath, JSON.stringify(facts, null, 2) + '\n');

console.log(
  `sync: ${counts.copied} written, ${counts.skipped} unchanged, ${counts.removed} removed; ` +
    `${relative(root, factsPath)}: ${facts.ships.length} ships, ${facts.factions.length} factions, ` +
    `${facts.commodities.length} commodities, ${facts.places.length} places, ${facts.radio.songs.length} radio songs`,
);
