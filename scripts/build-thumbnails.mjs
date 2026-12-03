/**
 * One-off thumbnail build. Not run by CI.
 * Reads data/global/image-sources.json, downloads the public images, and
 * writes small WebP files. Originals stay in a temp directory and are not
 * committed.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import sharp from "sharp";

const root = resolve(process.cwd());
const sources = JSON.parse(await readFile(resolve(root, "data/global/image-sources.json"), "utf8"));
const outRoot = resolve(root, "public/img");
const scratch = resolve("/tmp/umachad-img-src");
const UA = "Mozilla/5.0 (compatible; umachad-maker thumbnail build; fan project)";

async function download(url) {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const type = res.headers.get("content-type") || "";
  if (!type.startsWith("image/")) throw new Error(`not an image ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function webpUnderBudget(input, width) {
  let quality = 72;
  let last = null;
  while (quality >= 36) {
    last = await sharp(input)
      .resize({ width, height: width, fit: "cover", position: "attention" })
      .webp({ quality })
      .toBuffer();
    if (last.length <= 26_000) return last;
    quality -= 8;
  }
  return last;
}

await mkdir(scratch, { recursive: true });
let ok = 0;
for (const item of sources) {
  const iconUrl = item.sourceUrl;
  const detailUrl = item.detailSourceUrl || item.sourceUrl;
  const iconBuf = await download(iconUrl);
  const detailBuf = detailUrl === iconUrl ? iconBuf : await download(detailUrl);
  const icon = await webpUnderBudget(iconBuf, 160);
  const detail = await webpUnderBudget(detailBuf, 256);
  const iconPath = resolve(outRoot, item.icon);
  const detailPath = resolve(outRoot, item.detail);
  await mkdir(dirname(iconPath), { recursive: true });
  await mkdir(dirname(detailPath), { recursive: true });
  await writeFile(iconPath, icon);
  await writeFile(detailPath, detail);
  ok += 1;
  if (ok % 10 === 0) console.log(`wrote ${ok}/${sources.length}`);
}
console.log(`thumbnails ${ok}`);
