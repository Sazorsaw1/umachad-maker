"use client";

import { useMemo, useState } from "react";
import { Thumb } from "@/components/Thumb";
import type { ImageRecord, SupportCard } from "@/lib/schema";

export function CardPicker({
  slotIndex,
  borrow,
  cards,
  imagesById,
  ownedOnly,
  ownedIds,
  usedIds,
  onChoose,
  onClear,
  onClose,
}: {
  slotIndex: number;
  borrow: boolean;
  cards: SupportCard[];
  imagesById: Map<string, ImageRecord>;
  ownedOnly: boolean;
  ownedIds: string[];
  usedIds: string[];
  onChoose: (cardId: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const owned = useMemo(() => new Set(ownedIds), [ownedIds]);
  const used = useMemo(() => new Set(usedIds), [usedIds]);
  const rows = cards.filter((card) => {
    if (used.has(card.id)) return false;
    if (!borrow && ownedOnly && !owned.has(card.id)) return false;
    if (type !== "all" && card.type !== type) return false;
    const hay = `${card.nameEn} ${card.titleEn}`.toLowerCase();
    return !query || hay.includes(query.trim().toLowerCase());
  });

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 p-3 sm:items-center" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-picker-title"
        className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-2xl border border-line bg-card text-ink shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="border-b border-line px-4 py-3">
          <h2 id="card-picker-title" className="font-medium">
            {borrow ? "Borrow slot" : `Slot ${slotIndex + 1}`}
          </h2>
          <p className="text-sm text-ink/70">
            {borrow
              ? "Borrowed cards are not limited to your box."
              : ownedOnly
                ? "Showing cards you marked as owned."
                : "Any card in the dataset."}
          </p>
          <div className="mt-3 flex gap-2">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm"
            />
            <select value={type} onChange={(event) => setType(event.target.value)} className="rounded-md border border-line bg-paper px-2 py-2 text-sm">
              <option value="all">All</option>
              {["speed", "stamina", "power", "guts", "wit", "friend", "group"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {rows.map((card) => {
            const image = imagesById.get(card.id);
            return (
              <li key={card.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-paper"
                  onClick={() => onChoose(card.id)}
                >
                  <Thumb name={card.nameEn} alt="" icon={image?.icon} detail={image?.detail} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{card.nameEn}</span>
                    <span className="block truncate text-sm text-ink/60">{card.titleEn} · {card.rarity} {card.type}</span>
                  </span>
                </button>
              </li>
            );
          })}
          {rows.length === 0 && <li className="px-4 py-6 text-sm text-ink/70">No cards match. If you are filtering to owned cards, check some in the card box.</li>}
        </ul>
        <div className="flex justify-between border-t border-line px-4 py-3 text-sm">
          <button type="button" className="text-crimson underline" onClick={onClear}>Clear slot</button>
          <button type="button" className="underline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
