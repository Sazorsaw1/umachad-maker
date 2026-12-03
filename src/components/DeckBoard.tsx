"use client";

import Link from "next/link";
import { Thumb } from "@/components/Thumb";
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
            aria-label={`${character.nameEn}, selected trainee. Choose a different trainee.`}
          >
            <span className="relative min-h-0 flex-1">
              <Thumb
                name={character.nameEn}
                alt={characterImage?.alt ?? character.nameEn}
                icon={characterImage?.icon}
                detail={characterImage?.detail}
                fill
              />
            </span>
            <span className="truncate px-1.5 py-1.5 text-center text-[11px] font-medium">{character.nameEn}</span>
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
            return (
              <li key={slot.cardId}>
                <article
                  className="relative flex aspect-square flex-col overflow-hidden rounded-xl bg-[#161616]"
                  aria-label={
                    borrow
                      ? `Borrow slot, ${card.nameEn}. ${slot.reason}`
                      : `${card.nameEn}, slot ${index + 1}. ${slot.reason}`
                  }
                >
                  {borrow && <BorrowTag />}
                  <span className="relative min-h-0 flex-1">
                    <Thumb name={card.nameEn} alt="" icon={image?.icon} detail={image?.detail} fill />
                  </span>
                  <div className="px-1.5 py-1">
                    <p className="truncate text-[11px] font-medium leading-tight">{card.nameEn}</p>
                    <p className="truncate text-[10px] text-white/55">
                      {card.rarity} {card.type}
                      {slot.pinned ? " · pinned" : ""}
                    </p>
                    <div className="mt-0.5 flex gap-2 text-[10px]">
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
    </div>
  );
}
