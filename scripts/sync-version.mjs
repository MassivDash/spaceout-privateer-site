#!/usr/bin/env node
// Writes src/data/version.json from the game's newest published GitHub release. scripts/deploy.sh runs it first.
// Usage: npm run sync:version. GAME_DIR overrides the game checkout (default ../spacout_privateer).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { gameDir } = JSON.parse(readFileSync(join(root, 'sync.manifest.json'), 'utf8'));
const cwd = resolve(root, process.env.GAME_DIR ?? gameDir);

function die(msg) {
  console.error(`sync:version: ${msg}`);
  process.exit(1);
}

let tag;
try {
  tag = execFileSync('gh', ['release', 'view', '--json', 'tagName', '--jq', '.tagName'], { cwd, encoding: 'utf8' }).trim();
} catch (err) {
  die(`can't read the newest release in ${cwd}: ${(err.stderr || err.message).trim()}`);
}
if (!/^v\d+\.\d+\.\d+$/.test(tag)) die(`the newest release is "${tag}", expected v1.2.3`);

const version = tag.slice(1);
writeFileSync(join(root, 'src/data/version.json'), JSON.stringify({ version }, null, 2) + '\n');
console.log(`sync:version: ${version}`);
