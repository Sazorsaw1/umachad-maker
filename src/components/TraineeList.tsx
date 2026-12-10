"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GradeLetter } from "@/components/Grades";
import { Thumb } from "@/components/Thumb";
import { DISTANCE_LABEL, STYLE_LABEL } from "@/lib/grades";
import type { Character, DistanceClass, ImageRecord, Style } from "@/lib/schema";

const DISTANCES: DistanceClass[] = ["sprint", "mile", "medium", "long"];
const STYLES: Style[] = ["front", "pace", "late", "end"];

export function TraineeList({
  characters,
  images,
  version,
  updated,
  scenarioId,
}: {
  characters: Character[];
  images: ImageRecord[];
  version: string;
  updated: string;
  scenarioId: string;
}) {
  const [query, setQuery] = useState("");
  const [distance, setDistance] = useState<DistanceClass | "any">("any");
  const [style, setStyle] = useState<Style | "any">("any");
  const imageById = useMemo(() => new Map(images.map((image) => [image.entityId, image])), [images]);

  const rows = characters
    .filter((character) => {
      const hay = `${character.nameEn} ${character.titleEn} ${character.nameJp}`.toLowerCase();
      if (query && !hay.includes(query.trim().toLowerCase())) return false;
      if (distance !== "any" && !["S", "A"].includes(character.aptitudes[distance])) return false;
      if (style !== "any" && character.defaultStyle !== style) return false;
      return true;
    })
    .sort((a, b) => a.nameEn.localeCompare(b.nameEn) || a.globalRelease.localeCompare(b.globalRelease) || a.cardId - b.cardId);

  return (
    <div>
      <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">Choose a trainee.</h2>
      <p className="mt-3 max-w-reading text-base leading-relaxed text-ink/80">
        Global server only. The deck stays empty until you turn on a recommendation or add cards yourself.
      </p>
      <p className="mt-2 text-sm text-ink/60">Dataset {version} · {updated}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="block text-sm">
          <span className="mb-1 block text-ink/70">Search</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name"
            className="w-full rounded-md border border-line bg-card px-3 py-2 outline-none ring-turf focus:ring-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink/70">Distance (A or better)</span>
          <select
            value={distance}
            onChange={(event) => setDistance(event.target.value as DistanceClass | "any")}
            className="w-full rounded-md border border-line bg-card px-3 py-2"
          >
            <option value="any">Any</option>
            {DISTANCES.map((item) => (
              <option key={item} value={item}>{DISTANCE_LABEL[item]}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink/70">Default style</span>
          <select
            value={style}
            onChange={(event) => setStyle(event.target.value as Style | "any")}
            className="w-full rounded-md border border-line bg-card px-3 py-2"
          >
            <option value="any">Any</option>
            {STYLES.map((item) => (
              <option key={item} value={item}>{STYLE_LABEL[item]}</option>
            ))}
          </select>
        </label>
      </div>

      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
        {rows.map((character, index) => {
          const image = imageById.get(character.id);
          return (
            <li key={character.id}>
              <Link
                href={`/plan?scenario=${scenarioId}&character=${character.id}`}
                className="flex items-center gap-3 px-3 py-3 hover:bg-paper"
                aria-label={`${character.nameEn.replace(/ \([^)]*\)$/, "")}, ${character.titleEn || character.nameEn}`}
              >
                <Thumb
                  name={character.nameEn.replace(/ \([^)]*\)$/, "")}
                  alt={image?.alt ?? character.nameEn}
                  icon={image?.icon}
                  detail={image?.detail}
                  eager={index < 6}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{character.nameEn.replace(/ \([^)]*\)$/, "")}</span>
                  <span className="block truncate text-sm text-ink/60">
                    {character.titleEn ? `${character.titleEn} · ` : ""}
                    {STYLE_LABEL[character.defaultStyle]}
                  </span>
                </span>
                <span className="hidden text-right text-sm sm:block">
                  <span className="block text-ink/50">Turf / Dirt</span>
                  <GradeLetter grade={character.aptitudes.turf} />
                  <span className="text-ink/30"> / </span>
                  <GradeLetter grade={character.aptitudes.dirt} />
                </span>
                <span className="text-right text-sm">
                  <span className="block text-ink/50">Spr · Mi · Md · Lg</span>
                  <GradeLetter grade={character.aptitudes.sprint} />
                  <span className="text-ink/30"> </span>
                  <GradeLetter grade={character.aptitudes.mile} />
                  <span className="text-ink/30"> </span>
                  <GradeLetter grade={character.aptitudes.medium} />
                  <span className="text-ink/30"> </span>
                  <GradeLetter grade={character.aptitudes.long} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {rows.length === 0 && <p className="mt-4 text-sm text-ink/70">No trainee matches that filter.</p>}
    </div>
  );
}
