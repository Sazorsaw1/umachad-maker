"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DeckBoard } from "@/components/DeckBoard";
import { CardPicker, TraineePicker } from "@/components/Pickers";
import { RaceSchedule } from "@/components/RaceSchedule";
import { setImagesEnabled, useImagesEnabled } from "@/components/Thumb";
import { dataset } from "@/lib/dataset";
import { useDeckState } from "@/lib/deck-state";
import { emptyManual, normalizeManual, visibleDeck } from "@/lib/deck-view";
import { STYLE_LABEL } from "@/lib/grades";
import { planCareer } from "@/lib/plan";
import { toggleId, usePrefs } from "@/lib/prefs";
import type { Grade } from "@/lib/schema";

const THRESHOLDS: Grade[] = ["S", "A", "B", "C", "D", "E", "F", "G"];

export function PlanClient({ characterId, scenarioId }: { characterId: string; scenarioId: string }) {
  const router = useRouter();
  const [prefs, update, ready] = usePrefs();
  const imagesOn = useImagesEnabled();
  const character = dataset.characters.find((item) => item.id === characterId) ?? null;
  const scenario = dataset.scenarios.find((item) => item.id === scenarioId) ?? null;
  const deckKey = character && scenario ? `${scenario.id}:${character.id}` : null;
  const [savedDeck, updateDeck] = useDeckState(deckKey);
  const [traineeOpen, setTraineeOpen] = useState(false);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);

  const imageById = useMemo(() => new Map(dataset.images.map((image) => [image.entityId, image])), []);
  const cardById = useMemo(() => new Map(dataset.supportCards.map((card) => [card.id, card])), []);
  const raceImageById = useMemo(
    () => new Map(dataset.images.filter((image) => image.kind === "race").map((image) => [image.entityId, image])),
    [],
  );

  const plan = useMemo(() => {
    if (!character || !scenario) return null;
    return planCareer({
      characterId: character.id,
      scenarioId: scenario.id,
      ownedIds: prefs.ownedIds,
      useOwnedOnly: prefs.useOwnedOnly,
      allowBorrow: prefs.allowBorrow,
      pinnedIds: prefs.pinnedIds,
      excludedIds: prefs.excludedIds,
      disabledRaceIds: prefs.disabledRaceIds,
      aptitudeThreshold: prefs.aptitudeThreshold,
      branchChoices: prefs.branchChoices,
    });
  }, [character, scenario, prefs]);

  const deck = useMemo(
    () =>
      visibleDeck({
        recommend: Boolean(character) && savedDeck.recommend,
        manual: character ? savedDeck.manual : emptyManual(),
        recommended: plan?.deck ?? null,
        useOwnedOnly: prefs.useOwnedOnly,
        ownedIds: prefs.ownedIds,
        excludedIds: prefs.excludedIds,
        pinnedIds: prefs.pinnedIds,
      }),
    [character, plan, prefs.excludedIds, prefs.ownedIds, prefs.pinnedIds, prefs.useOwnedOnly, savedDeck],
  );

  if (!scenario) {
    return (
      <p>
        Choose a scenario from the <Link className="text-turf underline" href="/">list</Link>, then a trainee.
      </p>
    );
  }

  const takenIds = deck.slots.flatMap((slot) => (slot ? [slot.cardId] : []));
  const currentId = pickerSlot === null ? null : deck.slots[pickerSlot]?.cardId ?? null;

  return (
    <div>
      <p className="text-sm text-ink/60">
        <Link href={`/scenario/${scenario.id}`} className="text-turf underline-offset-4 hover:underline">{scenario.nameEn}</Link>
        {" · "}
        {character ? character.nameEn : "Choose a trainee"}
      </p>
      <h1 className="mt-1 font-display text-3xl leading-tight">Career plan</h1>
      <p className="mt-2 text-sm text-ink/70">
        {character ? `${STYLE_LABEL[character.defaultStyle]} · ` : ""}
        dataset {dataset.version} ({dataset.updated}) · rules {dataset.rules.version}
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
        <p className="mt-2 text-ink/70">
          Deck recommendation fills a meta deck for the selected trainee. Turn it off to clear those cards. Cards you add stay.
          Slot 6 is always Borrow. Owned cards only limits the picker and the recommendation, and it does not apply to Borrow.
          Borrow one card fills that slot only while the recommendation is on.
        </p>
      </section>

      <div className="mt-8">
        <DeckBoard
          character={character}
          characterImage={character ? imageById.get(character.id) : undefined}
          slots={deck.slots}
          cardsById={cardById}
          imagesById={imageById}
          notes={deck.notes}
          recommendOn={savedDeck.recommend}
          onToggleRecommend={() => updateDeck((current) => ({ ...current, recommend: !current.recommend }))}
          onPickCharacter={() => setTraineeOpen(true)}
          onAddCard={(index) => setPickerSlot(index)}
          onPin={(cardId, pinned) =>
            update({
              pinnedIds: pinned ? prefs.pinnedIds.filter((id) => id !== cardId) : toggleId(prefs.pinnedIds, cardId),
              excludedIds: prefs.excludedIds.filter((id) => id !== cardId),
            })
          }
          onExclude={(cardId) => {
            update({
              excludedIds: toggleId(prefs.excludedIds, cardId),
              pinnedIds: prefs.pinnedIds.filter((id) => id !== cardId),
            });
            updateDeck((current) => ({
              ...current,
              manual: normalizeManual(current.manual).map((id) => (id === cardId ? null : id)),
            }));
          }}
          onRemove={(index) =>
            updateDeck((current) => {
              const manual = normalizeManual(current.manual);
              manual[index] = null;
              return { ...current, manual };
            })
          }
        />
      </div>

      {plan ? (
        <>
          <RaceSchedule
            schedule={plan.schedule}
            imagesById={raceImageById}
            disabledCount={prefs.disabledRaceIds.length}
            onBranch={(goalId, raceId) => update({ branchChoices: { ...prefs.branchChoices, [goalId]: raceId } })}
            onDrop={(raceId) => update({ disabledRaceIds: toggleId(prefs.disabledRaceIds, raceId) })}
            onRestore={() => update({ disabledRaceIds: [] })}
          />
          <section className="mt-8 max-w-reading">
            <h2 className="font-display text-2xl">Stat targets</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink/75">{plan.targets.summary}</p>
            <dl className="mt-3 grid grid-cols-5 gap-2 text-center">
              {(["speed", "stamina", "power", "guts", "wit"] as const).map((stat) => (
                <div key={stat} className="rounded-lg border border-line bg-card px-1 py-3">
                  <dt className="text-xs uppercase text-ink/60">{stat}</dt>
                  <dd className="font-display text-2xl">{plan.targets.stats[stat]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs text-ink/60">
              Longest planned race {plan.targets.meters}m ({plan.targets.distance}). Scenario caps are ceilings, not the target.
              {plan.targets.capped.length > 0 ? ` Capped by the scenario: ${plan.targets.capped.join(", ")}.` : ""}
            </p>
          </section>
        </>
      ) : (
        <section className="mt-8 max-w-reading">
          <h2 className="font-display text-2xl">Race schedule</h2>
          <p className="mt-1 text-sm text-ink/70">Choose a trainee to place career goals and optional races.</p>
        </section>
      )}

      <aside className="mt-8 max-w-reading rounded-xl bg-chrome px-4 py-4 text-sm leading-relaxed text-on-chrome/90">
        <p>
          Unofficial fan project, not affiliated with or endorsed by Cygames, Inc. Character, card, and race art is the property of Cygames, Inc., shown here only as small thumbnails for identification, and will be removed on request.
        </p>
        <p className="mt-2">These recommendations are heuristics from rule config {dataset.rules.version}. They are guidelines, not a guarantee.</p>
      </aside>

      <TraineePicker
        open={traineeOpen}
        characters={dataset.characters}
        imagesById={imageById}
        onClose={() => setTraineeOpen(false)}
        onSelect={(id) => {
          setTraineeOpen(false);
          router.push(`/plan?scenario=${scenario.id}&character=${id}`);
        }}
      />
      <CardPicker
        open={pickerSlot !== null}
        slot={pickerSlot}
        cards={dataset.supportCards}
        imagesById={imageById}
        useOwnedOnly={prefs.useOwnedOnly}
        ownedIds={prefs.ownedIds}
        takenIds={takenIds}
        currentId={currentId}
        onClose={() => setPickerSlot(null)}
        onSelect={(cardId) => {
          if (pickerSlot === null) return;
          const index = pickerSlot;
          updateDeck((current) => {
            const manual = normalizeManual(current.manual);
            for (let slot = 0; slot < manual.length; slot += 1) {
              if (manual[slot] === cardId) manual[slot] = null;
            }
            manual[index] = cardId;
            return { ...current, manual };
          });
          if (prefs.excludedIds.includes(cardId)) {
            update({ excludedIds: prefs.excludedIds.filter((id) => id !== cardId) });
          }
          setPickerSlot(null);
        }}
      />
    </div>
  );
}
