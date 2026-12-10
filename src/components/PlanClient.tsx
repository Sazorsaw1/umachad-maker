"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DeckBoard } from "@/components/DeckBoard";
import { RaceThumb } from "@/components/RaceThumb";
import { setImagesEnabled, useImagesEnabled } from "@/components/Thumb";
import { dataset } from "@/lib/dataset";
import {
  applyRecommendation,
  clearRecommendation,
  emptyDeck,
  reconcileOwned,
  type DeckSlot,
} from "@/lib/deck-slots";
import { STYLE_LABEL } from "@/lib/grades";
import { planCareer } from "@/lib/plan";
import { pickDeck } from "@/lib/recommend/deck";
import { toggleId, usePrefs } from "@/lib/prefs";
import type { Grade } from "@/lib/schema";

const THRESHOLDS: Grade[] = ["S", "A", "B", "C", "D", "E", "F", "G"];

function deckKey(scenarioId: string, characterId: string) {
  return `umachad.deck:${scenarioId}:${characterId}`;
}

function loadDeck(scenarioId: string, characterId: string): { recommendOn: boolean; slots: DeckSlot[] } {
  try {
    const raw = window.localStorage.getItem(deckKey(scenarioId, characterId));
    if (!raw) return { recommendOn: false, slots: emptyDeck() };
    const parsed = JSON.parse(raw) as { recommendOn?: boolean; slots?: DeckSlot[] };
    const slots = emptyDeck();
    (parsed.slots ?? []).forEach((slot, index) => {
      if (index < slots.length && slot && (slot.source === "manual" || slot.source === "recommended")) {
        slots[index] = slot;
      }
    });
    return { recommendOn: Boolean(parsed.recommendOn), slots };
  } catch {
    return { recommendOn: false, slots: emptyDeck() };
  }
}

