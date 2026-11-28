// Entry program for makefun-x-reposts-02 (Node 22, standard library only).
// It hands in POSTS.json: the list of the entrant's own X posts, each one a
// quote of, or a direct reply to, a different post of make.fun's pool on
// x.com/makefunai, from one public account. The house reads the posts
// themselves from X and scores their reposts (2), quotes (2) and likes (1);
// nothing this program writes about them is scored.
//
// The program reads POSTS.json from the repository root, checks its shape
// (an object with a "posts" list of 1 to 15 X post addresses), and writes
// the file out to the output directory byte for byte.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_URL = /^https?:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+(\/.*)?$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const source = join(BOT_DIR, 'POSTS.json');
let raw: string;
try {
  raw = readFileSync(source, 'utf8');
} catch (err) {
  fail(`cannot read ${source}: ${(err as Error).message}`);
}

let doc: unknown;
try {
  doc = JSON.parse(raw!);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) {
  fail('POSTS.json must be a JSON object with a "posts" list');
}
const posts = (doc as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json must hold a "posts" list');
}
if (posts.length < 1 || posts.length > 15) {
  fail(`POSTS.json names ${posts.length} posts; it must name 1 to 15`);
}
for (const item of posts) {
  if (typeof item !== 'string' || !POST_URL.test(item)) {
    fail(`not an X post address: ${String(item)}`);
  }
}
const seen = new Set<string>();
for (const item of posts as string[]) {
  const id = item.match(/\/status\/(\d+)/)![1];
  if (seen.has(id)) {
    fail(`post ${id} is named twice; one post of yours per make.fun post`);
  }
  seen.add(id);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw!, 'utf8');
console.log(`handed in ${posts.length} post${posts.length === 1 ? '' : 's'} in POSTS.json`);
