#!/usr/bin/env python3
"""Offline dataset compile for UmaChad Maker.

Reads GameTora's public JSON files from a local cache (default /tmp/gt) and
writes a curated Global subset to data/global/. This script is not part of
the app or CI. It does not download training-event scripts.

Populate the cache once:

  python3 scripts/compile_dataset.py --download

Then, with the cache already present:

  python3 scripts/compile_dataset.py
"""

from __future__ import annotations

import argparse
import json
import unicodedata
import urllib.request
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "global"
CACHE = Path("/tmp/gt")
MANIFEST_URL = "https://gametora.com/data/manifests/umamusume.json"
UA = "Mozilla/5.0 (compatible; umachad-maker offline compile; fan project)"

VERSION = "0.1.1"
UPDATED = "2026-12-10"
SCHEMA = 1

# Every Global-released outfit of these trainees. JP-only cards (no release_en) stay out.
TRAINEE_NAMES = [
    "Special Week",
    "Silence Suzuka",
    "Tokai Teio",
    "Maruzensky",
    "Oguri Cap",
    "Gold Ship",
    "Vodka",
    "Daiwa Scarlet",
    "Grass Wonder",
    "El Condor Pasa",
    "Super Creek",
    "Mejiro McQueen",
    "Symboli Rudolf",
    "Air Groove",
    "Mayano Top Gun",
    "Haru Urara",
    "Taiki Shuttle",
    "Rice Shower",
    "Agnes Tachyon",
    "Smart Falcon",
    "Nice Nature",
    "King Halo",
    "Kitasan Black",
    "Mr. C.B.",
    "Twin Turbo",
]

APT_KEYS = ["turf", "dirt", "sprint", "mile", "medium", "long", "front", "pace", "late", "end"]
STYLE_FROM_INDEX = {6: "front", 7: "pace", 8: "late", 9: "end"}
GRADE_RANK = {g: i for i, g in enumerate(["S", "A", "B", "C", "D", "E", "F", "G"])}
STYLE_TIE = ["pace", "front", "late", "end"]

GRADE_CODE = {100: "G1", 200: "G2", 300: "G3", 400: "OP", 700: "Pre-OP", 800: "Maiden", 900: "Debut"}
SURFACE = {1: "turf", 2: "dirt"}
YEAR_NAME = {1: "junior", 2: "classic", 3: "senior", 4: "finale"}

# Confirmed by matching named races to their real venues (February Stakes = Tokyo,
# Arima Kinen = Nakayama, Kikuka Sho = Kyoto, Sapporo Kinen = Sapporo, and so on).
TRACKS = {
    10001: "Sapporo",
    10002: "Hakodate",
    10003: "Niigata",
    10004: "Fukushima",
    10005: "Nakayama",
    10006: "Tokyo",
    10007: "Chukyo",
    10008: "Kyoto",
    10009: "Hanshin",
    10010: "Kokura",
    10101: "Oi",
    10103: "Kawasaki",
    10104: "Funabashi",
    10105: "Morioka",
    10201: "Longchamp",
    10202: "Santa Anita",
}

EFFECT_KEYS = {
    1: "friendshipBonus",
    2: "motivationBonus",
    3: "speedBonus",
    4: "staminaBonus",
    5: "powerBonus",
    6: "gutsBonus",
    7: "witBonus",
    8: "trainingEffectiveness",
    9: "initialSpeed",
    10: "initialStamina",
    11: "initialPower",
    12: "initialGuts",
    13: "initialWit",
    14: "initialBond",
    15: "raceBonus",
    16: "fanBonus",
    17: "hintLevels",
    18: "hintFrequency",
    19: "specialtyPriority",
    27: "failureProtection",
    28: "energyCostReduction",
    30: "skillPointBonus",
    31: "witFriendshipRecovery",
}
MAX_LEVEL = {1: 40, 2: 45, 3: 50}
RARITY_NAME = {1: "R", 2: "SR", 3: "SSR"}
TYPE_NAME = {
    "speed": "speed",
    "stamina": "stamina",
    "power": "power",
    "guts": "guts",
    "intelligence": "wit",
    "friend": "friend",
    "group": "group",
}

