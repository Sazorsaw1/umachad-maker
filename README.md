# UmaChad Maker

I got tired of planning Uma Musume careers across a pile of tabs, so I made a small planner for the Global server. You pick a trainee and a scenario. It suggests a support deck, a race schedule, and some stat numbers to aim for. The suggestions come from rules and JSON in this repo. The site does not scrape anything while it runs, and a plan is a starting point, not a promise that the run will go well.

![Career plan, with the support deck in one row](docs/screenshots/plan-desktop.png)

## Disclaimer

UmaChad Maker is an unofficial fan project. It is not affiliated with or endorsed by Cygames, Inc. Umamusume: Pretty Derby and all related characters, names, and artwork are trademarks and copyright of Cygames, Inc.

Images are small thumbnails used only to identify game content, and they will be removed on request. Data is compiled from community sources, which are credited below. Recommendations are heuristics, not a promise that a plan will win.

## What it does

You pick one of the five Global scenarios, then a trainee. You can search the trainees and filter them by distance and running style. The deck is six slots in a row (two rows of three on a phone) and it stays empty until you turn on Deck recommendation or add cards yourself. Turning the recommendation off clears the cards it added and leaves the ones you added. The last slot is always marked Borrow. If you have marked cards you own, Owned cards only limits the first five slots, the card picker, and the recommendation. The borrow slot can still use any card.

The schedule puts required career goals on their dates and then suggests optional G1, G2, and G3 races that fit the trainee's surface and distance. If a goal needs fans or a certain number of races, it tries to add those before the deadline. Three optional races in a row get a warning. You can pin or drop a card, drop an optional race, or switch a goal that has a branch, and the plan updates. Required goals stay put.

Stat targets are guidelines for Speed, Stamina, Power, Guts, and Wit, based on the longest race in the plan.

## How a recommendation is chosen

The deck does not fill itself. Deck recommendation, on the plan page, runs the rules below for the trainee and scenario you already picked.

The trainee's best distance and usual running style decide which stats matter. A long trainee wants more stamina. A front runner wants more speed. A late surger or end closer wants more power. Those weights live in `data/global/rules.json`, not buried in the code.

Each support card is scored from how well its training type matches, plus friendship and training numbers at max level, useful skill hints, a bonus if it links to the scenario, and race bonus. The first five slots stay mixed, so you do not get five speed cards. Ties break by id, which keeps the tests stable. The borrow slot, when you turn it on, is the best card that is not already in those five. If you are filtering to cards you own, that borrow is a card you did not check.

Races work the same way. Goals are locked. Optional races need a decent aptitude (A by default) on the surface and the distance. Stat targets then follow the longest race you actually kept, and they stop at the scenario's cap.

There is more background in [docs/PRD.md](docs/PRD.md) if you want it.

## Running it locally

```bash
npm ci
npm test
npm run dev
```

Open http://localhost:3000. `npm run build && npm start` is the production build.

`npm run validate:data` checks the JSON. `npm run check:images` checks that the thumbnails are WebP and under the size budget. Those thumbnails are already in `public/img`. `npm run images:build` rebuilds them after a data compile. That script needs the network, and CI does not run it.

To add a trainee or card later, edit `scripts/compile_dataset.py`, run it by hand, rebuild thumbnails if you have new art, then validate and test. Note the change in `data/changelog.md`. What is still unverified is written up in [data/README.md](data/README.md).

## Data and credits

Names, aptitudes, goals, the race calendar, support-card effects, skills, and scenario dates come from [GameTora](https://gametora.com/umamusume)'s public data files. The thumbnails were resized from images on that site. Scenario writeups, stat caps, and the Grandmasters race names were checked against [Game8](https://game8.co/games/Umamusume-Pretty-Derby/archives/536350). The optional-race warning odds are the approximate numbers from [Uma Reference](https://www.umareference.com/guide/optional-races) (Global edition, 26 Aug 2026). The longer credit list is [data/sources.md](data/sources.md).

Character, card, and race art is Cygames'. The pictures here are small identification thumbnails. Turn them off with `enabled` in `src/config/images.ts`, or point `publicPath` at a replacement directory, or use the Images checkbox on a plan. If you want one removed, it comes out. Race rows without a banner use a generated grade and surface tile. The retrieval notes are in [data/README.md](data/README.md).

This repo does not include full-resolution art, ripped client files, audio, training-event scripts, or account data. Japanese-server-only content is not in the dataset.

## Tech

Next.js (App Router), TypeScript, Tailwind, Zod, and Vitest. The data is static JSON. There is no backend.

## AI pull request review

Pull requests can get an automated [PR-Agent](https://github.com/the-pr-agent/pr-agent) review from Google Gemini. The workflow uses the free Gemini API tier only: `gemini/gemini-3.8-flash`, with fallback models turned off so it cannot switch to a paid default.

Owner setup:

1. In [Google AI Studio](https://aistudio.google.com/apikey), create an API key in a project that has no billing account.
2. Add that key as the repository Actions secret `GEMINI_API_KEY`. Do not commit the key.
3. Push a pull request, or comment `/review` on one. `/describe`, `/improve`, and `/ask` also work as comment commands. Auto review and auto describe run when a non-draft PR is opened, reopened, or marked ready. Auto improve stays off to save free quota.

If `GEMINI_API_KEY` is missing, the PR-Agent job skips and logs that. The free tier may let Google use submitted code to improve its products. This repository is public.

## License

The code is [MIT](LICENSE). That license does not cover the game's names or artwork, which stay with Cygames, Inc.