export function PlanClient({ characterId, scenarioId }: { characterId: string; scenarioId: string }) {
  const [prefs, update] = usePrefs();
  const imagesOn = useImagesEnabled();
  const character = dataset.characters.find((item) => item.id === characterId) ?? null;
  const scenario = dataset.scenarios.find((item) => item.id === scenarioId);
  const imageById = useMemo(() => new Map(dataset.images.map((image) => [image.entityId, image])), []);
  const cardById = useMemo(() => new Map(dataset.supportCards.map((card) => [card.id, card])), []);
  const raceBanners = useMemo(() => {
    const ids = new Set<number>();
    for (const image of dataset.images) {
      if (image.kind === "race" && image.entityId.startsWith("banner-")) {
        ids.add(Number(image.entityId.slice("banner-".length)));
      }
    }
    return ids;
  }, []);
  const raceById = useMemo(() => new Map(dataset.races.map((race) => [race.id, race])), []);

  const [slots, setSlots] = useState<DeckSlot[]>(emptyDeck);
  const [recommendOn, setRecommendOn] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!character) {
      setSlots(emptyDeck());
      setRecommendOn(false);
      setReady(true);
      return;
    }
    const stored = loadDeck(scenarioId, character.id);
    setSlots(stored.slots);
    setRecommendOn(stored.recommendOn);
    setReady(true);
  }, [character, scenarioId]);

  useEffect(() => {
    if (!ready || !character || !recommendOn || !scenario) return;
    const result = pickDeck(dataset, character, scenario, {
      ownedIds: prefs.ownedIds,
      useOwnedOnly: prefs.useOwnedOnly,
      allowBorrow: prefs.allowBorrow,
      pinnedIds: [],
      excludedIds: prefs.excludedIds,
    });
    setSlots((current) => {
      const reconciled = reconcileOwned(current, prefs.ownedIds, prefs.useOwnedOnly);
      return applyRecommendation(
        reconciled.slots,
        result.slots.map((slot) => slot?.cardId ?? null),
      );
    });
  }, [ready, character, scenario, recommendOn, prefs.useOwnedOnly, prefs.allowBorrow, prefs.ownedIds, prefs.excludedIds]);

  useEffect(() => {
    if (!ready || !character) return;
    window.localStorage.setItem(deckKey(scenarioId, character.id), JSON.stringify({ recommendOn, slots }));
  }, [ready, character, scenarioId, recommendOn, slots]);

  const plan = useMemo(() => {
    if (!character || !scenario) return null;
    return planCareer({
      characterId: character.id,
      scenarioId,
      ownedIds: prefs.ownedIds,
      useOwnedOnly: prefs.useOwnedOnly,
      allowBorrow: prefs.allowBorrow,
      pinnedIds: [],
      excludedIds: prefs.excludedIds,
      disabledRaceIds: prefs.disabledRaceIds,
      aptitudeThreshold: prefs.aptitudeThreshold,
      branchChoices: prefs.branchChoices,
    });
  }, [character, scenario, scenarioId, prefs]);

  if (!scenario) {
    return (
      <p>
        Pick a scenario from the <Link className="text-turf underline" href="/">list</Link>.
      </p>
    );
  }

  const ownedShort = prefs.useOwnedOnly && recommendOn && slots.slice(0, 5).filter(Boolean).length < 5;
  const note = ownedShort ? "Not enough owned cards to fill the first five slots." : null;

  function toggleRecommendation() {
    if (!character || !scenario) return;
    if (recommendOn) {
      setRecommendOn(false);
      setSlots((current) => clearRecommendation(current));
      return;
    }
    const result = pickDeck(dataset, character, scenario, {
      ownedIds: prefs.ownedIds,
      useOwnedOnly: prefs.useOwnedOnly,
      allowBorrow: prefs.allowBorrow,
      pinnedIds: [],
      excludedIds: prefs.excludedIds,
    });
    setRecommendOn(true);
    setSlots((current) => {
      const reconciled = reconcileOwned(current, prefs.ownedIds, prefs.useOwnedOnly);
      return applyRecommendation(reconciled.slots, result.slots.map((slot) => slot?.cardId ?? null));
    });
  }

  return (
    <div>
      <p className="text-sm text-ink/60">
        <Link href="/" className="text-turf underline-offset-4 hover:underline">{scenario.nameEn}</Link>
        {character ? ` · ${character.nameEn}` : ""}
      </p>
      <h1 className="mt-1 font-display text-3xl leading-tight">Career plan</h1>
      <p className="mt-2 text-sm text-ink/70">
        {character ? `${STYLE_LABEL[character.defaultStyle]} · ` : ""}dataset {dataset.version}
      </p>

      <section className="mt-4 max-w-reading rounded-xl border border-line bg-card p-4 text-sm">
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.useOwnedOnly} onChange={(event) => update({ useOwnedOnly: event.target.checked })} />
            Owned cards only
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={prefs.allowBorrow} onChange={(event) => update({ allowBorrow: event.target.checked })} />
            Borrow one card
          </label>
          <label>
            Aptitude at least{" "}
            <select
              value={prefs.aptitudeThreshold}
              onChange={(event) => update({ aptitudeThreshold: event.target.value as Grade })}
              className="rounded border border-line bg-paper px-2 py-1"
            >
              {THRESHOLDS.map((grade) => <option key={grade}>{grade}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={imagesOn} onChange={(event) => setImagesEnabled(event.target.checked)} />
            Images
          </label>
          <Link href="/box" className="text-turf underline">Card box ({prefs.ownedIds.length})</Link>
        </div>
      </section>

      <div className="mt-8">
        <DeckBoard
          scenarioId={scenario.id}
          character={character}
          characterImage={character ? imageById.get(character.id) : undefined}
          slots={slots}
          cardsById={cardById}
          imagesById={imageById}
          cards={dataset.supportCards}
          ownedOnly={prefs.useOwnedOnly}
          ownedIds={prefs.ownedIds}
          recommendOn={recommendOn}
          note={note}
          onRecommend={toggleRecommendation}
          onManual={(index, cardId) => {
            setSlots((current) => {
              const next = current.slice();
              while (next.length < 6) next.push(null);
              next[index] = cardId ? { cardId, source: "manual" } : null;
              return next;
            });
          }}
        />
      </div>

      {character && plan && (
        <>
          <section className="mt-8 max-w-reading">
            <h2 className="font-display text-2xl">Race schedule</h2>
            <p className="mt-1 text-sm text-ink/70">Goal races are required. Optional races are suggestions you can drop.</p>
            {plan.schedule.notes.map((item) => <p key={item} className="mt-2 text-sm text-ink/80">{item}</p>)}
            {plan.schedule.goals.filter((goal) => (goal.alternatives?.length ?? 0) > 1).map((goal) => (
              <label key={goal.id} className="mt-3 block text-sm">
                Branch · {goal.requirement}
                <select
                  className="mt-1 block w-full rounded border border-line bg-card px-2 py-2"
                  value={goal.chosenRaceId ?? ""}
                  onChange={(event) => update({ branchChoices: { ...prefs.branchChoices, [goal.id]: event.target.value } })}
                >
                  {(goal.alternatives ?? []).map((alt) => {
                    const race = raceById.get(alt.raceId);
                    return <option key={alt.raceId} value={alt.raceId}>{race?.name ?? alt.raceId}</option>;
                  })}
                </select>
              </label>
            ))}
            {plan.schedule.warnings.map((warning) => (
              <p key={warning.id} className={`mt-3 rounded-md px-3 py-2 text-sm ${warning.severity === "strong" ? "bg-crimson/15 text-crimson" : "bg-gold/20 text-ink"}`}>
                {warning.text}
              </p>
            ))}
            <ol className="mt-4 space-y-2">
              {plan.schedule.rows.map((row) => {
                if (row.kind === "span") {
                  return <li key={`${row.from}-${row.to}`} className="px-1 text-sm text-ink/45">{row.label}</li>;
                }
                return (
                  <li key={row.turn} className="rounded-xl border border-line bg-card p-3">
                    <p className="text-xs uppercase tracking-wide text-ink/50">{row.label}{row.phase === "summer" ? " · summer camp" : ""}</p>
                    {row.races.map((race) => {
                      const record = raceById.get(race.id);
                      const accent = race.kind === "goal" ? "border-l-crimson" : race.kind === "optional" ? "border-l-turf" : "border-l-gold";
                      const badge = race.kind === "goal" ? "Goal" : race.kind === "optional" ? "Optional" : "Scenario";
                      const badgeClass = race.kind === "goal" ? "bg-crimson text-white" : race.kind === "optional" ? "bg-turf text-white" : "bg-gold text-[#1c1714]";
                      return (
                        <div key={race.id} className={`mt-2 flex gap-3 border-l-4 pl-2 ${accent}`}>
                          <RaceThumb
                            name={race.name}
                            grade={race.grade ?? record?.grade}
                            surface={race.surface ?? record?.surface}
                            bannerId={record?.bannerId}
                            imagesOn={imagesOn}
                            available={raceBanners}
                          />
                          <div className="min-w-0">
                            <p className="font-medium">
                              <span className={`mr-2 inline-block rounded px-1.5 py-0.5 align-middle text-[10px] font-semibold uppercase ${badgeClass}`}>{badge}</span>
                              {race.name}
                            </p>
                            <p className="text-sm text-ink/60">
                              {race.grade ? `${race.grade} · ` : ""}
                              {race.distanceM ? `${race.surface} ${race.distanceM}m` : ""}
                              {race.track ? ` · ${race.track}` : ""}
                            </p>
                            {race.requirement && <p className="text-sm text-ink/75">{race.requirement}</p>}
                            {race.note && <p className="text-sm text-ink/60">{race.note}</p>}
                            {race.zeroEnergyRisk && <p className="text-sm text-crimson">Back-to-back race. Watch your energy.</p>}
                            {race.kind === "optional" && (
                              <button type="button" className="mt-1 text-xs text-crimson underline" onClick={() => update({ disabledRaceIds: toggleId(prefs.disabledRaceIds, race.id) })}>
                                Drop this race
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </li>
                );
              })}
            </ol>
            {prefs.disabledRaceIds.length > 0 && (
              <button type="button" className="mt-3 text-sm text-turf underline" onClick={() => update({ disabledRaceIds: [] })}>
                Restore dropped races
              </button>
            )}
          </section>

          <section className="mt-8 max-w-reading">
            <h2 className="font-display text-2xl">Stat targets</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink/75">{plan.targets.summary}</p>
            <dl className="mt-3 grid grid-cols-5 gap-2 text-center">
              {(["speed", "stamina", "power", "guts", "wit"] as const).map((stat) => (
                <div key={stat} className="rounded-lg border border-line bg-card px-1 py-3">
                  <dt className="text-xs uppercase text-ink/50">{stat}</dt>
                  <dd className="font-display text-2xl">{plan.targets.stats[stat]}</dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}

      <aside className="mt-8 max-w-reading rounded-xl border border-white/10 bg-[#1c1714] px-4 py-4 text-sm leading-relaxed text-[#f4efe6]/85">
        <p>
          Unofficial fan project, not affiliated with or endorsed by Cygames, Inc. Character, card, and race art belongs to Cygames, Inc., and is shown only as small thumbnails. It will be removed on request.
        </p>
      </aside>
    </div>
  );
}
