# Dataset changelog

## 0.1.1 — 2026-12-10

- 23 Global outfit variants for trainees already in the subset. Each is its own trainee, with the outfit epithet in the name and title, its own card art, its own aptitudes, and its own copy of that character's career goals. Japan-only outfits are not included. GameTora's objective file is one list per character id, so the goal text matches the original outfit unless a later source splits them.
- Aptitudes that differ from the original outfit in this set: Vodka (Fiery Aqua Vitae) long F to E, Daiwa Scarlet (Nuit Étoilée de Scarlet) mile A to B and long B to A, Haru Urara (New Year ♪ New Urara!) mile B to A.
- Support-card effects now include initial Speed, Stamina, Power, Guts, and Wit at max limit break, from the same GameTora card file. Other stored effects were already at max level and were not rewritten. Cards that lack an effect still omit it.
- Scenario list order is URA Finale, Unity Cup, Trackblazer, Grand Concert, Grandmasters. Each scenario has a banner thumbnail from GameTora's scenario hero image.

## 0.1.0 — 2026-12-03

First Global subset.

- 25 trainees, base outfit only, including Mr. C.B. and Twin Turbo from the 1 Dec 2026 banner.
- 48 SSR and SR support cards: the strongest max-level cards in each training type in the public card file, plus Global friend and group cards.
- G1, G2, and G3 career calendar for junior, classic, and senior year, plus each trainee's debut and any goal race outside that set.
- Career goals for URA Finale, Unity Cup, Grand Concert, and Grandmasters. Trackblazer has no fixed trainee goals.
- Five scenarios. Grandmasters is included as live on Global from 1 Dec 2026.
- Rule config 0.1.0 for deck weights, optional-race warnings, and stat guidelines.

- Race banners for 217 calendar races, from GameTora's public banner files, as 160×80 WebP thumbnails.
- Generated placeholders for the 25 Junior Make Debut rows whose banner URL 404'd, plus scenario-event and finale tiles. No further image search.

Not in 0.1.0: the rest of the Global roster, alternate outfits, OP and Pre-OP races, limit-break levels other than max, initial stat effects, JP-only content, and training-event text. v0.1.1 adds the Global outfits of this subset, the initial-stat effects, scenario hero banners, and the race banners. It still does not add the rest of the roster, other limit-break levels, or JP-only outfits.
