# UmaChad Maker — Product Requirements Document

**Status:** Draft  
**Date:** 3 Dec 2026 (Asia/Jakarta); updated later the same day with the product name and image decisions  
**Product:** UmaChad Maker  
**Repo:** `umachad-maker`  
**Audience:** Ustad Vergil (Jakarta), for a public GitHub portfolio repo  
**Scope:** Umamusume: Pretty Derby, Global / English version only  

This is a working PRD to iterate on, not a locked spec. The product name UmaChad Maker and the choice to include low-resolution optimized thumbnails in the MVP were recorded on 3 Dec 2026 (Asia/Jakarta). Figures below are grounded in public sources checked this day. Anything still uncertain is marked **to-verify** and will be confirmed when the dataset is collected.

A Library Page copy of this document lives at: https://cursor.com/canvas/store-08774946-9e69-42c0-b583-0c747319d796/a9080a1f-6518-47e9-82c9-a7799c49e851

---

## 1. Overview and goals

UmaChad Maker is a web app for Umamusume: Pretty Derby (Global). You pick a trainee and a career scenario. The app then returns three things:

1. A recommended six-card support deck, ranked for the stats that trainee needs given their distance and running style.
2. A race schedule that locks required career goals first, then adds optional races that fit their aptitudes and the scenario.
3. Guideline targets for Speed, Stamina, Power, Guts, and Wit for the races on that schedule.

Recommendations are rule-based. They run on curated, versioned JSON stored in the repo, compiled offline from public sources and attributed there. The running app does not scrape the web. That keeps Cursor cloud agents unblocked, and it avoids the live-wiki problem that hit Skybound Codex.

The project is a public GitHub portfolio piece, in the repository `umachad-maker`. A fan-project disclaimer, no full-resolution or ripped client assets, and clear source attribution are part of the product, not afterthoughts. Character and support card images are in the MVP as low-resolution optimized thumbnails only.

### Goals

- Help a Global player plan a career run in a few minutes: deck, schedule, and stat targets on one page.
- Keep every recommendation explainable: each card and optional race has a short reason.
- Show character and support card art as small, fast-loading thumbnails so a plan is easy to recognize without a heavy first load.
- Ship a public repo a recruiter can understand from the README, run locally, and see tested, documented data.
- Update data when a new Global banner or scenario lands, without rewriting the planner unless the rules change.
- Stay a clearly unofficial fan project: no full-resolution or ripped assets, no account login, no decoded private data.

### Non-goals

- Live scraping of wikis, guide sites, or the game client, in the app or in CI.
- Japanese-server-only trainees, cards, scenarios, or skills. JP data is a later phase, clearly marked.
- A race simulator, damage calculator, or a promise that a plan will win.
- Logging into a Cygames account, or reading a player's in-game box automatically.
- Training-event story scripts. Some bulk sources for those are obfuscated; this project will not decode or redistribute them.
- Committing full-resolution official art, audio, or ripped client files. The repo may hold only optimized thumbnails, under the image policy in this PRD.
- A Champions Meeting or Team Trials builder in the first versions.
- Monetization, accounts, or analytics that identify a user.

---

## 2. Global context, December 2026

Global launched on 26 Jun 2025. As of this writing, public guides list five permanent career scenarios on Global. UmamusumeDB's scenario table, last dated 30 Nov 2026, had not yet marked Grandmasters as live; Game8 (updated 1 Dec 2026) and Uma Musume Hub report it arrived on 1 Dec 2026. Confirm the exact in-game English title and live status when collecting data.

| Scenario | Global since | Notes |
| --- | --- | --- |
| The Beginning: URA Finale | 26 Jun 2025 | Launch scenario. Ends in the URA Finale qualifier, semifinal, and final. Updated 1 Jul 2026. |
| Unity Cup: Shine On, Team Spirit! | 6 Nov 2025 | Team races and Spirit Burst training. Also called Aoharu Hai in Japan. Updated 1 Jul 2026. |
| Trackblazer: Start of the Climax | 12 Mar 2026 | Race-heavy; shop items from placing. Ends in Twinkle Star Climax instead of URA Finale. |
| Brighter Together: Our Grand Concert | 22 Jul 2026 | Called Grand Live in Japan. Concert bonuses from songs and performances. |
| Grandmasters: Legacies Immortal | 1 Dec 2026 | Reported live by Game8 and Uma Musume Hub. **To-verify** against the in-game title. Insight Fragments and Divine Wisdom. |

