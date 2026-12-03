"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Thumb, setImagesEnabled, useImagesEnabled } from "@/components/Thumb";
import { dataset } from "@/lib/dataset";
import { STYLE_LABEL } from "@/lib/grades";
import { planCareer } from "@/lib/plan";
import { toggleId, usePrefs } from "@/lib/prefs";
import type { Grade } from "@/lib/schema";

const THRESHOLDS: Grade[] = ["S", "A", "B", "C", "D", "E", "F", "G"];

export function PlanClient({ characterId, scenarioId }: { characterId: string; scenarioId: string }) {
  const [prefs, update, ready] = usePrefs();
  const imagesOn = useImagesEnabled();
  const character = dataset.characters.find((item) => item.id === characterId);
  const scenario = dataset.scenarios.find((item) => item.id === scenarioId);
  const imageById = useMemo(() => new Map(dataset.images.map((image) => [image.entityId, image])), []);
  const cardById = useMemo(() => new Map(dataset.supportCards.map((card) => [card.id, card])), []);

  const plan = useMemo(() => {
    if (!character || !scenario) return null;
    return planCareer({
      characterId,
      scenarioId,
      ownedIds: prefs.ownedIds,
      useOwnedOnly: prefs.useOwnedOnly,
      allowBorrow: prefs.allowBorrow,
      pinnedIds: prefs.pinnedIds,
      excludedIds: prefs.excludedIds,
      disabledRaceIds: prefs.disabledRaceIds,
      aptitudeThreshold: prefs.aptitudeThreshold,
      branchChoices: prefs.branchChoices,
    });
  }, [character, scenario, characterId, scenarioId, prefs]);

  if (!character || !scenario || !plan) {
    return (
      <p>
        Choose a trainee and a scenario from the <Link className="text-turf underline" href="/">list</Link>.
      </p>
    );
  }

  return (
    <div className="max-w-reading">
      <p className="text-sm text-ink/60">
        <Link href={`/trainee/${character.id}`} className="text-turf underline-offset-4 hover:underline">{character.nameEn}</Link>
        {" · "}{scenario.nameEn}
      </p>
      <h1 className="mt-1 font-display text-3xl leading-tight">Career plan</h1>
      <p className="mt-2 text-sm text-ink/70">
        {STYLE_LABEL[character.defaultStyle]} · dataset {plan.datasetVersion} ({plan.datasetUpdated}) · rules {plan.ruleVersion}
        {!ready && " · loading saved options…"}
      </p>

      <section className="mt-4 rounded-xl border border-line bg-card p-4 text-sm">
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
          <Link href="/box" className="text-turf underline">Edit card box ({prefs.ownedIds.length})</Link>
        </div>
        <p className="mt-2 text-ink/60">Borrow stays off unless you check it, and it only adds a card when the owned filter is on. Pins and exclusions update the plan immediately.</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl">Support deck</h2>
        {plan.deck.notes.map((note) => <p key={note} className="mt-2 text-sm text-crimson">{note}</p>)}
        {plan.deck.cards.length === 0 && <p className="mt-2 text-sm">No cards matched. Add cards to your box or turn the owned filter off.</p>}
        <ol className="mt-3 space-y-2">
          {plan.deck.cards.map((row, index) => {
            const card = cardById.get(row.cardId);
            if (!card) return null;
            const image = imageById.get(card.id);
            return (
              <li key={card.id} className="flex gap-3 rounded-xl border border-line bg-card p-3">
                <span className="w-5 pt-1 text-sm text-ink/40">{index + 1}</span>
                <Thumb name={card.nameEn} alt={image?.alt ?? card.nameEn} icon={image?.icon} detail={image?.detail} eager={index < 2} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {card.nameEn} <span className="font-normal text-ink/60">{card.titleEn}</span>
                  </p>
                  <p className="text-xs uppercase tracking-wide text-ink/50">
                    {card.rarity} {card.type} · score {row.score}
                    {row.borrowed ? " · borrowed" : ""}
                    {row.pinned ? " · pinned" : ""}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">{row.reason}</p>
                  <div className="mt-2 flex gap-3 text-xs">
                    <button type="button" className="text-turf underline" onClick={() => update({ pinnedIds: toggleId(prefs.pinnedIds, card.id), excludedIds: prefs.excludedIds.filter((id) => id !== card.id) })}>
                      {row.pinned ? "Unpin" : "Pin"}
                    </button>
                    <button type="button" className="text-crimson underline" onClick={() => update({ excludedIds: toggleId(prefs.excludedIds, card.id), pinnedIds: prefs.pinnedIds.filter((id) => id !== card.id) })}>
                      Exclude
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl">Race schedule</h2>
        <p className="mt-1 text-sm text-ink/70">Required goals stay on the calendar. Optional races are suggestions you can drop. Empty stretches are training and rest.</p>
        {plan.schedule.notes.map((note) => <p key={note} className="mt-2 text-sm text-ink/80">{note}</p>)}
        {plan.schedule.goals.filter((goal) => (goal.alternatives?.length ?? 0) > 1).map((goal) => (
          <label key={goal.id} className="mt-3 block text-sm">
            Branch · {goal.requirement}
            <select
              className="mt-1 block w-full rounded border border-line bg-card px-2 py-2"
              value={goal.chosenRaceId ?? ""}
              onChange={(event) => update({ branchChoices: { ...prefs.branchChoices, [goal.id]: event.target.value } })}
            >
              {(goal.alternatives ?? []).map((alt) => {
                const race = dataset.races.find((item) => item.id === alt.raceId);
                return <option key={alt.raceId} value={alt.raceId}>{race?.name ?? alt.raceId}</option>;
              })}
            </select>
          </label>
        ))}
        {plan.schedule.warnings.map((warning) => (
          <p key={warning.id} className={`mt-3 rounded-md px-3 py-2 text-sm ${warning.severity === "strong" ? "bg-crimson/10 text-crimson" : "bg-gold/15 text-ink"}`}>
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
                {row.races.map((race) => (
                  <div key={race.id} className="mt-2">
                    <p className="font-medium">
                      {race.name}{" "}
                      <span className="text-sm font-normal text-ink/55">
                        {race.kind === "goal" ? "Required" : race.kind === "optional" ? "Optional" : race.kind === "ending" ? "Ending" : "Scenario"}
                        {race.grade ? ` · ${race.grade}` : ""}
                        {race.distanceM ? ` · ${race.surface} ${race.distanceM}m` : ""}
                        {race.track ? ` · ${race.track}` : ""}
                      </span>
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
                ))}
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

      <section className="mt-8">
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
        <p className="mt-2 text-xs text-ink/50">
          Longest planned race {plan.targets.meters}m ({plan.targets.distance}). Scenario caps are ceilings, not the target.
          {plan.targets.capped.length > 0 ? ` Capped by the scenario: ${plan.targets.capped.join(", ")}.` : ""}
        </p>
      </section>

      <aside className="mt-8 rounded-xl border border-ink/15 bg-ink px-4 py-4 text-sm leading-relaxed text-paper/85">
        <p>
          Unofficial fan project, not affiliated with or endorsed by Cygames, Inc. Character and card art is the property of Cygames, Inc., shown here only as small thumbnails for identification, and will be removed on request.
        </p>
        <p className="mt-2">These recommendations are heuristics from rule config {plan.ruleVersion}. They are guidelines, not a guarantee.</p>
      </aside>
    </div>
  );
}
