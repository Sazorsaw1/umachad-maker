# UmaChad Maker

UmaChad Maker plans a career in **Umamusume: Pretty Derby (Global)**. Pick a trainee and a scenario. The app returns a six-card support deck, a race schedule, and guideline stat targets. The rules are deterministic and the data is versioned JSON in the repo. Nothing is scraped while the site is running.

![Career plan for Special Week in URA Finale](docs/screenshots/plan-desktop.png)

![Trainee list](docs/screenshots/trainees-desktop.png)

## Disclaimer

UmaChad Maker is an unofficial fan project. It is not affiliated with or endorsed by Cygames, Inc. Umamusume: Pretty Derby and all related characters, names, and artwork are trademarks and copyright of Cygames, Inc.

Images are small thumbnails used only to identify game content, and they will be removed on request. Data is compiled from community sources, which are credited below. Recommendations are heuristics, not a promise that a plan will win.

The [MIT license](LICENSE) covers the code in this repository. It does not cover game data, names, or art.

## Features

- Searchable trainee list with distance and style filters, and a scenario picker for the five Global careers.
- A ranked six-card deck, balanced by training type, with a short reason on each card.
- An owned-card checklist in the browser (`localStorage`). Filter the deck to that box. A borrowed-card slot adds at most one other card, and it is off unless you turn it on.
- A schedule that locks career goals first, then suggests optional G1–G3 races that fit surface and distance. Fan and race-count goals pull in races before the deadline. Back-to-back optional races are flagged.
- Guideline Speed, Stamina, Power, Guts, and Wit for the longest race on the plan.
- Low-resolution WebP thumbnails (about 160px and 256px) with lazy loading and an initials fallback. One config flag turns images off.
- Pin, exclude, drop an optional race, or switch a goal branch, and the plan updates. Required goals stay.

## Demo

Not deployed yet. The app is ready for the default Vercel URL; there is no custom domain. The committed dataset is **0.1.0** (3 Dec 2026).

## Quick start

```bash
npm ci
npm test
npm run validate:data
npm run check:images
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `npm run build && npm start` serves the production build.

Thumbnails are already in `public/img`. Rebuild them, after a dataset compile, with `npm run images:build`. That script needs network access and is not part of CI.

## How recommendations work

`planCareer` in `src/lib/plan.ts` is deterministic for a dataset version, the rule config, and the options you set.

1. The trainee's best distance (the longest one at their top grade) and default style pick stat weights from `data/global/rules.json`. A long race raises stamina. A front runner raises speed. A late surger or end closer raises power.
2. Each support card is scored from training-type match, specialty priority, friendship and training effects at max level, relevant skill hints, a scenario-link bonus, and race bonus. The deck is six cards, at most three of one training type, and at most one friend or group card unless you pin more. Ties break by id.
3. Career goals are placed on their turns and cannot be removed. If a goal is a branch (Daiwa Scarlet's Oaks or Derby, for example), one race is chosen from aptitude and you can switch it. Optional races must meet the aptitude threshold (A by default) on surface and distance. Fan and race-count goals add races before the deadline. A few extra fitting races are added when they do not stack three optional races in a row.
4. Stat targets scale stamina to the longest planned race and take the other stats from the distance and style tables in the rule file, then clamp to the scenario cap. They are guidelines.

The full product notes are in [docs/PRD.md](docs/PRD.md). Weights live in [data/global/rules.json](data/global/rules.json), not in the scoring code.

## Updating data

When Global adds a trainee, card, or scenario:

1. Edit the name list or selection rules in `scripts/compile_dataset.py` if you want them in the subset, then run `python3 scripts/compile_dataset.py --download` and `python3 scripts/compile_dataset.py`. The download is manual. CI does not run it.
2. `npm run images:build` writes WebP thumbnails. Do not commit full-resolution art.
3. Adjust `data/global/rules.json` only if a new mechanic needs a weight or cap.
4. `npm run validate:data`, `npm test`, and `npm run check:images`. CI runs the same checks, plus lint, typecheck, and the production build. A thumbnail over 26KB, or a file that is not WebP, fails the build.
5. Add a line to `data/changelog.md`.

Details, including what is still unverified, are in [data/README.md](data/README.md).

## Images

Icons are about 160px on the long edge. Detail thumbs are about 256px. The size budget is 26KB per file. `src/config/images.ts` is the switch: set `enabled` to `false`, or point `publicPath` at another directory. The plan page also has an Images checkbox stored in the browser. If a rights holder asks, turn the flag off, delete the files, and note it in the changelog.

## Data sources

- [GameTora](https://gametora.com/umamusume) public data files: names, aptitudes, goals, the race calendar, support-card effects, skills, scenario dates, and the images that were resized into thumbnails.
- [Game8](https://game8.co/games/Umamusume-Pretty-Derby/archives/536350) for scenario summaries, stat caps, and Grandmasters race names.
- [Uma Reference](https://www.umareference.com/guide/optional-races) (Global edition, 26 Aug 2026) for optional-race penalty odds. Those odds are approximate and live in the rule config.

The full attribution list is [data/sources.md](data/sources.md).

This repo does not include full-resolution or ripped client assets, audio, training-event scripts, account data, or secrets. Japanese-server-only content is not in the dataset.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, Zod, and Vitest. Static JSON. No backend and no database. Deployable to Vercel as-is.

## Roadmap

Done in this version: Global deck, schedule, and stat targets, thumbnails, the owned-card checklist, and the borrow toggle.

Not in this version: saved plans, shareable URLs, limit-break levels, a Discord bot, Japanese-server data, and a Champions Meeting builder.

## License

Code: [MIT](LICENSE). Game names and artwork: Cygames, Inc.
