"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { CardHover, EffectsButton } from "@/components/CardEffects";
import { Thumb } from "@/components/Thumb";
import { cardsForPicker } from "@/lib/deck-view";
import type { Character, ImageRecord, SupportCard } from "@/lib/schema";

function Dialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-line bg-card text-ink shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 id={titleId} className="font-display text-xl">{title}</h2>
          <button type="button" className="rounded px-2 py-1 text-sm text-ink/70 underline" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function TraineePicker({
  open,
  characters,
  imagesById,
  onClose,
  onSelect,
}: {
  open: boolean;
  characters: Character[];
  imagesById: Map<string, ImageRecord>;
  onClose: () => void;
  onSelect: (characterId: string) => void;
}) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (open) setQuery("");
  }, [open]);
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return characters
      .filter((character) => !needle || `${character.nameEn} ${character.titleEn} ${character.nameJp}`.toLowerCase().includes(needle))
      .sort((a, b) => a.nameEn.localeCompare(b.nameEn) || a.globalRelease.localeCompare(b.globalRelease) || a.cardId - b.cardId);
  }, [characters, query]);
  return (
    <Dialog open={open} title="Choose a trainee" onClose={onClose}>
      <div className="border-b border-line px-4 py-3">
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search trainees"
          className="w-full rounded-md border border-line bg-paper px-3 py-2"
        />
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {rows.map((character) => {
          const image = imagesById.get(character.id);
          const horse = character.nameEn.replace(/ \([^)]*\)$/, "");
          return (
            <li key={character.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-paper"
                onClick={() => onSelect(character.id)}
              >
                <Thumb name={horse} alt="" icon={image?.icon} detail={image?.detail} />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{horse}</span>
                  <span className="block truncate text-sm text-ink/60">
                    {character.titleEn ? `${character.titleEn} · ` : ""}
                    {character.nameJp}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {rows.length === 0 && <p className="px-4 py-6 text-sm text-ink/70">No trainee matches that search.</p>}
    </Dialog>
  );
}

export function CardPicker({
  open,
  slot,
  cards,
  imagesById,
  useOwnedOnly,
  ownedIds,
  takenIds,
  currentId,
  onClose,
  onSelect,
}: {
  open: boolean;
  slot: number | null;
  cards: SupportCard[];
  imagesById: Map<string, ImageRecord>;
  useOwnedOnly: boolean;
  ownedIds: string[];
  takenIds: string[];
  currentId: string | null;
  onClose: () => void;
  onSelect: (cardId: string) => void;
}) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (open) setQuery("");
  }, [open]);
  const borrow = slot === 5;
  const rows = useMemo(() => {
    if (slot === null) return [];
    const needle = query.trim().toLowerCase();
    return cardsForPicker(cards, { slot, useOwnedOnly, ownedIds, takenIds, currentId })
      .filter((card) => !needle || `${card.nameEn} ${card.titleEn}`.toLowerCase().includes(needle))
      .sort((a, b) => a.nameEn.localeCompare(b.nameEn) || a.id.localeCompare(b.id));
  }, [cards, currentId, ownedIds, query, slot, takenIds, useOwnedOnly]);

  return (
    <Dialog open={open} title={borrow ? "Borrow slot" : `Support slot ${(slot ?? 0) + 1}`} onClose={onClose}>
      <div className="border-b border-line px-4 py-3">
        <p className="mb-2 text-sm text-ink/70">
          {borrow
            ? "This slot is always the borrow slot. Owned cards only does not apply here."
            : useOwnedOnly
              ? "Showing cards marked owned in the card box."
              : "Any support card in this dataset."}
        </p>
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search cards"
          className="w-full rounded-md border border-line bg-paper px-3 py-2"
        />
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {rows.map((card) => {
          const image = imagesById.get(card.id);
          const owned = ownedIds.includes(card.id);
          return (
            <li key={card.id}>
              <CardHover card={card} className="flex items-center">
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2 text-left hover:bg-paper"
                  onClick={() => onSelect(card.id)}
                >
                  <Thumb name={card.nameEn} alt="" icon={image?.icon} detail={image?.detail} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{card.nameEn}</span>
                    <span className="block truncate text-sm text-ink/60">
                      {card.rarity} {card.type}
                      {borrow && owned ? " · owned" : ""}
                      {borrow && !owned ? " · not in your box" : ""}
                    </span>
                  </span>
                </button>
                <EffectsButton name={card.nameEn} className="shrink-0 px-3 text-xs" />
              </CardHover>
            </li>
          );
        })}
      </ul>
      {rows.length === 0 && (
        <p className="px-4 py-6 text-sm text-ink/70">
          {useOwnedOnly && !borrow
            ? "No owned cards are left for this slot. Mark cards in the card box, or turn off Owned cards only."
            : "No card matches that search."}
        </p>
      )}
    </Dialog>
  );
}
