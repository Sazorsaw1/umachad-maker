"use client";

import { Thumb } from "@/components/Thumb";
import type { VisibleCard } from "@/lib/deck-view";
import type { Character, ImageRecord, SupportCard } from "@/lib/schema";

const SLOT_COUNT = 6;

function BorrowTag() {
  return (
    <span className="absolute left-1.5 top-1.5 z-10 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
      Borrow
    </span>
  );
}

function EmptySlot({ label, borrow, disabled, onAdd }: { label: string; borrow?: boolean; disabled?: boolean; onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      disabled={disabled}
      className={`relative flex aspect-square w-full flex-col items-center justify-center rounded-xl bg-[#161616] text-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${disabled ? "cursor-not-allowed opacity-50" : "hover:ring-2 hover:ring-white/50"}`}
      aria-label={label}
    >
      {borrow && <BorrowTag />}
      <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full border border-dashed border-white/45 text-xl leading-none text-white/80">
        +
      </span>
      <span className="mt-2 text-xs text-white/80">Add Card</span>
    </button>
  );
}

export function DeckBoard({
  character,
  characterImage,
  slots,
  cardsById,
  imagesById,
  notes,
  recommendOn,
  onToggleRecommend,
  onPickCharacter,
  onAddCard,
  onPin,
  onExclude,
  onRemove,
}: {
  character: Character | null;
  characterImage?: ImageRecord;
  slots: Array<VisibleCard | null>;
  cardsById: Map<string, SupportCard>;
  imagesById: Map<string, ImageRecord>;
  notes: string[];
  recommendOn: boolean;
  onToggleRecommend: () => void;
  onPickCharacter: () => void;
  onAddCard: (index: number) => void;
  onPin: (cardId: string, pinned: boolean) => void;
  onExclude: (cardId: string) => void;
  onRemove: (index: number) => void;
}) {
  const padded = Array.from({ length: SLOT_COUNT }, (_, index) => slots[index] ?? null);
  const filled = padded.filter(Boolean).length;
  const ready = Boolean(character);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-[#2a2a2a] p-4 text-white" aria-labelledby="deck-character">
        <h2 id="deck-character" className="text-sm font-semibold">
          Character
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-3 md:grid-cols-6">
          {character ? (
            <button
              type="button"
              onClick={onPickCharacter}
              className="relative flex aspect-square flex-col overflow-hidden rounded-xl bg-[#161616] text-left ring-white/10 hover:ring-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              aria-label={`${character.nameEn}, selected trainee. Choose a different trainee.`}
            >
              <span className="relative min-h-0 flex-1">
                <Thumb
                  name={character.nameEn}
                  alt=""
                  icon={characterImage?.icon}
                  detail={characterImage?.detail}
                  fill
                />
              </span>
              <span className="truncate px-1.5 py-1.5 text-center text-[11px] font-medium">{character.nameEn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPickCharacter}
              className="flex aspect-square flex-col items-center justify-center rounded-xl bg-[#161616] text-center hover:ring-2 hover:ring-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full border border-dashed border-white/45 text-xl text-white/80">+</span>
              <span className="mt-2 text-xs text-white/80">Choose trainee</span>
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl bg-[#2a2a2a] p-4 text-white" aria-labelledby="deck-supports">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="deck-supports" className="text-sm font-semibold">
            Support Cards ({filled}/6)
          </h2>
          <button
            type="button"
            disabled={!ready}
            aria-pressed={ready && recommendOn}
            onClick={onToggleRecommend}
            className={
              ready
                ? recommendOn
                  ? "rounded-md bg-[#8e1e2d] px-3 py-2 text-sm font-medium text-[#fffaf3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  : "rounded-md bg-[#f4efe6] px-3 py-2 text-sm font-medium text-[#1c1714] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                : "cursor-not-allowed rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white/40"
            }
          >
            Deck recommendation
            <span className="ml-2 text-xs uppercase tracking-wide opacity-80">{!ready ? "Off" : recommendOn ? "On" : "Off"}</span>
          </button>
        </div>
        <ol className="mt-3 grid grid-cols-3 gap-3 md:grid-cols-6">
          {padded.map((slot, index) => {
            const borrow = index === SLOT_COUNT - 1;
            if (!slot) {
              return (
                <li key={`empty-${index}`}>
                  <EmptySlot
                    label={
                      ready
                        ? borrow
                          ? "Borrow slot, empty. Add card."
                          : `Support slot ${index + 1}, empty. Add card.`
                        : "Choose a trainee before adding cards."
                    }
                    borrow={borrow}
                    disabled={!ready}
                    onAdd={() => onAddCard(index)}
                  />
                </li>
              );
            }
            const card = cardsById.get(slot.cardId);
            const image = imagesById.get(slot.cardId);
            if (!card) {
              return (
                <li key={`missing-${index}`}>
                  <EmptySlot
                    label={borrow ? "Borrow slot, empty. Add card." : `Support slot ${index + 1}, empty. Add card.`}
                    borrow={borrow}
                    disabled={!ready}
                    onAdd={() => onAddCard(index)}
                  />
                </li>
              );
            }
            return (
              <li key={`${slot.source}-${slot.cardId}-${index}`}>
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
                    <p className="truncate text-[10px] text-white/70">
                      {card.rarity} {card.type}
                      {slot.pinned ? " · pinned" : ""}
                      {slot.source === "manual" ? " · added" : ""}
                    </p>
                    <div className="mt-0.5 flex flex-wrap gap-x-2 text-[10px]">
                      <button
                        type="button"
                        className="underline decoration-white/40 underline-offset-2"
                        onClick={() => onAddCard(index)}
                      >
                        Replace
                      </button>
                      {slot.source === "recommended" ? (
                        <>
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
                        </>
                      ) : (
                        <button
                          type="button"
                          className="underline decoration-white/40 underline-offset-2"
                          aria-label={`Remove ${card.nameEn}`}
                          onClick={() => onRemove(index)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
        {notes.length > 0 && (
          <div className="mt-3 space-y-1 text-sm text-white/80">
            {notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
