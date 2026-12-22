// Boost X entry program: validate POSTS.json, then copy it to the output dir.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(postsPath, "utf8");
} catch {
  fail(`cannot read ${postsPath}`);
}

let data: unknown;
try {
  data = JSON.parse(raw!);
} catch {
  fail("POSTS.json is not valid JSON");
}

const posts = (data as { posts?: unknown })?.posts;
if (!Array.isArray(posts) || posts.length === 0) {
  fail("POSTS.json must contain a non-empty posts array");
}

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts as unknown[]) {
  if (typeof post !== "string" || !pattern.test(post)) {
    fail(`invalid post URL: ${String(post)}`);
  }
  if (seen.has(post)) {
    fail(`duplicate post URL: ${post}`);
  }
  seen.add(post);
}

const outDir = resolve(
  process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out"),
);
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "POSTS.json");
writeFileSync(outPath, JSON.stringify({ posts }, null, 2) + "\n");
console.log(`ok: ${posts.length} post(s) written to ${outPath}`);
