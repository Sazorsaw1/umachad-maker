/**
 * One-off race banner build. Not run by CI.
 * English banners: https://gametora.com/images/umamusume/races/banners/en/{bannerId}.png
 * Writes public/img/races/{bannerId}.webp and sets bannerId on data/global/races.json.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const root = resolve(process.cwd());
const ua = "Mozilla/5.0 (compatible; umachad-maker thumbnail build; fan project)";
const manifestUrl = "https://gametora.com/data/manifests/umamusume.json";

const manifest = await fetch(manifestUrl, { headers: { "user-agent": ua } }).then((res) => res.json());
const racesUrl = `https://gametora.com/data/umamusume/races.${manifest.races}.json`;
const sourceRaces = await fetch(racesUrl, { headers: { "user-agent": ua } }).then((res) => res.json());
const bannerByRaceId = new Map(sourceRaces.map((race) => [race.race_id, race.banner_id]));

const file = JSON.parse(await readFile(resolve(root, "data/global/races.json"), "utf8"));
const banners = new Set();
for (const race of file.races) {
  const banner = race.raceId == null ? null : bannerByRaceId.get(race.raceId);
  if (banner) {
    race.bannerId = banner;
    banners.add(banner);
  }
}

await mkdir(resolve(root, "public/img/races"), { recursive: true });
let ok = 0;
const failed = [];
const queue = [...banners];
async function one(id) {
  const url = `https://gametora.com/images/umamusume/races/banners/en/${id}.png`;
  const res = await fetch(url, { headers: { "user-agent": ua } });
  if (!res.ok) {
    failed.push(id);
    return;
  }
  const input = Buffer.from(await res.arrayBuffer());
  const webp = await sharp(input).resize({ width: 160, height: 80, fit: "inside" }).webp({ quality: 72 }).toBuffer();
  await writeFile(resolve(root, "public/img/races", `${id}.webp`), webp);
  ok += 1;
}
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) await one(queue.pop());
}));

const images = JSON.parse(await readFile(resolve(root, "data/global/images.json"), "utf8"));
images.images = images.images.filter((image) => image.kind !== "race");
const saved = new Set();
for (const id of [...banners].sort((a, b) => a - b)) {
  try {
    await readFile(resolve(root, "public/img/races", `${id}.webp`));
  } catch {
    continue;
  }
  saved.add(id);
  images.images.push({
    id: `race-banner-${id}`,
    kind: "race",
    entityId: `banner-${id}`,
    alt: "Race banner",
    icon: `races/${id}.webp`,
    detail: `races/${id}.webp`,
    sourceSite: "https://gametora.com",
    retrieved: "2026-12-09",
    credit: "Cygames, Inc.",
  });
}
if (!String(images.note).includes("Race banners")) {
  images.note += " Race banners are the small English banners from GameTora, saved as WebP. Missing banners use a generated placeholder.";
}
await writeFile(resolve(root, "data/global/races.json"), JSON.stringify(file, null, 2) + "\n");
await writeFile(resolve(root, "data/global/images.json"), JSON.stringify(images, null, 2) + "\n");
const withBanner = file.races.filter((race) => saved.has(race.bannerId)).length;
console.log(JSON.stringify({
  races: file.races.length,
  uniqueBanners: banners.size,
  downloaded: ok,
  failed: failed.length,
  racesWithImage: withBanner,
  racesWithPlaceholder: file.races.length - withBanner,
}));