UmamusumeDB, updated 30 Nov 2026, counted **116 trainees** and **267 support cards** on Global. Game8's December schedule and Uma Musume Hub report that Mr. C.B. and Twin Turbo, plus new cards including Mejiro Ramonu and Progenitors and Guides, arrived on 1 Dec 2026 with Grandmasters. The live roster is therefore slightly larger. Exact totals are **to-verify** at collection time and should be written into the dataset changelog, not hard-coded in the UI.

Later Japanese scenarios such as Project L'Arc are not on Global yet and stay out of the MVP dataset.

---

## 3. Target users and user stories

The primary user is a Global player planning the next career run, including Vergil himself. A secondary reader is a recruiter or fellow developer opening the public repo `umachad-maker`.

- As a Global player, I choose a trainee and a scenario and get a six-card deck, a turn-by-turn race schedule, and stat targets on one page.
- As a player, I can recognize trainees and support cards from small thumbnails, and the pages still load quickly on a phone connection.
- As a player with a limited card box, I can optionally restrict the deck to cards I own, and optionally mark one slot as a borrowed card.
- As a player with fan-count or race-count goals, the schedule adds enough suitable optional races to meet those goals before the deadline.
- As a player, I see a warning when the plan stacks too many optional races in a row, or when an optional race is flagged as a zero-energy risk, and I can drop or move a race.
- As a player, I can read why each recommended card and optional race was chosen, and I can pin, exclude, or swap items and regenerate the plan.
- As a developer, I add a new Global trainee or card as JSON, generate its thumbnails, run data validation, and the planner picks it up without a logic rewrite.
- As a recruiter, I can clone the repo, run the tests, start the app, and understand the data sources and legal limits from the README.

---

## 4. Features and acceptance criteria

Unless noted, these are MVP requirements. The standard career deck is six support cards; confirm if any live Global scenario uses a different count before locking the UI.

