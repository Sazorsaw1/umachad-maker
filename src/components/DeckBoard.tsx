"use client";

import Link from "next/link";
import { CardHover, EffectsButton } from "@/components/CardEffects";
import { Thumb } from "@/components/Thumb";
import { deckEffectRows, deckTypeCounts } from "@/lib/effects";
import type { DeckCard } from "@/lib/recommend/deck";
import type { Character, ImageRecord, SupportCard } from "@/lib/schema";

const SLOT_COUNT = 6;

function EmptySlot({ label, borrow }: { label: string; borrow?: boolean }) {
  return (
    <div
      className="relative flex aspect-square flex-col items-center justify-center rounded-xl bg-[#161616] text-center"
      role="group"
      aria-label={borrow ? "Borrow slot, empty" : label}
    >
      {borrow && <BorrowTag />}
      <span
        aria-hidden
        className="grid h-11 w-11 place-items-center rounded-full border border-dashed border-white/45 text-xl leading-none text-white/80"
      >
        +
      </span>
      <span className="mt-2 text-xs text-white/70">Add Card</span>
    </div>
  );
}

function BorrowTag() {
  return (
    <span className="absolute left-1.5 top-1.5 z-10 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
      Borrow
    </span>
  );
}

export function DeckBoard({
  character,
  characterImage,
  slots,
  cardsById,
  imagesById,
  notes,
  onPin,
  onExclude,
}: {
  character: Character;
  characterImage?: ImageRecord;
  slots: Array<DeckCard | null>;
  cardsById: Map<string, SupportCard>;
  imagesById: Map<string, ImageRecord>;
  notes: string[];
  onPin: (cardId: string, pinned: boolean) => void;
  onExclude: (cardId: string) => void;
}) {
  const filled = slots.filter(Boolean).length;
  const padded = Array.from({ length: SLOT_COUNT }, (_, index) => slots[index] ?? null);
  const horse = character.nameEn.replace(/ \([^)]*\)$/, "");

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-[#2a2a2a] p-4 text-white" aria-labelledby="deck-character">
        <h2 id="deck-character" className="text-sm font-semibold">
          Character
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-3 md:grid-cols-6">
          <Link
            href="/"
            className="relative flex aspect-square flex-col overflow-hidden rounded-xl bg-[#161616] ring-white/10 hover:ring-2"
            aria-label={`${horse}, ${character.titleEn || "selected trainee"}. Choose a different trainee.`}
          >
            <span className="relative min-h-0 flex-1">
              <Thumb
                name={horse}
                alt={characterImage?.alt ?? character.nameEn}
                icon={characterImage?.icon}
                detail={characterImage?.detail}
                fill
              />
            </span>
            <span className="truncate px-1.5 pt-1.5 text-center text-[11px] font-medium">{horse}</span>
            {character.titleEn ? (
              <span className="truncate px-1.5 pb-1.5 text-center text-[10px] text-white/60">{character.titleEn}</span>
            ) : (
              <span className="pb-1.5" />
            )}
          </Link>
        </div>
      </section>

      <section className="rounded-2xl bg-[#2a2a2a] p-4 text-white" aria-labelledby="deck-supports">
        <h2 id="deck-supports" className="text-sm font-semibold">
          Support Cards ({filled}/6)
        </h2>
        <ol className="mt-3 grid grid-cols-3 gap-3 md:grid-cols-6">
          {padded.map((slot, index) => {
            const borrow = index === SLOT_COUNT - 1;
            if (!slot) {
              return (
                <li key={`empty-${index}`}>
                  <EmptySlot label={`Support slot ${index + 1}, empty`} borrow={borrow} />
                </li>
              );
            }
            const card = cardsById.get(slot.cardId);
            const image = imagesById.get(slot.cardId);
            if (!card) {
              return (
                <li key={`missing-${index}`}>
                  <EmptySlot label={`Support slot ${index + 1}, empty`} borrow={borrow} />
                </li>
              );
            }
            const horse = card.nameEn.replace(/ \([^)]*\)$/, "");
            return (
              <li key={slot.cardId} className="min-w-0">
                <CardHover card={card} className="h-full">
                  <article
                    className="relative flex flex-col overflow-hidden rounded-xl bg-[#161616]"
                    aria-label={
                      borrow
                        ? `Borrow slot, ${card.nameEn}. ${slot.reason}`
                        : `${card.nameEn}, slot ${index + 1}. ${slot.reason}`
                    }
                  >
                    <span className="relative aspect-square">
                      {borrow && <BorrowTag />}
                      <Thumb name={horse} alt="" icon={image?.icon} detail={image?.detail} fill />
                    </span>
                    <div className="px-1.5 py-1">
                      <p className="truncate text-[11px] font-medium leading-tight">{horse}</p>
                      <p className="truncate text-[10px] text-white/55">
                        {card.rarity} {card.type}
                        {slot.pinned ? " · pinned" : ""}
                      </p>
                      <div className="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px]">
                        <EffectsButton name={card.nameEn} />
                        <button
                          type="button"
                          className="underline decoration-white/40 underline-offset-2"
                          aria-label={slot.pinned ? `Unpin ${card.nameEn}` : `Pin ${card.nameEn}`}
                          onClick={() => onPin(slot.cardId, slot.pinned)}
                        >
                          {slot.pinned ? "Unpin" : "Pin"}
                        </button>
                        <button
                          type="button"
                          className="underline decoration-white/40 underline-offset-2"
                          aria-label={`Exclude ${card.nameEn}`}
                          onClick={() => onExclude(slot.cardId)}
                        >
                          Exclude
                        </button>
                      </div>
                    </div>
                  </article>
                </CardHover>
              </li>
            );
          })}
        </ol>
        {notes.length > 0 && (
          <div className="mt-3 space-y-1 text-sm text-white/75">
            {notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        )}
      </section>
      <DeckBuffs slots={padded} cardsById={cardsById} />
    </div>
  );
}

function DeckBuffs({
  slots,
  cardsById,
}: {
  slots: Array<DeckCard | null>;
  cardsById: Map<string, SupportCard>;
}) {
  const cards = slots
    .map((slot) => (slot ? cardsById.get(slot.cardId) : undefined))
    .filter((card): card is SupportCard => Boolean(card));
  const rows = deckEffectRows(cards);
  const types = deckTypeCounts(cards);
  return (
    <section className="rounded-2xl border border-line bg-card p-4 text-ink" aria-labelledby="deck-buffs">
      <h2 id="deck-buffs" className="font-display text-xl">
        Deck buffs
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-ink/70">
        Totals from every filled slot, including the borrow slot, at each card&apos;s max limit break. A value the card does not have is n/a and is left out of the sum.
      </p>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm">
        <li className="rounded-full border border-line bg-paper px-2.5 py-1">{cards.length} cards</li>
        {types.map((row) => (
          <li key={row.type} className="rounded-full border border-line bg-paper px-2.5 py-1">
            {row.label} {row.count}
          </li>
        ))}
      </ul>
      <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1 text-sm min-[420px]:grid-cols-2">
        {rows.map((row) => (
          <div key={row.key} className="flex items-baseline justify-between gap-3 border-b border-line/70 py-1">
            <dt className="text-ink/70">{row.label}</dt>
            <dd className="tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
