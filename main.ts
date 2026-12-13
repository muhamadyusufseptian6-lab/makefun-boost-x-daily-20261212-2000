// Boost-X daily 12 Dec 2026 entry program (Node 22, standard library only).
// The entry itself is four quote posts on X; this program only has to hand
// their addresses to the house. It reads POSTS.json from the bot directory,
// checks that it names between one and four distinct X status URLs, and
// copies the file unchanged into the output directory. Anything else is a
// hard failure: a malformed list must never reach the grader quietly.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const statusUrl = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`boost-x entry: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`POSTS.json could not be read from ${botDir}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!);
} catch {
  fail('POSTS.json is not valid JSON');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('POSTS.json must hold a "posts" list of 1 to 4 addresses');
}
for (const post of posts) {
  if (typeof post !== 'string' || !statusUrl.test(post)) {
    fail(`not an X status address: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  fail('POSTS.json names the same post twice');
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw!);
console.log(`boost-x entry: copied ${posts.length} post address(es) to ${outputDir}`);
