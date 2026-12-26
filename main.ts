// Laurel Hobby Coral — entry program for boost-x-daily-20261226-2000.
// The scored artifacts are the four X quote posts named in POSTS.json.
// This program reads that declaration, checks every address is a plain
// X status link, and writes the same list into the output directory.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const parsed: unknown = JSON.parse(
  readFileSync(join(botDir, "POSTS.json"), "utf8"),
);
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must be an object holding a posts array");
}

const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected between 1 and 4 posts, found ${posts.length}`);
}
const statusLink = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== "string" || !statusLink.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  throw new Error("POSTS.json names the same post more than once");
}
// Emit in status-id order (ids grow with time) so both grader runs
// produce byte-identical output however the source list was ordered.
const ordered = [...(posts as string[])].sort((a, b) => {
  const idA = BigInt(a.slice(a.lastIndexOf("/") + 1));
  const idB = BigInt(b.slice(b.lastIndexOf("/") + 1));
  return idA < idB ? -1 : idA > idB ? 1 : 0;
});
mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, "POSTS.json"),
  JSON.stringify({ posts: ordered }) + "\n",
);
console.log(`mirrored ${ordered.length} post addresses in id order`);
