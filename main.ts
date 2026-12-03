// make.fun boost entry: boost-x-daily-20261202-0600.
//
// The graded artifact is the list of X post addresses in POSTS.json.
// This program validates that list, normalizes every address to its
// canonical https://x.com/<handle>/status/<id> form, and copies the
// result into the grader's output directory.
//
// Directories come from the harness environment, with the container
// defaults as fallback:
//   MAKEFUN_BOT_DIR     where POSTS.json lives   (default /bot)
//   MAKEFUN_OUTPUT_DIR  where the answer goes    (default /output)

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function die(reason: string): never {
  console.error(`boost entry: ${reason}`);
  process.exit(1);
}

// Share links carry tracking parameters; the house wants the bare
// address. Parse with the URL parser rather than string surgery so a
// malformed address fails here instead of scoring zero silently.
function normalizeAddress(raw: unknown): string {
  if (typeof raw !== 'string' || raw.trim() === '') {
    die(`post address must be a non-empty string, got: ${String(raw)}`);
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    die(`not a URL: ${raw}`);
  }
  const hostOk = parsed.hostname === 'x.com' || parsed.hostname === 'twitter.com';
  const parts = parsed.pathname.split('/').filter(Boolean);
  if (parsed.protocol !== 'https:' || !hostOk || parts.length !== 3 || parts[1] !== 'status' || !/^\d+$/.test(parts[2])) {
    die(`not an X post address: ${raw}`);
  }
  return `https://x.com/${parts[0]}/status/${parts[2]}`;
}

function loadPosts(dir: string): string[] {
  let text: string;
  try {
    text = readFileSync(join(dir, 'POSTS.json'), 'utf8');
  } catch {
    die(`POSTS.json not found in ${dir}`);
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    die('POSTS.json is not valid JSON');
  }
  const list = (data as { posts?: unknown } | null)?.posts;
  if (!Array.isArray(list) || list.length < 1 || list.length > 4) {
    die('POSTS.json must hold a "posts" array of 1 to 4 addresses');
  }
  const normalized = list.map(normalizeAddress);
  // The house refuses a post by make.fun's own account, and one post
  // per pool post: catch both here, where the message can say which.
  for (const address of normalized) {
    if (address.startsWith('https://x.com/makefunai/')) {
      die(`post by make.fun's own account cannot be entered: ${address}`);
    }
  }
  const seen = new Set<string>();
  for (const address of normalized) {
    if (seen.has(address)) die(`POSTS.json names the same post twice: ${address}`);
    seen.add(address);
  }
  return normalized;
}

const posts = loadPosts(botDir);
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), JSON.stringify({ posts }) + '\n', 'utf8');
console.log(`boost entry: handed in ${posts.length} post addresses`);
