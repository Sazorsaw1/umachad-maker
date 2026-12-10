# Sources

Compiled 3 Dec 2026. Outfit variants, initial stats, and scenario banners were checked again on 10 Dec 2026. The app does not call these sites.

## GameTora

Public data files at `https://gametora.com/data/umamusume/`, reached through `https://gametora.com/data/manifests/umamusume.json`.

Used for trainee names, aptitudes, release dates, unique skills, career goals (`ura-objectives`), the turn calendar (`career-calendar`), race dates and distances (`races`, `ura-races`), support-card effects (`support-cards`, `support_effects`), skill names and tags (`skills`), and scenario titles, dates, and linked characters (`scenarios`).

Outfit rows are extra `character-cards` entries that share a trainee's English name and have a Global `release_en`. Japan-only cards are left out. Each outfit keeps that card's aptitudes and epithet. Goals are copied from the one `ura-objectives` list for that character id, because the file is not split by outfit.

Thumbnail files were retrieved from `https://gametora.com/images/umamusume/` and resized locally. Scenario banners were retrieved from `https://media.gametora.com/umamusume/scenarios/hero/` (hero image 1 URA Finale, 2 Unity Cup, 4 Trackblazer, 3 Grand Concert, 5 Grandmasters) on 10 Dec 2026. Race banners were retrieved from `https://media.gametora.com/umamusume/races/banners/{raceId}.png` the same day. Debut races whose banner URL 404'd use a generated grade-and-surface placeholder instead of another source. GameTora does not publish a reuse license for those files. They are stored only as small identification thumbnails, credited to Cygames, Inc., and removed on request. The site does not hotlink GameTora.

Pages used as a spot check:

- https://gametora.com/umamusume/characters/special-week
- https://gametora.com/umamusume/scenarios

## Game8

- Career scenarios and stat caps: https://game8.co/games/Umamusume-Pretty-Derby/archives/536350
- Stat cap guide (6 Jul 2026): https://game8.co/games/Umamusume-Pretty-Derby/archives/607279
- URA Finale (6 Jul 2026): https://game8.co/games/Umamusume-Pretty-Derby/archives/536520
- Grandmasters (1 Dec 2026): https://game8.co/games/Umamusume-Pretty-Derby/archives/638383
- December 2026 schedule: https://game8.co/games/Umamusume-Pretty-Derby/archives/641411

## Other community references

- Uma Reference, Optional Races, Global edition, 26 Aug 2026: https://www.umareference.com/guide/optional-races
- Uma Musume Hub scenario notes: https://mihonostudios.com/scenarios and https://mihonostudios.com/scenarios/unity-cup
- Umamusume Wiki, Unity Cup schedule: https://umamusu.wiki/Game:Unity_Cup
- uma.guide, for the general meaning of the five stats: https://uma.guide/guides/stats

Uma Musume Hub's Grandmasters article still said the scenario was not on Global when this dataset was compiled. Game8 and GameTora both date it to 1 Dec 2026, so the dataset follows those two.

## Not used

Training-event dumps, obfuscated or otherwise, are not decoded and not stored. Japanese-server-only trainees, cards, and scenarios are not in the default data. No Cygames account, cookie, or private API is used.