SCENARIO_META = {
    1: {
        "id": "ura-finale",
        "keepsCharacterGoals": True,
        "ending": "ura",
        "summary": "The launch career. Train for your trainee's races, then win the URA Finale qualifier, semifinal, and final.",
        "mechanic": "Happy Meek can join training and be dueled for stat-cap raises and skill points. Director Akikawa visits on the third summer-camp turn.",
    },
    2: {
        "id": "unity-cup",
        "keepsCharacterGoals": True,
        "ending": "ura",
        "summary": "The same career goals as URA Finale, plus five team races on the way to the Unity Cup Finals.",
        "mechanic": "Build a team, use Unity Training and Spirit Burst, then race Team Zenith. The run still ends in the URA Finale.",
    },
    3: {
        "id": "grand-concert",
        "keepsCharacterGoals": True,
        "ending": "ura",
        "summary": "Career goals return, with promo concerts during the run and a Grand Concert in senior year.",
        "mechanic": "Training builds performance points. Lessons teach songs that add concert bonuses. The post-career turns are still the URA Finale.",
    },
    4: {
        "id": "trackblazer",
        "keepsCharacterGoals": False,
        "ending": "climax",
        "summary": "A race-heavy career with no fixed trainee goals. Shop items come from placing, and Twinkle Star Climax replaces the URA Finale.",
        "mechanic": "You choose the races. There is no required goal list. The ending is Twinkle Star Climax rather than the URA Finale.",
    },
    5: {
        "id": "grandmasters",
        "keepsCharacterGoals": True,
        "ending": "grandmasters",
        "summary": "Standard career goals, plus a year-end special race each year. The Grandmasters race replaces the URA Finale.",
        "mechanic": "Training collects Insight Fragments. Eight fragments call a Divine Wisdom buff for that turn. You race the Three Goddesses at the end.",
    },
}

# Standard scenarios that share the trainee's historical race goals.
GOAL_SCENARIOS = ["ura-finale", "unity-cup", "grand-concert", "grandmasters"]

PLACEMENT = {
    0: "Participate in",
    1: "Win",
    2: "Place 2nd or better in",
    3: "Place 3rd or better in",
    4: "Place 4th or better in",
    5: "Place 5th or better in",
}


def load(name: str):
    return json.loads((CACHE / name).read_text())


def outfit_extra(title: str) -> str:
    """Slug for an outfit epithet. Apostrophes are dropped and accents are folded.

    The shared slug() keeps existing ids stable, so this is only for new outfit ids.
    """
    text = unicodedata.normalize("NFKD", title)
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = text.replace("'", "").replace("’", "")
    return slug(text)


def slug(text: str) -> str:
    out = []
    for ch in text.lower():
        if ch.isascii() and ch.isalnum():
            out.append(ch)
        else:
            out.append("-")
    s = "".join(out)
    while "--" in s:
        s = s.replace("--", "-")
    return s.strip("-")


def turn_of(year: int, month: int, half: int) -> int:
    return (year - 1) * 24 + (month - 1) * 2 + half


def distance_class(meters: int) -> str:
    if meters <= 1400:
        return "sprint"
    if meters <= 1800:
        return "mile"
    if meters <= 2400:
        return "medium"
    return "long"


def effect_at_levels(row: list) -> list:
    """Same column interpolation GameTora uses (levels 1, then every 5 through 50)."""
    a = row[1:]
    n = [None] * 51
    unlock = -1
    last = -1
    last_idx = -1
    for e, value in enumerate(a):
        if value == -1 and last == -1:
            for k in range(5 * e, min(51, (e + 1) * 5 - 1)):
                n[k] = 0
            continue
        if value != -1 and unlock == -1:
            unlock = 5 * e if e > 0 else 1
            if 5 * e < 51:
                n[5 * e] = value
            last = value
            last_idx = e
            continue
        if value == -1:
            continue
        span = (5 * e - 5 * last_idx - 1) if last_idx == 0 else (5 * e - 5 * last_idx)
        step = (value - last) / span if span else 0
        c = last
        k = 5 * last_idx + 1
        while k < 5 * e and k < 51:
            if k == 1:
                n[k] = last
                k = 2
                continue
            c += step
            n[k] = int(float(f"{c:.10f}"))
            k += 1
        if 5 * e < 51:
            n[5 * e] = value
        last = value
        last_idx = e
    prev = 0
    for i in range(51):
        if n[i] is None:
            n[i] = prev
        else:
            prev = n[i]
    return n


def mlb_effects(card: dict, calc_by_id: dict) -> dict:
    max_lv = MAX_LEVEL.get(card["rarity"], 50)
    out = {}
    for row in card.get("effects") or []:
        key = EFFECT_KEYS.get(row[0])
        if not key:
            continue
        levels = effect_at_levels(row)
        value = levels[max_lv]
        unique = card.get("unique") or {}
        if unique and unique.get("level", 99) <= max_lv:
            for extra in unique.get("effects") or []:
                if extra.get("type") != row[0]:
                    continue
                bonus = extra.get("value") or 0
                if calc_by_id.get(row[0]) == "mult":
                    value = (value * bonus) / 100 + value + bonus
                else:
                    value = value + bonus
        out[key] = int(value) if float(value).is_integer() else round(float(value), 2)
    unique = card.get("unique") or {}
    if unique and unique.get("level", 99) <= max_lv:
        for extra in unique.get("effects") or []:
            key = EFFECT_KEYS.get(extra.get("type"))
            if key and key not in out:
                out[key] = extra.get("value") or 0
    return out


