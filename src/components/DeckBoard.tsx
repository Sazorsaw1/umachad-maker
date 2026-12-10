"use client";

import Link from "next/link";
import { useState } from "react";
import { CardPicker } from "@/components/CardPicker";
import { Thumb } from "@/components/Thumb";
import type { DeckSlot } from "@/lib/deck-slots";
import type { Character, ImageRecord, SupportCard } from "@/lib/schema";

const SLOT_COUNT = 6;

function BorrowTag() {
  return (
    <span className="absolute left-1.5 top-1.5 z-10 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
      Borrow
    </span>
  );
}

export function DeckBoard({
  scenarioId,
  character,
  characterImage,
  slots,
  cardsById,
  imagesById,
  cards,
  ownedOnly,
  ownedIds,
  recommendOn,
  note,
  onRecommend,
  onManual,
}: {
  scenarioId: string;
  character: Character | null;
  characterImage?: ImageRecord;
  slots: DeckSlot[];
  cardsById: Map<string, SupportCard>;
  imagesById: Map<string, ImageRecord>;
  cards: SupportCard[];
  ownedOnly: boolean;
  ownedIds: string[];
  recommendOn: boolean;
  note: string | null;
  onRecommend: () => void;
  onManual: (index: number, cardId: string | null) => void;
}) {
  const [picker, setPicker] = useState<number | null>(null);
  const filled = slots.filter(Boolean).length;
  const padded = Array.from({ length: SLOT_COUNT }, (_, index) => slots[index] ?? null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl">Deck</h2>
        <button
          type="button"
          disabled={!character}
          aria-pressed={recommendOn}
          onClick={onRecommend}
          className={`rounded-md px-3 py-2 text-sm font-medium ${
            !character
              ? "cursor-not-allowed bg-line text-ink/40"
              : recommendOn
                ? "bg-turf text-white"
                : "bg-crimson text-white"
          }`}
        >
          Deck recommendation
        </button>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#2a2a2a] p-4 text-white" aria-labelledby="deck-character">
        <h3 id="deck-character" className="text-sm font-semibold">Character</h3>
        <div className="mt-3 grid grid-cols-3 gap-3 md:grid-cols-6">
          {character ? (
            <Link
              href={`/scenario/${scenarioId}`}
              className="relative flex aspect-square flex-col overflow-hidden rounded-xl bg-[#161616] hover:ring-2 hover:ring-white/30"
              aria-label={`${character.nameEn}, selected trainee. Choose a different trainee.`}
            >
              <span className="relative min-h-0 flex-1">
                <Thumb name={character.nameEn} alt="" icon={characterImage?.icon} detail={characterImage?.detail} fill />
              </span>
              <span className="truncate px-1.5 py-1.5 text-center text-[11px] font-medium">{character.nameEn}</span>
            </Link>
          ) : (
            <Link
              href={`/scenario/${scenarioId}`}
              className="flex aspect-square flex-col items-center justify-center rounded-xl bg-[#161616] text-center hover:ring-2 hover:ring-white/30"
            >
              <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full border border-dashed border-white/45 text-xl text-white/80">+</span>
              <span className="mt-2 text-xs text-white/70">Select Character</span>
            </Link>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#2a2a2a] p-4 text-white" aria-labelledby="deck-supports">
        <h3 id="deck-supports" className="text-sm font-semibold">Support Cards ({filled}/6)</h3>
        {note && <p className="mt-2 text-sm text-white/75">{note}</p>}
        <ol className="mt-3 grid grid-cols-3 gap-3 md:grid-cols-6">
          {padded.map((slot, index) => {
            const borrow = index === SLOT_COUNT - 1;
            const card = slot ? cardsById.get(slot.cardId) : undefined;
            const image = slot ? imagesById.get(slot.cardId) : undefined;
            if (!card) {
              return (
                <li key={`empty-${index}`}>
                  <button
                    type="button"
                    className="relative flex aspect-square w-full flex-col items-center justify-center rounded-xl bg-[#161616] text-center hover:ring-2 hover:ring-white/30"
                    aria-label={borrow ? "Add a card to the borrow slot" : `Add a card to slot ${index + 1}`}
                    onClick={() => setPicker(index)}
                  >
                    {borrow && <BorrowTag />}
                    <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full border border-dashed border-white/45 text-xl leading-none text-white/80">+</span>
                    <span className="mt-2 text-xs text-white/70">Add Card</span>
                  </button>
                </li>
              );
            }
            return (
              <li key={`${slot!.source}-${card.id}-${index}`}>
                <article className="relative flex aspect-square flex-col overflow-hidden rounded-xl bg-[#161616]">
                  {borrow && <BorrowTag />}
                  <span className="relative min-h-0 flex-1">
                    <Thumb name={card.nameEn} alt="" icon={image?.icon} detail={image?.detail} fill />
                  </span>
                  <div className="px-1.5 py-1">
                    <p className="truncate text-[11px] font-medium leading-tight">{card.nameEn}</p>
                    <p className="truncate text-[10px] text-white/55">{card.rarity} {card.type}{slot!.source === "manual" ? " · yours" : ""}</p>
                    <button
                      type="button"
                      className="text-[10px] underline decoration-white/40 underline-offset-2"
                      onClick={() => setPicker(index)}
                    >
                      Replace
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </section>

      {picker !== null && (
        <CardPicker
          slotIndex={picker}
          borrow={picker === SLOT_COUNT - 1}
          cards={cards}
          imagesById={imagesById}
          ownedOnly={ownedOnly}
          ownedIds={ownedIds}
          usedIds={padded.flatMap((slot, index) => (slot && index !== picker ? [slot.cardId] : []))}
          onChoose={(cardId) => {
            onManual(picker, cardId);
            setPicker(null);
          }}
          onClear={() => {
            onManual(picker, null);
            setPicker(null);
          }}
          onClose={() => setPicker(null)}
        />
      )}
    </div>
  );
}
