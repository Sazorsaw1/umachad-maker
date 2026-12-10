# Global dataset

UmaChad Maker plans careers from JSON in this folder. The site and CI never download game data. Update the files offline, then run `npm run validate:data` and `npm test`.

## Version

`0.1.1`, compiled 10 Dec 2026. Global server only. Counts are in `global/meta.json`.

This is a starter subset, not the full roster. UmamusumeDB counted about 116 trainees and 267 support cards on Global as of 30 Nov 2026, and Mr. C.B. plus Twin Turbo arrived with Grandmasters on 1 Dec 2026. v0.1 keeps 25 base trainees and 48 support cards chosen for spread (distance, style, dirt, and the December banner) and for effect strength at max level. v0.1.1 adds each of those trainees' other Global-released outfits as its own row. Missing rows are omitted. They are not filled with guesses.

## What is verified

Checked against the GameTora public data files on 3 Dec 2026, and again for outfits, initial stats, and scenario banners on 10 Dec 2026, with these spot checks:

- Special Week's URA goals match the GameTora objectives page: participate in the debut, 5th in Kisaragi Sho, 5th in the Japanese Derby, 3rd in Kikuka Sho, 3rd in Tenno Sho (Spring), 2nd in the Japan Cup, win Arima Kinen. Dates match the turn calendar (debut is Junior Late June, the Derby is Classic Late May, Tenno Sho Spring is Senior Late April).
- Placement codes: 0 participate, 1 win, 2 second or better, 3 third or better, 5 fifth or better.
- Scenario names, Global start dates, linked characters, and base stat caps for all five live scenarios. Grandmasters' Global date is 1 Dec 2026 in both GameTora and Game8. Uma Musume Hub's Grandmasters page still said "not available" when checked the same day; that page is stale. Game8's guide of 1 Dec 2026 and GameTora's `start_en` are the sources used here.
- Racetrack names were checked by matching famous races to their venues (February Stakes at Tokyo, Arima Kinen at Nakayama, Kikuka Sho at Kyoto, Sapporo Kinen at Sapporo, and the same for the other JRA and NAR courses in `scripts/compile_dataset.py`).
- Support-card numbers are the max-level effects from GameTora's public card file, using GameTora's own level interpolation. They are not retyped by hand. The stored keys include friendship bonus, mood effect, stat bonuses, training effectiveness, race bonus, fan bonus, initial stats, initial bond, hint levels, hint frequency, specialty priority, and failure protection, plus a few other effects the card file publishes (skill points, energy cost, wit friendship recovery). A card that does not have an effect omits that key. The planner shows n/a for an omitted key. It does not store a guessed zero.
- Outfit variants use the same GameTora character-card row as the base trainee: aptitudes, unique skill, release date, and the epithet in `title_en_gl`. A card with no `release_en` is Japan-only and is not added. Career goals come from GameTora's `ura-objectives` file, which has one list per character id. Each outfit gets its own copy of that list. Where two outfits share a character id, the goal text matches. Aptitudes are still read from the outfit's own card, and they differ for some Global outfits (Vodka, Daiwa Scarlet, and Haru Urara in this set).
- Scenario order in `scenarios.json` is URA Finale, Unity Cup, Trackblazer, Grand Concert, then Grandmasters. Scenario banners are the GameTora hero images at `https://media.gametora.com/umamusume/scenarios/hero/{id}.png`, resized to WebP. Project L'Arc and later scenarios have no Global start date in that file, so they are not included.

## What is unverified or interpreted

- **Race-count goals** (Oguri Cap's "Place 2nd or better in 3 G1 races", and the few others) are assembled from the same grade and placement codes. The codes match named race goals, but the sentence itself was not copied from a guide. Those goals have `"interpreted": true`.
- **Fan rewards** on a race that is somebody's career goal come from that goal record. Other races use the median win reward for the same grade (`fansSource: "grade-median"`). Dirt G1s often pay fewer fans than the turf median, so treat those estimates loosely. OP and Pre-OP races are not in the calendar. A fan goal the graded races cannot reach is reported as a shortfall, not papered over.
- **Default style** when two styles share the best grade uses the order pace, front, late, end. That is a planner tie-break. Daiwa Scarlet is A in both front and pace, so she is planned as a pace chaser. The page shows both grades.
- **Grand Concert's ending** is the URA Finale because the career calendar still has the three post-career turns and the concerts are extra events. The event note says to confirm this in game if a later update replaced it. `verified` is false on those three ending rows.
- **Trackblazer's Twinkle Star Climax** is one ending row. Game8 says it replaces the URA Finale. The exact number of climax races is not in the calendar extract, so it is one row and marked unverified.
- **Grandmasters race names** (Growth Race, WBC, Super WBC) are Game8's English names on turns taken from the GameTora calendar (Junior, Classic, and Senior Late December). The final Grandmasters race is placed on the last career turn. Game8 describes that race as replacing the URA Finale.
- **Stat targets** in `rules.json` are community guidelines (Game8 career stamina floors, with a bump at 3000m, and career-scale speed/power/wit splits). Uma Musume Hub's new-player FAQ suggests a lower sprint stamina. The config uses the higher floor and says so. They are not official.
- **Optional-race odds** are the approximate table from Uma Reference's Global edition (26 Aug 2026). The rules file stores them so the copy is not hard-coded.

No aptitude, distance, or card effect in the JSON was invented. If a field was not in the source, it is null or the row was left out.

## How to refresh

1. `python3 scripts/compile_dataset.py --download` fetches GameTora's public manifest and the data files into `/tmp/gt`. It does not fetch training-event scripts.
2. `python3 scripts/compile_dataset.py` rewrites the JSON, except `rules.json`, which is edited by hand.
3. `npm run images:build` downloads the small public images and writes WebP thumbnails with sharp. Full-size files stay in `/tmp` and are not committed.
4. `npm run validate:data && npm test && npm run check:images`.
5. Add a line to `changelog.md`.

Do not point CI or the website at this script. If GameTora blocks the download, use another public page, record which source you used, and do not guess the numbers.

## Images

Thumbnails live in `public/img/`. The manifest is `global/images.json`. Credit: Cygames, Inc. Turn images off with `enabled` in `src/config/images.ts`, or point `publicPath` at another directory. The same switch covers trainees, support cards, and races. The plan page also has an Images checkbox, stored in the browser.

Character and support-card files were resized from `https://gametora.com/images/umamusume/` (standing portraits and support-card art). Scenario banners were retrieved from `https://media.gametora.com/umamusume/scenarios/hero/` on 10 Dec 2026 (1 URA Finale, 2 Unity Cup, 4 Trackblazer, 3 Grand Concert, 5 Grandmasters) and saved as wide WebP.

Race banners were retrieved from `https://media.gametora.com/umamusume/races/banners/{raceId}.png` on 10 Dec 2026 and saved as 160×80 WebP. That host is the same public GameTora image set used for the grade icons on the races page. 217 calendar races resolved to a banner. The other 25 are each trainee's Junior Make Debut: those banner URLs returned 404, and no other source was searched. They use a generated placeholder in `public/img/races/placeholders/` labeled with the grade (`DEBUT`) and the surface (`TURF` or `DIRT`). Scenario events and endings are not rows in `races.json`, so they use the generated `scenario.webp` and `finale.webp` tiles. `npm run images:build` downloads banners listed in `global/image-sources.json` and drops a race from the manifest if the banner is missing, which is what leaves the placeholder in place.
