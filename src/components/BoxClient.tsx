"use client";

import { useMemo, useState } from "react";
import { Thumb } from "@/components/Thumb";
import { toggleId, usePrefs } from "@/lib/prefs";
import type { ImageRecord, SupportCard } from "@/lib/schema";

export function BoxClient({ cards, images }: { cards: SupportCard[]; images: ImageRecord[] }) {
  const [prefs, update] = usePrefs();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const imageById = useMemo(() => new Map(images.filter((image) => image.kind === "support-card").map((image) => [image.entityId, image])), [images]);
  const rows = cards.filter((card) => {
    if (type !== "all" && card.type !== type) return false;
    const hay = `${card.nameEn} ${card.titleEn}`.toLowerCase();
    return !query || hay.includes(query.trim().toLowerCase());
  });

  return (
    <div>
      <h1 className="font-display text-3xl">Cards you own</h1>
      <p className="mt-2 max-w-reading text-sm leading-relaxed text-ink/75">
        A checklist stored in this browser only. On a plan, turn on “Owned cards only” to build the deck from this list. The borrowed-card slot, off by default, can add one card you do not own.
      </p>
      <p className="mt-2 text-sm text-ink/60">{prefs.ownedIds.length} selected</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search cards"
          className="rounded-md border border-line bg-card px-3 py-2"
        />
        <select value={type} onChange={(event) => setType(event.target.value)} className="rounded-md border border-line bg-card px-3 py-2">
          <option value="all">All types</option>
          {["speed", "stamina", "power", "guts", "wit", "friend", "group"].map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
        <button type="button" className="text-sm text-crimson underline" onClick={() => update({ ownedIds: [] })}>
          Clear
        </button>
      </div>
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-card">
        {rows.map((card) => {
          const image = imageById.get(card.id);
          const on = prefs.ownedIds.includes(card.id);
          return (
            <li key={card.id}>
              <label className="flex cursor-pointer items-center gap-3 px-3 py-2">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => update({ ownedIds: toggleId(prefs.ownedIds, card.id) })}
                />
                <Thumb name={card.nameEn} alt={image?.alt ?? card.nameEn} icon={image?.icon} detail={image?.detail} />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{card.nameEn}</span>
                  <span className="block truncate text-sm text-ink/60">{card.titleEn} · {card.rarity} {card.type}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
