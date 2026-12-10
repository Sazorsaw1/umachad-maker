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

async function webpUnderBudget(input, width, height = width, fit = "cover") {
  let w = width;
  let h = height;
  let last = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    let quality = 72;
    while (quality >= 24) {
      last = await sharp(input)
        .resize({
          width: Math.max(1, w),
          height: Math.max(1, h),
          fit,
          position: "attention",
          background: { r: 28, g: 23, b: 20, alpha: 1 },
        })
        .webp({ quality })
        .toBuffer();
      if (last.length <= 26_000) return last;
      quality -= 8;
    }
    w = Math.round(w * 0.85);
    h = Math.round(h * 0.85);
  }
  return last;
}

const only = new Set((process.env.ONLY_IDS || "").split(",").map((id) => id.trim()).filter(Boolean));
const selected = only.size ? sources.filter((item) => only.has(item.id)) : sources;

await mkdir(scratch, { recursive: true });
let ok = 0;
for (const item of selected) {
  const iconUrl = item.sourceUrl;
  const detailUrl = item.detailSourceUrl || item.sourceUrl;
  const iconBuf = await download(iconUrl);
  const detailBuf = detailUrl === iconUrl ? iconBuf : await download(detailUrl);
  const wide = item.kind === "scenario";
  // Scenario heroes are square illustrations. Fit the whole picture into a wide frame.
  const icon = await webpUnderBudget(iconBuf, wide ? 320 : 160, wide ? 180 : 160, wide ? "contain" : "cover");
  const detail = await webpUnderBudget(detailBuf, wide ? 520 : 256, wide ? 292 : 256, wide ? "contain" : "cover");
  const iconPath = resolve(outRoot, item.icon);
  const detailPath = resolve(outRoot, item.detail);
  await mkdir(dirname(iconPath), { recursive: true });
  await mkdir(dirname(detailPath), { recursive: true });
  await writeFile(iconPath, icon);
  await writeFile(detailPath, detail);
  ok += 1;
  if (ok % 10 === 0) console.log(`wrote ${ok}/${selected.length}`);
}
console.log(`thumbnails ${ok}`);