| Feature | Acceptance criteria |
| --- | --- |
| Trainee picker | Every Global trainee in the dataset is searchable by name. The list can be filtered by distance aptitude and running style. Selecting one shows a thumbnail (or an initials fallback), surface, distance, and style grades, plus that trainee's career goals for the chosen scenario. |
| Scenario picker | Only scenarios present in the Global dataset are offered. Changing scenario refreshes goals, bonuses, caps, the ending races, and the plan. |
| Deck recommendation | The app returns an ordered six-card deck. Cards are scored for the trainee's needed stats, distance, running style, relevant skill hints, and scenario link. The set is type-balanced (not six of one training type). Each card shows a thumbnail (or initials fallback), a short reason, and its score. |
| Owned-card filter | If the user has recorded owned cards, the deck is chosen only from that set, plus at most one borrowed card if that option is on. If the box is too small to fill six cards, the app says so and fills what it can. Unowned cards never appear unless marked borrowed. |
| Race schedule | Required career goals are placed first and cannot be removed. Optional races are then suggested only when surface and distance aptitudes are acceptable (default: A or better, user-adjustable). Fan-count or race-count goals get enough optional races before the deadline. Training and rest turns remain on the calendar. |
| Fatigue and streak warnings | Community guides (Uma Reference, Global edition, updated 26 Aug 2026) describe penalties for consecutive optional races and for optional races at zero energy; mandatory goal races do not trigger those penalties. The planner warns at three consecutive optional races, and more strongly at four or more. It does not treat a goal race as part of that optional streak. Warnings are advisory; exact in-game odds are **to-verify** and stored in rule config, not hard-coded copy. |
| Stat targets | The plan shows guideline targets for Speed, Stamina, Power, Guts, and Wit. Stamina scales with the longest and most demanding races on the schedule. Other stats follow the trainee's style and distance plus the scenario's known caps. Targets are labelled as guidelines, not guarantees, and cite the rule-config version used. |
| Character and card images | Trainee and support card rows show low-resolution WebP thumbnails: about 128 to 160px for list and deck icons, and at most about 256px on the long edge for a detail view, targeting 15 to 25KB per file. Images lazy-load, use a responsive srcset, and fall back to a blur placeholder or initials when a file is missing. A single config flag can turn images off or swap the source. See [Images, performance, and attribution](#10-images-performance-and-attribution). |
| Performance | These are launch targets, to be measured on a Vercel preview, not claims about a build that does not exist yet. Offscreen thumbnails are not in the initial request. Above-the-fold thumbnail bytes on the trainee list stay under about 150KB (roughly the first row of icons). First-visit transfer for that page (HTML, CSS, JS, and above-the-fold images) stays under about 400KB compressed. Lab Lighthouse Performance is at least 90 on desktop and 80 on mobile for the trainee list and the plan view. Lab LCP on a mobile 4G profile is at most 2.5 seconds for the trainee list. With images disabled, the same pages still work on initials alone. |
| Explainability and adjustment | The user can pin or exclude cards, turn optional races off, and regenerate. The new plan keeps pins and still satisfies required goals. |
| Dataset version | The UI shows the dataset version and its date. A mismatch between app code and data schema fails validation in CI rather than silently launching. |
| Disclaimer | Every plan screen states that this is an unofficial fan project, not affiliated with Cygames, that recommendations are heuristics, and that character and card art is the property of Cygames, Inc. |

---

## 5. MVP and later phases

| Phase | Scope |
| --- | --- |
| MVP | Global dataset for the live scenarios, trainees, cards, and race calendar. Rule-based deck, schedule, and stat targets. Warnings, short reasons, pin/exclude, optimized character and card thumbnails, image config flag, dataset version, tests, Vercel deploy, portfolio README. Owned cards can be a simple local checklist if it fits the first build; otherwise it is the first item in phase 2. |
| Phase 2 | Owned-card inventory in the browser (localStorage), optional one-card borrow slot, saved plans, shareable plan URLs, and richer filters (rarity, uncap/limit break). |
| Phase 3 | A Discord bot with slash commands such as `/plan` and `/card`, still backed by the same JSON and rules. No live scraping. |
| Later | JP-tagged data behind an explicit server toggle, and a Champions Meeting helper. Not in the first public launch. |

---

## 6. Data model

All game content lives in versioned JSON under `data/global/`, validated against schemas in `data/schema/`. IDs are stable strings. Each record stores its source list and the Global date it became available, so JP-only rows cannot appear in the default app.

| Entity | Key fields |
| --- | --- |
| Character (trainee) | `id`, names (EN, JP), rarity, Global release date, surface aptitudes (turf, dirt), distance aptitudes (sprint, mile, medium, long), running-style aptitudes (front, pace, late, end), default style, unique skill id, career goal ids by scenario, image ids or thumbnail paths, sources. |
| Aptitudes | Letter grades S through G on surfaces, distances, and styles. The scheduler and scorer read these grades; they do not invent missing ones. |
| Career goal | `id`, trainee id, scenario id, deadline turn (year, month, early/late), type (named race, place/finish, fan count, race count), race id if any, requirement text, failure condition. |
| Race | `id`, official name, grade (G1, G2, G3, OP, Pre-OP, maiden, scenario-special), surface, distance meters, distance class, typical month and early/late timing, course if known, fan rewards if known, sources. |
| Support card | `id`, names, character id, rarity (SSR, SR, R), type (Speed, Stamina, Power, Guts, Wit, Friend, Group), Global release date, uncap-level effects (friendship bonus, specialty priority, training effectiveness, race bonus, mood, stat bonuses), hint skill ids, unique effect notes, scenario-link flags, image ids or thumbnail paths, sources. |
| Scenario | `id`, official English name, Global start date, mechanic summary, stat caps if known, ending race set (for example URA Finale vs Twinkle Star Climax), scenario-link card ids, schedule modifiers (extra team-race turns, shop, concerts), sources. |
| Skill | `id`, name, rarity/color, conditions (distance, style, surface) when known, hint availability. Enough to score relevance; not a full simulator. |
| Image manifest | `id`, kind (character or support card), linked entity id, icon and detail filenames under `public/img`, alt text, source site, retrieval date, credit (Cygames). Missing files are allowed; the UI then uses the initials fallback. |
| Rule config | `id`, version, aptitude thresholds, deck-size and type-balance rules, card-scoring weights, optional-race scoring weights, consecutive-optional-race warning thresholds, stamina and other target tables or formulas, borrow-slot rule, last-reviewed date, source notes. |

Rule config is data, not code, so weights can change without a logic rewrite. Initial weights are starting points, to be tuned against community references and playtesting. They are not claimed as official or as unique meta truth. Exact stamina tables stay **to-verify** and should be cited (for example community-measured guides such as Uma Reference and uma.guide) when they are filled in.

---

## 7. Recommendation logic

The engine is deterministic for a given dataset, rule-config version, and user input. Below is readable pseudocode for the MVP, not production code. Weights and thresholds come from rule config.

```
function planCareer(trainee, scenario, ownedCards, options):
  needs = deriveStatNeeds(trainee, scenario)
    // Distance class and default running style decide
    // which stats matter most (e.g. long races raise
    // stamina priority; front runners raise early speed/power).
  pool = cardsAvailableOnGlobal(scenario)
  if options.useOwnedOnly:
    pool = intersect(pool, ownedCards)
    if options.allowBorrow:
      pool = pool + topBorrowCandidates(needs, scenario, exclude=ownedCards)

  deck = pickDeck(pool, needs, scenario, size=6)
    // Score each card; pick a type-balanced set;
    // prefer a scenario-link card when it is competitive.

  required = goalsFor(trainee, scenario)  // locked on the calendar
  optional = rankOptionalRaces(trainee, scenario, required)
    // Prefer races whose surface and distance aptitudes
    // meet the threshold; add scenario-bonus races;
    // fill fan-count or race-count goals before deadlines.

  schedule = fillCalendar(scenario, required, optional)
    // Leave training and rest turns. Do not remove required races.
  warnings = fatigueWarnings(schedule)
    // Warn at 3 consecutive optional races, stronger at 4+.
    // Goal races do not count toward the optional streak.
    // Flag optional races that imply a zero-energy risk.

  targets = statTargets(schedule, trainee, scenario, needs)
    // Stamina from the hardest planned races.
    // Other stats from style, distance, and scenario caps.
    // Label as guidelines.

  return { deck, schedule, warnings, targets, reasons, ruleVersion }

function scoreCard(card, needs, scenario):
  return
    weight.type       * trainingTypeMatch(card, needs) +
    weight.specialty  * specialtyPriority(card) +
    weight.effects    * usefulEffects(card, needs) +
    weight.hints      * relevantSkillHints(card, needs) +
    weight.link       * scenarioLinkBonus(card, scenario) +
    weight.raceBonus  * raceBonus(card)
    // Limit-break / uncap applied when the user provides it.

function scoreOptionalRace(race, trainee, scenario, remainingGoals):
  return
    weight.aptitude * aptitudeFit(race, trainee) +
    weight.goalHelp * helpsFanOrCountGoal(race, remainingGoals) +
    weight.bonus    * scenarioRaceBonus(race, scenario) +
    weight.grade    * gradeValue(race) -
    weight.conflict * conflictsWithTrainingPriority(race)
```

Required races always appear. If owned cards cannot fill a sensible deck, the app explains the gap instead of inventing cards. If two cards or races tie, the sort is stable by id so snapshots stay testable.

---

## 8. UX flow and key screens

```
Pick a trainee
      ↓
Pick a scenario
      ↓
Optional: cards you own
      ↓  Generate
See the plan (deck, schedule, targets)
      ↓  Edit / regenerate
Pin, drop, or swap  →  (back to plan)
      ↓
Run it in game
```

### Key screens

1. **Home / trainee list.** Search and filters. Each row shows a lazy-loaded icon thumbnail (or initials), the name, default style, and best distance grades.
2. **Scenario step.** The live Global scenarios, each with a one-line mechanic summary and its Global start date.
3. **Optional inventory.** A checklist of support cards the user owns, each with a small icon, stored locally in the browser. Skippable: the default is the full Global pool.
4. **Plan view (the main screen).** Three stacked blocks: recommended deck with thumbnails and reasons, the calendar of required and optional races with warning flags, and the five stat targets. A detail view, if opened, may use the larger 256px thumbnail. A short disclaimer, art credit, and the dataset version sit at the bottom of this screen.
5. **Adjust.** Pin or exclude cards, toggle optional races, change the aptitude threshold, then regenerate. Required goals stay locked.

The layout is a single column on a phone and a tighter reading width on desktop. English first. The UI should look like a clean planning tool, not like the official game client.

---

## 9. Tech stack

| Choice | Why |
| --- | --- |
| Next.js + TypeScript | Familiar portfolio stack, typed end to end, App Router and static generation fit a data-driven site with no backend in the MVP. |
| Static JSON in `data/` | Cloud agents and local dev can work from files in the repo. No live network calls, and no wiki-block risk. |
| Zod schemas | Every JSON file is validated in CI. Bad or JP-only rows fail the build instead of the UI. |
| Vitest | Unit and golden tests for scoring, scheduling, warnings, and the owned-card filter. Fast enough to run on every pull request. |
| sharp + a build script | Generates WebP thumbnails at the agreed sizes into `public/img`. Raw or full-resolution sources stay out of git. |
| next/image or prebuilt static thumbs | Lazy loading, responsive srcset, and optional blur placeholders. Prebuilt files keep CI and Vercel from depending on a live image CDN. |
| Image config flag | One setting turns images off or swaps the source directory if a takedown is requested, without a redesign. |
| Vercel | Deploy from GitHub with a preview URL per PR. The CDN cache headers cover `/public/img`. |
| localStorage (phase 2 or late MVP) | Owned cards and saved plans stay on the user's device. No login in the first versions. |
| Playwright (later) | A few smoke tests for the picker-to-plan path, after the UI exists. Not a gate for the engine work. |

CI should run typecheck, unit tests, and `pnpm validate:data` (or npm) on every pull request, and fail if a committed thumbnail is over the size budget or is not WebP. Preview deploys give a link to review the plan UI. There is no production scraper, no secret game API key, and no server-side user database in the MVP.

---

## 10. Images, performance, and attribution

Character and support card images are in the MVP. They exist to identify game content quickly. They must stay small enough that the site remains easy to load on a phone, and they must be simple to disable if a source or rights holder asks.

### Technical policy

- Format is WebP. List and deck icons are about 128 to 160px on the long edge. A detail view may use a file of at most about 256px on the long edge. Target 15 to 25KB per file.
- A build script (for example sharp) writes those files into `public/img/characters/` and `public/img/support-cards/`. Any full-resolution or working originals live only in a local scratch folder that is gitignored and never committed.
- The UI uses `next/image` or the prebuilt static thumbnails with lazy loading and a responsive srcset. Offscreen icons in long lists are not requested until they approach the viewport.
- If a thumbnail is missing or fails to load, show a blur placeholder or initials from the name. The page stays usable with images turned off.
- Vercel CDN cache headers are set for `/public/img` so repeat visits do not re-download the roster.
- A single config flag (for example in `src/config/images.ts`) can disable all images or point at a different source directory. That is the first response to a takedown request, ahead of a redesign.

### Sourcing and attribution

- All character and support card art is the property of Cygames, Inc. UmaChad Maker claims no ownership. The art is used only to identify game content on this unofficial fan project.
- The README, the app footer, and the image manifest credit Cygames and list the sites the thumbnails were collected from.
- Do not commit full-resolution official art, ripped client files, or audio. Store only the optimized thumbnails that the build script emits.
- Check and respect the terms of any source site (for example GameTora) before collecting even a thumbnail. Do not hotlink a third-party image CDN in production unless those terms clearly allow it.
- If a rights holder or source site asks for removal, turn the image flag off or swap the source, delete the affected files, and record the change in the changelog. Removal on request is a commitment, not a best-effort note.

---

## 11. Data sourcing, updates, and legal

Compilation happens offline, by a person or a one-off local script, and the result is committed as JSON (and, separately, as optimized thumbnails). The website and CI never scrape. This is a hard rule, including for Cursor cloud agents.

### Sources to compile from

- **GameTora** (https://gametora.com/umamusume) is the most cited English-language database. UmamusumeDB documents that it imports characters, cards, skills, scenarios, and release dates from GameTora's public data files. Before any import script is used, check GameTora's current terms and credit the source. Do not assume those files or images are free to republish in full without review.
- **Game8** is useful for Global patch notes and scenario guides, but community threads often call some of its build advice outdated. Use it for dates and high-level mechanics, and cross-check numbers.
- **GameWith** is primarily Japanese. Use it only as a secondary check, and only for content that is already on Global.
- **Uma Reference** (https://www.umareference.com/guide/optional-races) and similar community guides are the right place for optional-race and fatigue rules, and for cited target tables once those are verified.
- Fan wikis (for example https://umamusu.wiki) may help for names and race lists. Some wikis block datacenter IPs, as the Granblue Fantasy wiki did for Skybound Codex. If a site blocks automated access, collect the page manually or through a local browser and record the source. **To-verify** which Umamusume sites block bots.
- Official Global notices (for example https://umamusume.gg) are the preferred source for scenario launch dates and official English names.

### Update process

1. **Watch Global banners and scenario launches.** When a new trainee, card, or scenario is live on Global, add or unlock the rows in the JSON dataset.
2. **Enter the data and cite sources.** Each row lists where the facts came from and the Global date. Cross-check at least two sources when a number disagrees.
3. **Generate thumbnails.** Run the image script so new characters and cards get WebP icons within the size budget, and record the source in the image manifest.
4. **Validate and changelog.** Run schema validation, the thumbnail size check, and unit tests. Add a short entry to `data/changelog.md` with the version bump.
5. **Review rule config if needed.** New mechanics (for example a new scenario link) may need a weight or cap change. Keep that in rule config, with a note.
6. **Deploy.** A normal GitHub pull request and Vercel preview is enough. The UI reads the new dataset version automatically.

### Legal notes

- The README and the app footer must say this is an unofficial fan project, not affiliated with Cygames, Inc. or Umamusume: Pretty Derby. All trademarks and game IP belong to their owners.
- Character and card art is the property of Cygames, Inc. The repo stores only low-resolution optimized thumbnails, used to identify content. Full-resolution art, audio, and ripped client files are not committed. See the image policy above, including the config flag and the takedown path.
- Do not decode or redistribute obfuscated training-event dumps. UmamusumeDB also excludes that class of data for compliance reasons.
- Attribute every compiled dataset: GameTora, Game8, Uma Reference, official notices, and any other source actually used. Community-measured formulas (stamina targets, training math) must be cited as unofficial.
- Keep the repo free of API keys, cookies, and account dumps. A public portfolio is the point; secrets would undermine it.

---

## 12. Success metrics, risks, and open questions

### Success metrics

- A first-time user can produce a complete plan for one trainee and scenario in under three minutes.
- For fixture trainees, required goals are always present, and the owned-card filter never leaks an unowned card (except the optional borrow slot).
- Fatigue warnings fire on the golden-test schedules that are supposed to trigger them, and do not fire on goal-race streaks that should be exempt.
- The launch performance targets in the features section are met on a Vercel preview, or a short note explains any miss and the fix.
- CI is green on the main branch: types, unit tests, data validation, and the thumbnail size budget.
- The README states the disclaimer, the image credit and takedown path, how to run the app, how to update data, and where figures came from.
- After launch, informal use by Vergil on real Global runs is the practical quality bar: plans should be useful enough to follow or to argue with, not obviously wrong.

### Risks

| Risk | Mitigation |
| --- | --- |
| Global data goes stale after a banner | Versioned JSON, a changelog, and a documented update path. The UI shows the dataset date. |
| Rule weights are wrong or argued over | Keep weights in config, show reasons, label targets as guidelines, and cite community sources. |
| A source site blocks bots or changes terms | No live scraping. Collect offline. Review terms before any import script, including for thumbnails. |
| Copyright or takedown request for character or card art | Store only optimized thumbnails, credit Cygames, and keep a single config flag to disable images or swap the source. Delete affected files on request and record it in the changelog. |
| A large roster of thumbnails slows the first load | WebP size budget, lazy loading, srcset, CDN caching, and a cap on above-the-fold image bytes. Measure against the performance targets before launch. |
| Scope creep (simulator, JP, Discord, PvP) | MVP is deck, schedule, and targets for Global only, plus the agreed thumbnails. Later phases stay optional. |
| Scenario mechanics differ more than expected | Each scenario record can carry schedule modifiers. Trackblazer in particular is race-heavy and needs its own calendar rules; **to-verify** during data work. |

### Open questions

The product name and the image decision were recorded on 3 Dec 2026 (Asia/Jakarta). The remaining items are still proposed defaults, awaiting confirmation before or during the first build.

| Question | Status |
| --- | --- |
| What is the project and GitHub repo name? | **Resolved**, 3 Dec 2026 (Asia/Jakarta): UmaChad Maker, repo `umachad-maker`. |
| Should the UI show character or card images? | **Resolved**, 3 Dec 2026 (Asia/Jakarta): yes, as low-resolution optimized thumbnails, per the image policy in this PRD. |
| Is the owned-card inventory in the MVP or phase 2? | Proposed, awaiting confirmation: include a simple local checklist in MVP if it stays small; otherwise ship the full-pool planner first. |
| Include a one-card borrow slot in the first deck logic? | Proposed, awaiting confirmation: yes as a toggle, default off, because Global careers commonly allow one borrowed card. **To-verify** current rules. |
| Public repo from day one? | Proposed, awaiting confirmation: yes, after a secrets check and the fan-project README, so the commit history is portfolio-ready. |
| Which scenario should the first tuning pass focus on? | Proposed, awaiting confirmation: URA Finale for the teaching case, plus Grandmasters if it is confirmed live, because that is the newest Global scenario. |
| Custom domain, or just the Vercel URL? | Proposed, awaiting confirmation: Vercel URL is enough for the portfolio launch. |
| Discord bot in the first public version? | Proposed, awaiting confirmation: no. Keep it for phase 3, on the same data and rules. |

---

## 13. Milestone plan

Status as of 3 Dec 2026 (Asia/Jakarta). Dates after the PRD are sequencing, not a hard calendar, and can move once the repo exists.

| Milestone | Status | Scope |
| --- | --- | --- |
| M0. Product requirements | Done | This document (`docs/PRD.md`) and the Library Page, updated with the UmaChad Maker name and image policy. |
| M1. Repo bootstrap | Not started | GitHub repo `umachad-maker`, license, README stub, TypeScript app shell, Zod schemas, image config flag, CI validation. |
| M2. Global dataset v0.1 | Not started | Five live scenarios, race calendar, trainees and cards with sources, image manifest, and a changelog. |
| M3. Recommendation engine | Not started | Deck, schedule, targets, warnings, golden tests. No UI required to start this. |
| M4. MVP web app | Not started | Picker, plan view, thumbnails, adjust and regenerate, disclaimer, dataset version, performance check, Vercel preview. |
| M5. Portfolio launch | Not started | README polish, screenshots of the UmaChad Maker UI, public repo ready to share. |
| M6. Phase 2 and later | Not started | Inventory, saved and shareable plans, then Discord or JP data only if still wanted. |

---

## 14. Repo structure and README

Layout for the public repository `umachad-maker`.

```
umachad-maker/
  README.md
  LICENSE
  docs/
    PRD.md
  data/
    schema/          # Zod or JSON Schema
    global/
      characters.json
      support-cards.json
      races.json
      goals.json
      scenarios.json
      skills.json
      rules.json
      images.json    # thumbnail manifest and credits
    sources.md       # attribution
    changelog.md
  public/
    img/
      characters/    # WebP icon and detail thumbs only
      support-cards/
  src/
    app/             # Next.js routes and plan UI
    components/
    config/
      images.ts      # enable/disable or swap the image source
    lib/
      recommend/     # deck scoring
      schedule/      # calendar and warnings
      targets/       # stat guidelines
    types/
  scripts/
    validate-data.ts
    optimize-images.ts  # sharp: write WebP thumbs, reject oversize files
  tests/
    recommend.test.ts
    schedule.test.ts
    fixtures/
  package.json
```

### README outline

1. Name (UmaChad Maker), one-paragraph pitch, and a screenshot of the planner UI (your own interface, not official key art).
2. Fan-project disclaimer: not affiliated with Cygames; trademarks and game IP belong to their owners. Character and card art is © Cygames, Inc., used only as low-resolution thumbnails to identify content.
3. Features in one short list: deck, schedule, stat targets, thumbnails, optional owned-card filter.
4. Live demo link (Vercel) and which Global dataset version it is running.
5. Quick start: clone, install, run tests, generate or verify thumbnails, run the dev server.
6. How recommendations work, in a few sentences, with a pointer to `docs/PRD.md` and `data/global/rules.json`.
7. How to update data and thumbnails when Global gets a new banner, and how validation runs in CI.
8. Image policy: size budget, the config flag to disable or swap the source, and the takedown path.
9. Data sources and attribution, plus what the repo will not include (full-resolution or ripped assets, event dumps, secrets).
10. Roadmap: MVP done vs inventory, sharing, Discord, JP toggle.
11. License for the code, with a note that game data, names, and art remain the owners' property.

This PRD lives at `docs/PRD.md` in the `umachad-maker` repo so cloud agents can work from the same document as the Library Page. A new Library is not required; the Page in the existing Library is the working copy, and this markdown file is what goes in Git.

---

## 15. Sources

Checked on 3 Dec 2026 (Asia/Jakarta). Use these links when collecting or updating data, and re-verify anything marked to-verify.

- Game8, [Career Scenario Mode Guide](https://game8.co/games/Umamusume-Pretty-Derby/archives/536350) (20 Nov 2026)
- Game8, [Grandmasters Scenario Guide](https://game8.co/games/Umamusume-Pretty-Derby/archives/638383) (1 Dec 2026)
- Game8, [December 2026 Release Schedule](https://game8.co/games/Umamusume-Pretty-Derby/archives/641411) (30 Nov 2026)
- Uma Musume Hub, [Scenario guides](https://mihonostudios.com/scenarios)
- UmamusumeDB, [Updates and release timeline](https://umamusumedb.com/updates/) (30 Nov 2026)
- UmamusumeDB, [Global release schedule and roster counts](https://umamusumedb.com/global-release-schedule/)
- UmamusumeDB, [Data sources and licensing](https://umamusumedb.com/data-sources/)
- GameTora, [Uma Musume database and scenario tools](https://gametora.com/umamusume)
- Uma Reference, [Optional Races Guide, Global edition](https://www.umareference.com/guide/optional-races) (26 Aug 2026)
- umamusume.gg, [Trackblazer: Start of the Climax launch notice](https://umamusume.gg/the-new-career-scenario-trackblazer-start-of-the-climax-is-here/) (12 Mar 2026)
