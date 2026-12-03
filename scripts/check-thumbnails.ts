import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const MAX_BYTES = 26_000;
const root = resolve(process.cwd(), "public/img");
const manifest = JSON.parse(readFileSync(resolve(process.cwd(), "data/global/images.json"), "utf8"));
const problems: string[] = [];

function walk(dir: string) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path);
      continue;
    }
    if (!name.endsWith(".webp")) problems.push(`${path} is not WebP`);
    const size = statSync(path).size;
    if (size > MAX_BYTES) problems.push(`${path} is ${size} bytes, over the ${MAX_BYTES} budget`);
  }
}

walk(root);
for (const image of manifest.images) {
  for (const file of [image.icon, image.detail]) {
    const path = join(root, "..", file.startsWith("characters") || file.startsWith("support-cards") ? join("img", file) : file);
    const full = join(root, file);
    if (!statSync(full, { throwIfNoEntry: false })) problems.push(`missing ${file}`);
    else if (statSync(full).size > MAX_BYTES) problems.push(`${file} over budget`);
  }
}

if (problems.length) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
console.log(`thumbnails ok (${manifest.images.length} records, budget ${MAX_BYTES} bytes)`);
