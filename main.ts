// Entry program for the make.fun boost bounty boost-x-daily-20261202-0600.
//
// The entry itself is the four X posts listed in POSTS.json at the repo root:
// each one quotes a different recent @makefunai post. This program's only job
// is to hand that list to the grader: it reads POSTS.json from the bot
// directory and writes it into the output directory, then exits 0.
//
// Outside the grader's container the two directories come from the
// environment:
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir =
  process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`POSTS.json: ${message}`);
  process.exit(1);
}

// X share links arrive with tracking suffixes (?a=...&s=20). Parse each
// address properly and hand in the canonical form, so the list the house
// reads is exactly https://x.com/<handle>/status/<id> for every post.
function canonicalPostAddress(
  value: unknown,
): string {
  if (typeof value !== 'string') fail(`post address is not a string: ${String(value)}`);
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    fail(`not a URL: ${value}`);
  }
  const match = /^\/([^/]+)\/status\/(\d+)$/.exec(url.pathname);
  if (url.protocol !== 'https:' || (url.hostname !== 'x.com' && url.hostname !== 'twitter.com') || !match) {
    fail(`not an X post address: ${value}`);
  }
  return `https://x.com/${match[1]}/status/${match[2]}`;
}

function readPosts(dir: string): string[] {
  const raw = readFileSync(join(dir, 'POSTS.json'), 'utf8');
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    fail('not valid JSON');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    fail('must be a JSON object with a "posts" array');
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
    fail('"posts" must name between 1 and 4 post addresses');
  }
  const canonical = posts.map(canonicalPostAddress);
  if (new Set(canonical).size !== canonical.length) {
    fail('the same post is named twice');
  }
  return canonical;
}

const posts = readPosts(botDir);
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), JSON.stringify({ posts }), 'utf8');
console.log(`handed in ${posts.length} post addresses`);