def card_power(effects: dict, hint_count: int) -> float:
    return (
        effects.get("friendshipBonus", 0) * 1.4
        + effects.get("trainingEffectiveness", 0) * 1.6
        + effects.get("specialtyPriority", 0) * 0.35
        + effects.get("raceBonus", 0) * 1.1
        + effects.get("motivationBonus", 0) * 0.25
        + effects.get("initialBond", 0) * 0.15
        + effects.get("skillPointBonus", 0) * 0.4
        + hint_count * 1.5
    )


def preferred_styles(apt: list) -> list[str]:
    """Best style grades. Ties break pace, front, late, end.

    That order is a planner default when two styles share a grade. It is not
    an official unique style. Daiwa Scarlet, for example, is A in both front
    and pace, so she is listed as pace first.
    """
    styles = [("front", apt[6]), ("pace", apt[7]), ("late", apt[8]), ("end", apt[9])]
    best = min(GRADE_RANK[g] for _, g in styles)
    tied = [name for name, g in styles if GRADE_RANK[g] == best]
    return sorted(tied, key=lambda name: STYLE_TIE.index(name))


def placement_phrase(code: int) -> str:
    return PLACEMENT.get(code, f"Finish (code {code}) in")


def download() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(MANIFEST_URL, headers={"User-Agent": UA})
    manifest = json.loads(urllib.request.urlopen(req, timeout=60).read().decode())
    keys = [
        "character-cards",
        "characters",
        "support-cards",
        "skills",
        "scenarios",
        "races",
        "ura-objectives",
        "ura-races",
        "career-calendar",
        "support_effects",
    ]
    for key in keys:
        url = f"https://gametora.com/data/umamusume/{key}.{manifest[key]}.json"
        dest = CACHE / f"{key.replace('/', '_')}.json"
        print("GET", key)
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        dest.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    print("cached in", CACHE)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--download", action="store_true")
    args = parser.parse_args()
    if args.download or not (CACHE / "character-cards.json").exists():
        download()

    cards = load("character-cards.json")
    supports = load("support-cards.json")
    skills = load("skills.json")
    scenarios = load("scenarios.json")
    races = load("races.json")
    objectives = load("ura-objectives.json")
    ura_races = load("ura-races.json")
    calendar = load("career-calendar.json")
    effect_defs = load("support_effects.json")
    calc_by_id = {e["id"]: e.get("calc") for e in effect_defs}
    skill_by_id = {s["id"]: s for s in skills}
    race_by_instance = {r["id"]: r for r in races}

    # Fan rewards recorded on career goals, keyed by the race's race_id.
    fans_by_race_id: dict[int, int] = {}
    for entry in objectives:
        for goal in entry["objectives"]:
            for race in goal.get("races") or []:
                if race.get("fans_gained") is not None:
                    fans_by_race_id[race["id"]] = race["fans_gained"]
    fans_by_grade: dict[int, list[int]] = defaultdict(list)
    for entry in objectives:
        for goal in entry["objectives"]:
            for race in goal.get("races") or []:
                if race.get("fans_gained") is not None and race.get("grade") in GRADE_CODE:
                    fans_by_grade[race["grade"]].append(race["fans_gained"])
    grade_median = {g: int(median(v)) for g, v in fans_by_grade.items()}

    outfit_cards = []
    missing = []
    for name in TRAINEE_NAMES:
        matches = [c for c in cards if c.get("name_en") == name and c.get("release_en")]
        if not matches:
            missing.append(name)
            continue
        matches.sort(key=lambda c: c["card_id"])
        for index, card in enumerate(matches):
            outfit_cards.append((card, index == 0))
    if missing:
        raise SystemExit(f"Missing Global trainees: {missing}")

    def outfit_id(card: dict, is_base: bool) -> str:
        root = slug(card["name_en"])
        if is_base:
            return root
        title = (card.get("title_en_gl") or "").strip("[]")
        extra = outfit_extra(title) if title else str(card["card_id"])
        return f"{root}-{extra}"

    # Support cards link to the original outfit. Later outfits share char_id.
    char_id_to_slug = {}
    characters = []
    seen_ids = set()
    for card, is_base in outfit_cards:
        cid = outfit_id(card, is_base)
        if cid in seen_ids:
            cid = f"{cid}-{card['card_id']}"
        seen_ids.add(cid)
        if is_base:
            char_id_to_slug[card["char_id"]] = cid
        apt = card["aptitude"]
        unique_ids = card.get("skills_unique") or []
        title = (card.get("title_en_gl") or "").strip("[]")
        characters.append(
            {
                "id": cid,
                "nameEn": card["name_en"] if is_base else f"{card['name_en']} ({title})" if title else card["name_en"],
                "nameJp": card["name_jp"],
                "titleEn": title,
                "rarity": card["rarity"],
                "globalRelease": card["release_en"],
                "cardId": card["card_id"],
                "charId": card["char_id"],
                "aptitudes": {APT_KEYS[i]: apt[i] for i in range(10)},
                "preferredStyles": preferred_styles(apt),
                "defaultStyle": preferred_styles(apt)[0],
                "uniqueSkillId": str(unique_ids[0]) if unique_ids else None,
                "gametoraUrl": f"https://gametora.com/umamusume/characters/{card['url_name']}",
                "sources": [
                    "GameTora public data file character-cards",
                    f"https://gametora.com/umamusume/characters/{card['url_name']}",
                ],
                "verified": True,
            }
        )
    characters.sort(key=lambda c: (c["nameEn"].split(" (")[0], c["globalRelease"], c["cardId"]))

    # Scenarios (Global only).
    scenario_rows = []
    gt_scenario = {s["id"]: s for s in scenarios}
    # URA Finals, Unity Cup, Trackblazer, Grand Concert, Grandmasters. Anything else stays out
    # until it has a Global start date and an entry in SCENARIO_META.
    for gt_id in (1, 2, 4, 3, 5):
        meta = SCENARIO_META[gt_id]
        src = gt_scenario[gt_id]
        start = datetime.fromtimestamp(src["start_en"], timezone.utc).date().isoformat()
        caps = None
        # Base caps published by Game8 (stat-cap guide, 6 Jul 2026) and the GameTora scenario list.
        # GameTora's hard_caps array is the absolute 2000 ceiling, not the scenario base cap.
        published = {
            1: [1400, 1400, 1400, 1400, 1400],
            2: [1300, 1300, 1300, 1300, 1800],
            3: [1600, 1300, 1300, 1500, 1300],
            4: [1200, 1900, 1200, 1200, 1500],
            5: [1500, 1400, 1500, 1300, 1300],
        }[gt_id]
        caps = {
            "speed": published[0],
            "stamina": published[1],
            "power": published[2],
            "guts": published[3],
            "wit": published[4],
        }
        linked = [c["name_en"] for c in src.get("scenario_linked_characters") or []]
        scenario_rows.append(
            {
                "id": meta["id"],
                "nameEn": src.get("name_en_full") or src["name_en"],
                "nameJp": src.get("name_ja_full") or src.get("name_ja"),
                "globalStart": start,
                "summary": meta["summary"],
                "mechanic": meta["mechanic"],
                "statCaps": caps,
                "hardCap": 2000,
                "linkedCharacters": linked,
                "keepsCharacterGoals": meta["keepsCharacterGoals"],
                "ending": meta["ending"],
                "sources": [
                    "GameTora public data file scenarios (name, date, linked characters)",
                    "https://game8.co/games/Umamusume-Pretty-Derby/archives/536350",
                    "https://game8.co/games/Umamusume-Pretty-Derby/archives/607279",
                    "https://gametora.com/umamusume/scenarios",
                ],
            }
        )

    # Turns from the shared 78-turn career calendar.
    turns = []
    for row in calendar["scenarios"][0]["turns"]:
        number, year, month, half, phase, _rest = row
        phase_name = {1: "pre-debut", 0: "normal", 2: "summer", 3: "finale"}[phase]
        turns.append(
            {
                "turn": number,
                "year": YEAR_NAME[year],
                "month": None if year == 4 else month,
                "half": None if year == 4 else ("early" if half == 1 else "late"),
                "phase": phase_name,
            }
        )

    # Calendar races: G1/G2/G3 in junior, classic, and senior.
    calendar_races = []
    seen_race = set()
    for entry in ura_races:
        if entry.get("year") not in (1, 2, 3):
            continue
        inst = race_by_instance.get(entry.get("instance"))
        if not inst:
            continue
        if inst["grade"] not in (100, 200, 300):
            continue
        year = YEAR_NAME[entry["year"]]
        half = "early" if entry["half"] == 1 else "late"
        rid = f"{inst['url_name']}-{year}"
        if rid in seen_race:
            continue
        seen_race.add(rid)
        fans = fans_by_race_id.get(inst["race_id"])
        fans_source = "goal-record"
        if fans is None:
            fans = grade_median.get(inst["grade"])
            fans_source = "grade-median"
        track = TRACKS.get(inst["track"])
        calendar_races.append(
            {
                "id": rid,
                "name": inst["name_en"],
                "nameJp": inst["name_ja"],
                "grade": GRADE_CODE[inst["grade"]],
                "surface": SURFACE[inst["terrain"]],
                "distanceM": inst["distance"],
                "distanceClass": distance_class(inst["distance"]),
                "year": year,
                "month": entry["month"],
                "half": half,
                "turn": turn_of(entry["year"], entry["month"], entry["half"]),
                "track": track,
                "trackVerified": track is not None,
                "fansWin": fans,
                "fansSource": fans_source,
                "fansNeeded": entry.get("fans_needed") or 0,
                "raceId": inst["race_id"],
                "sources": [
                    "GameTora public data files races and ura-races",
                    "Track names checked against the race's usual venue",
                ],
            }
        )
    calendar_races.sort(key=lambda r: (r["turn"], r["grade"], r["id"]))

    # Index calendar races by (name, turn) and by race_id+turn for goal linking.
    by_name_turn = defaultdict(list)
    for race in calendar_races:
        by_name_turn[(race["name"], race["turn"])].append(race)

    def link_race(race_obj: dict, turn: int) -> str | None:
        name = race_obj.get("name_en")
        hits = by_name_turn.get((name, turn)) or []
        if hits:
            return hits[0]["id"]
        # Goal races that are not G1–G3 (or a debut) still need an id.
        return None

    goals = []
    referenced_skill_ids = set()
    outfit_by_card = {card["card_id"]: outfit_id(card, is_base) for card, is_base in outfit_cards}
    for card, is_base in outfit_cards:
        cid = outfit_by_card[card["card_id"]]
        if cid not in {c["id"] for c in characters}:
            cid = next(c["id"] for c in characters if c["cardId"] == card["card_id"])
        if card.get("skills_unique"):
            referenced_skill_ids.add(card["skills_unique"][0])
        entry = next(o for o in objectives if o["char_id"] == card["char_id"])
        grouped: dict[int, list] = defaultdict(list)
        for goal in entry["objectives"]:
            grouped[goal["order"]].append(goal)
        for order, group in sorted(grouped.items()):
            first = group[0]
            # URA Finale triplet: empty race list on turns 74/76/78.
            if first.get("target_type") == 3 or (first["turn"] >= 74 and not first.get("races")):
                continue
            if first["cond_type"] == 3:
                goals.append(
                    {
                        "id": f"{cid}-fans-{order}",
                        "characterId": cid,
                        "scenarioIds": GOAL_SCENARIOS,
                        "order": order,
                        "turn": first["turn"],
                        "type": "fans",
                        "fans": first["cond_value"],
                        "requirement": f"Reach {first['cond_value']:,} fans",
                        "interpreted": False,
                        "sources": ["GameTora public data file ura-objectives (fan condition)"],
                    }
                )
                continue
            if first["cond_type"] == 2:
                grade = GRADE_CODE.get(first["cond_id"], f"grade {first['cond_id']}")
                place = placement_phrase(first["cond_value_2"])
                count = first["cond_value"]
                noun = "race" if count == 1 else "races"
                goals.append(
                    {
                        "id": f"{cid}-count-{order}",
                        "characterId": cid,
                        "scenarioIds": GOAL_SCENARIOS,
                        "order": order,
                        "turn": first["turn"],
                        "type": "race-count",
                        "count": count,
                        "grade": grade,
                        "placement": first["cond_value_2"],
                        "requirement": f"{place} {count} {grade} {noun}",
                        "interpreted": True,
                        "sources": [
                            "GameTora public data file ura-objectives",
                            "Placement codes match named race goals (1 = win, 5 = 5th or better). Grade codes match the race grade field. The sentence is assembled from those codes.",
                        ],
                    }
                )
                continue
            if first["cond_type"] != 1 or not first.get("races"):
                goals.append(
                    {
                        "id": f"{cid}-unknown-{order}",
                        "characterId": cid,
                        "scenarioIds": GOAL_SCENARIOS,
                        "order": order,
                        "turn": first["turn"],
                        "type": "unknown",
                        "requirement": f"Unparsed goal (condition {first['cond_type']}) on turn {first['turn']}",
                        "interpreted": True,
                        "sources": ["GameTora public data file ura-objectives"],
                    }
                )
                continue
            alternatives = []
            for goal in group:
                race = (goal.get("races") or [None])[0]
                if not race:
                    continue
                linked = link_race(race, goal["turn"])
                if linked is None:
                    # Debut or a race outside the G1–G3 calendar. Keep the facts from the goal.
                    # Outfits share the original's goal-only race row. The goal record stays per outfit.
                    race_owner = char_id_to_slug.get(card["char_id"], cid)
                    linked = f"{race_owner}-goal-{slug(race['name_en'])}-{goal['turn']}"
                    if any(existing["id"] == linked for existing in calendar_races):
                        alternatives.append(
                            {
                                "raceId": linked,
                                "turn": goal["turn"],
                                "placement": goal["cond_value"],
                                "fansNeeded": race.get("fans_needed") or 0,
                            }
                        )
                        continue
                    calendar_races.append(
                        {
                            "id": linked,
                            "name": race["name_en"],
                            "nameJp": race.get("name_ja") or race["name_en"],
                            "grade": GRADE_CODE.get(race.get("grade"), "Debut"),
                            "surface": SURFACE.get(race.get("terrain"), "turf"),
                            "distanceM": race.get("distance") or 0,
                            "distanceClass": distance_class(race.get("distance") or 0),
                            "year": next(t["year"] for t in turns if t["turn"] == goal["turn"]),
                            "month": next(t["month"] for t in turns if t["turn"] == goal["turn"]),
                            "half": next(t["half"] for t in turns if t["turn"] == goal["turn"]),
                            "turn": goal["turn"],
                            "track": TRACKS.get(race.get("track")),
                            "trackVerified": race.get("track") in TRACKS,
                            "fansWin": race.get("fans_gained") or 0,
                            "fansSource": "goal-record" if race.get("fans_gained") is not None else "missing",
                            "fansNeeded": race.get("fans_needed") or 0,
                            "raceId": race.get("id"),
                            "goalOnly": True,
                            "sources": ["GameTora ura-objectives race record"],
                        }
                    )
                alternatives.append(
                    {
                        "raceId": linked,
                        "turn": goal["turn"],
                        "placement": goal["cond_value"],
                        "fansNeeded": race.get("fans_needed") or 0,
                    }
                )
            place = placement_phrase(first["cond_value"])
            names = []
            for alt in alternatives:
                race = next(r for r in calendar_races if r["id"] == alt["raceId"])
                names.append(race["name"])
            if len(names) == 1:
                text = f"{place} the {names[0]}"
            else:
                text = f"{place} one of: {', '.join(names)}"
            goals.append(
                {
                    "id": f"{cid}-race-{order}",
                    "characterId": cid,
                    "scenarioIds": GOAL_SCENARIOS,
                    "order": order,
                    "turn": first["turn"],
                    "type": "race",
                    "placement": first["cond_value"],
                    "requirement": text,
                    "alternatives": alternatives,
                    "interpreted": False,
                    "sources": [
                        "GameTora public data file ura-objectives",
                        "Placement wording checked against the Special Week objectives on GameTora (participate / 5th / 3rd / 2nd / win).",
                    ],
                }
            )

    # Support cards.
    global_supports = [s for s in supports if s.get("release_en") and s["rarity"] in (2, 3)]
    prepared = []
    for card in global_supports:
        effects = mlb_effects(card, calc_by_id)
        hints = (card.get("hints") or {}).get("hint_skills") or []
        prepared.append((card, effects, hints, card_power(effects, len(hints))))
    chosen = []
    for training in ("speed", "stamina", "power", "guts", "intelligence"):
        pool = [p for p in prepared if p[0]["type"] == training]
        ssr = sorted([p for p in pool if p[0]["rarity"] == 3], key=lambda p: (-p[3], p[0]["support_id"]))
        sr = sorted([p for p in pool if p[0]["rarity"] == 2], key=lambda p: (-p[3], p[0]["support_id"]))
        chosen.extend(ssr[:6])
        chosen.extend(sr[:2])
    for card, effects, hints, power in prepared:
        if card["type"] in ("friend", "group") and card["rarity"] >= 2:
            chosen.append((card, effects, hints, power))
    # De-duplicate.
    dedup = {}
    for item in chosen:
        dedup[item[0]["support_id"]] = item
    chosen = list(dedup.values())

    link_names = {}
    for row in scenario_rows:
        for name in row["linkedCharacters"]:
            link_names.setdefault(name, []).append(row["id"])

    support_rows = []
    for card, effects, hints, power in sorted(chosen, key=lambda p: p[0]["support_id"]):
        title = (card.get("title_en") or "").strip("[]")
        sid = slug(f"{card['char_name']}-{title}") if title else slug(card["char_name"])
        # Keep ids unique if two cards share a title.
        if any(r["id"] == sid for r in support_rows):
            sid = f"{sid}-{card['support_id']}"
        for hid in hints:
            referenced_skill_ids.add(hid)
        support_rows.append(
            {
                "id": sid,
                "nameEn": card["char_name"],
                "titleEn": title,
                "nameJp": card.get("name_jp") or card["char_name"],
                "titleJp": (card.get("title_ja") or "").strip("[]"),
                "characterId": char_id_to_slug.get(card["char_id"]),
                "rarity": RARITY_NAME[card["rarity"]],
                "type": TYPE_NAME[card["type"]],
                "globalRelease": card["release_en"],
                "supportId": card["support_id"],
                "charId": card["char_id"],
                "effects": effects,
                "hintSkillIds": [str(h) for h in hints],
                "scenarioLinkIds": link_names.get(card["char_name"], []),
                "mlbLevel": MAX_LEVEL[card["rarity"]],
                "gametoraUrl": f"https://gametora.com/umamusume/supports/{card['url_name']}",
                "sources": [
                    "GameTora public data file support-cards, effects at the card's max level",
                    f"https://gametora.com/umamusume/supports/{card['url_name']}",
                ],
            }
        )

    skill_rows = []
    for sid in sorted(referenced_skill_ids):
        skill = skill_by_id.get(sid)
        if not skill:
            continue
        tags = skill.get("type") or []
        desc = skill.get("desc_en") or skill.get("endesc") or ""
        distances = [d for d, tag in (("sprint", "sho"), ("mile", "mil"), ("medium", "med"), ("long", "lng")) if tag in tags]
        styles = [s for s, tag in (("front", "run"), ("pace", "ldr"), ("late", "btw"), ("end", "cha")) if tag in tags]
        low = desc.lower()
        recovery = ("recover" in low or "restore" in low) and ("endurance" in low or "stamina" in low or "energy" in low)
        rarity = skill.get("rarity") or 1
        rarity_name = "unique" if rarity >= 3 else "gold" if rarity == 2 else "white"
        skill_rows.append(
            {
                "id": str(sid),
                "nameEn": skill.get("name_en") or skill.get("enname") or skill.get("jpname"),
                "nameJp": skill.get("jpname"),
                "rarity": rarity_name,
                "distances": distances,
                "styles": styles,
                "isRecovery": recovery,
                "description": desc[:240],
                "sources": ["GameTora public data file skills"],
            }
        )

    # Scenario events, attached as synthetic races so the scheduler can place them.
    scenario_events = []

    def add_event(scenario_id: str, turn: int, name: str, kind: str, note: str, verified: bool):
        eid = f"{scenario_id}-{slug(name)}-{turn}"
        scenario_events.append(
            {
                "id": eid,
                "scenarioId": scenario_id,
                "name": name,
                "turn": turn,
                "kind": kind,
                "note": note,
                "verified": verified,
            }
        )

    for ev in next(s for s in calendar["scenarios"] if s["id"] == 2)["events"]:
        label = "Unity Cup Finals" if ev["type"] == "team_race_final" else f"Unity Cup team race {ev['index']}"
        add_event(
            "unity-cup",
            ev["turn"],
            label,
            "scenario-race",
            "Five team races are run on this turn. They are scenario races, not optional career races.",
            True,
        )
    for ev in next(s for s in calendar["scenarios"] if s["id"] == 3)["events"]:
        label = "Grand Concert" if ev["type"] == "grand_live" else f"Promo concert {ev['index']}"
        add_event(
            "grand-concert",
            ev["turn"],
            label,
            "scenario-event",
            "A concert turn from the GameTora career calendar. It is not an optional race.",
            True,
        )
    gm_names = {24: "Growth Race", 48: "WBC", 72: "Super WBC"}
    for ev in next(s for s in calendar["scenarios"] if s["id"] == 5)["events"]:
        add_event(
            "grandmasters",
            ev["turn"],
            gm_names[ev["turn"]],
            "scenario-race",
            "Year-end special race. The turn is from the GameTora calendar; the English name is from Game8's Grandmasters guide (1 Dec 2026).",
            True,
        )
    for scenario_id, names in (
        ("ura-finale", ("URA Finale Qualifier", "URA Finale Semifinal", "URA Finale Final")),
        ("unity-cup", ("URA Finale Qualifier", "URA Finale Semifinal", "URA Finale Final")),
        ("grand-concert", ("URA Finale Qualifier", "URA Finale Semifinal", "URA Finale Final")),
    ):
        for turn, name in zip((74, 76, 78), names):
            note = "Post-career URA Finale race. Unity Cup and Grand Concert keep this ending."
            if scenario_id == "grand-concert":
                note = "Grand Concert adds concerts during the career. The post-career turns match the URA Finale calendar; treat the ending as the URA Finale unless a later Global update replaces it."
            add_event(scenario_id, turn, name, "ending", note, scenario_id != "grand-concert")
    add_event(
        "trackblazer",
        78,
        "Twinkle Star Climax",
        "ending",
        "Replaces the URA Finale. Game8 describes one climax ending; the exact number of climax races is not broken out in the calendar file used here.",
        False,
    )
    add_event(
        "grandmasters",
        78,
        "Grandmasters",
        "ending",
        "Replaces the URA Finale. Game8 (1 Dec 2026) describes one race against the Three Goddesses after senior year. Placed on the final career turn.",
        True,
    )

    image_plan = []
    for c in characters:
        image_plan.append(
            {
                "id": c["id"],
                "kind": "character",
                "entityId": c["id"],
                "alt": c["nameEn"],
                "sourceUrl": f"https://gametora.com/images/umamusume/characters/chara_stand_{c['charId']}_{c['cardId']}.png",
                "icon": f"characters/{c['id']}-160.webp",
                "detail": f"characters/{c['id']}-256.webp",
            }
        )
    scenario_heroes = {
        "ura-finale": 1,
        "unity-cup": 2,
        "trackblazer": 4,
        "grand-concert": 3,
        "grandmasters": 5,
    }
    for row in scenario_rows:
        hero = scenario_heroes[row["id"]]
        image_plan.append(
            {
                "id": f"scenario-{row['id']}",
                "kind": "scenario",
                "entityId": row["id"],
                "alt": row["nameEn"],
                "sourceUrl": f"https://media.gametora.com/umamusume/scenarios/hero/{hero}.png",
                "icon": f"scenarios/{row['id']}-160.webp",
                "detail": f"scenarios/{row['id']}-480.webp",
            }
        )
    for s in support_rows:
        image_plan.append(
            {
                "id": s["id"],
                "kind": "support-card",
                "entityId": s["id"],
                "alt": f"{s['nameEn']} ({s['titleEn']})" if s["titleEn"] else s["nameEn"],
                "sourceUrl": f"https://gametora.com/images/umamusume/supports/support_card_s_{s['supportId']}.png",
                "detailSourceUrl": f"https://gametora.com/images/umamusume/supports/tex_support_card_{s['supportId']}.png",
                "icon": f"support-cards/{s['id']}-160.webp",
                "detail": f"support-cards/{s['id']}-256.webp",
            }
        )
    for race in calendar_races:
        banner_id = race.get("raceId")
        if not banner_id:
            continue
        image_plan.append(
            {
                "id": f"race-{race['id']}",
                "kind": "race",
                "entityId": race["id"],
                "alt": race["name"],
                "sourceUrl": f"https://media.gametora.com/umamusume/races/banners/{banner_id}.png",
                "icon": f"races/{banner_id}.webp",
                "detail": f"races/{banner_id}.webp",
            }
        )

    OUT.mkdir(parents=True, exist_ok=True)

    def dump(name: str, payload: dict) -> None:
        (OUT / name).write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")

    envelope_note = "Global server only. Compiled offline from GameTora public data files on 2026-12-10. JP-only rows are not included."
    dump(
        "meta.json",
        {
            "version": VERSION,
            "updated": UPDATED,
            "schemaVersion": SCHEMA,
            "server": "global",
            "note": envelope_note,
            "counts": {
                "characters": len(characters),
                "supportCards": len(support_rows),
                "races": len(calendar_races),
                "goals": len(goals),
                "skills": len(skill_rows),
                "scenarios": len(scenario_rows),
            },
        },
    )
    dump("characters.json", {"version": VERSION, "updated": UPDATED, "schemaVersion": SCHEMA, "characters": characters})
    dump("support-cards.json", {"version": VERSION, "updated": UPDATED, "schemaVersion": SCHEMA, "supportCards": support_rows})
    dump("races.json", {"version": VERSION, "updated": UPDATED, "schemaVersion": SCHEMA, "races": calendar_races})
    dump("goals.json", {"version": VERSION, "updated": UPDATED, "schemaVersion": SCHEMA, "goals": goals})
    dump("skills.json", {"version": VERSION, "updated": UPDATED, "schemaVersion": SCHEMA, "skills": skill_rows})
    dump("scenarios.json", {"version": VERSION, "updated": UPDATED, "schemaVersion": SCHEMA, "scenarios": scenario_rows})
    dump("turns.json", {"version": VERSION, "updated": UPDATED, "schemaVersion": SCHEMA, "turns": turns})
    dump(
        "scenario-events.json",
        {"version": VERSION, "updated": UPDATED, "schemaVersion": SCHEMA, "events": scenario_events},
    )
    dump(
        "images.json",
        {
            "version": VERSION,
            "updated": UPDATED,
            "schemaVersion": SCHEMA,
            "credit": "Cygames, Inc.",
            "sourceSite": "https://gametora.com",
            "retrieved": UPDATED,
            "note": "Low-resolution WebP thumbnails for identification, including scenario hero banners and race banners. Removed on request. Full-resolution art is not stored. Races without a banner use a generated placeholder.",
            "images": [
                {
                    "id": item["id"],
                    "kind": item["kind"],
                    "entityId": item["entityId"],
                    "alt": item["alt"],
                    "icon": item["icon"],
                    "detail": item["detail"],
                    "sourceSite": "https://gametora.com",
                    "retrieved": UPDATED,
                    "credit": "Cygames, Inc.",
                }
                for item in image_plan
            ],
        },
    )
    (OUT / "image-sources.json").write_text(json.dumps(image_plan, indent=2) + "\n")

    print(f"characters {len(characters)} cards {len(support_rows)} races {len(calendar_races)} goals {len(goals)} skills {len(skill_rows)}")
    print("styles:")
    for c in characters:
        apt = c["aptitudes"]
        print(f"  {c['nameEn']:22} {c['defaultStyle']:5} turf {apt['turf']} dirt {apt['dirt']}  {apt['sprint']}/{apt['mile']}/{apt['medium']}/{apt['long']}")


if __name__ == "__main__":
    main()
