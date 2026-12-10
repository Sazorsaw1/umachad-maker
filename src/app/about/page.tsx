import { dataset } from "@/lib/dataset";

export default function AboutPage() {
  return (
    <article className="max-w-reading space-y-4 text-[15px] leading-relaxed">
      <h1 className="font-display text-3xl">About UmaChad Maker</h1>
      <p>
        UmaChad Maker is an unofficial fan project for planning careers in Umamusume: Pretty Derby on the Global (English) server.
        It is not affiliated with or endorsed by Cygames, Inc. Umamusume: Pretty Derby and all related characters, names, and artwork are trademarks and copyright of Cygames, Inc.
      </p>
      <p>
        Images are small WebP thumbnails used only to identify trainees, outfits, support cards, and scenario banners. They will be removed on request.
        To turn them off immediately, set <code className="rounded bg-line px-1">enabled</code> to <code className="rounded bg-line px-1">false</code> in <code className="rounded bg-line px-1">src/config/images.ts</code>, or use the Images switch on a plan.
        You can also point <code className="rounded bg-line px-1">publicPath</code> at a replacement directory. Full-resolution art, audio, and ripped client files are not in this repository.
      </p>
      <p>
        Recommendations are rule-based heuristics from <code className="rounded bg-line px-1">data/global/rules.json</code> (version {dataset.rules.version}, reviewed {dataset.rules.lastReviewed}).
        They are not official, and they are not a promise that a career will win. Stat targets are labeled as guidelines.
      </p>
      <h2 className="pt-2 font-display text-2xl">What this version covers</h2>
      <p>
        Dataset {dataset.version}, updated {dataset.updated}: {dataset.characters.length} trainees, {dataset.supportCards.length} support cards, {dataset.races.length} races, and the five Global scenarios through Grandmasters (1 Dec 2026).
        Anything marked interpreted or unverified in the data files should be checked in game before you treat it as certain. See <code className="rounded bg-line px-1">data/README.md</code>.
      </p>
      <h2 className="pt-2 font-display text-2xl">Sources</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>GameTora public data files, for names, aptitudes, goals, the race calendar, support-card effects, and thumbnail retrieval.</li>
        <li>Game8, for scenario dates, stat caps, and Grandmasters race names.</li>
        <li>Uma Reference (Global edition, 26 Aug 2026), for optional-race penalty odds.</li>
        <li>The product requirements in <code className="rounded bg-line px-1">docs/PRD.md</code>.</li>
      </ul>
      <p>The running site does not scrape. Data is compiled offline and committed as JSON.</p>
    </article>
  );
}
