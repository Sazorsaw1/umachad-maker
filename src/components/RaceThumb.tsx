"use client";

import { useState } from "react";
import { imageConfig } from "@/config/images";
import { placeholderFile } from "@/lib/race-image";
import type { PlannedRace } from "@/lib/schedule/schedule";
import { useImagesEnabled } from "@/components/Thumb";

export function RaceThumb({ race, icon }: { race: PlannedRace; icon?: string }) {
  const enabled = useImagesEnabled();
  const [failed, setFailed] = useState(false);
  const label = race.grade ?? (race.kind === "ending" ? "Finale" : "Race");
  if (!enabled) {
    return (
      <span
        aria-hidden
        className="grid h-12 w-[4.5rem] shrink-0 place-items-center rounded-md bg-chrome px-1 text-center text-[10px] font-semibold uppercase leading-tight tracking-wide text-on-chrome"
      >
        {label}
      </span>
    );
  }
  const file = !icon || failed ? placeholderFile(race) : icon;
  return (
    // Prebuilt WebP files. next/image would run them through another optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${imageConfig.publicPath}/${file}`}
      alt=""
      width={96}
      height={48}
      loading="lazy"
      decoding="async"
      className="h-12 w-24 shrink-0 rounded-md bg-line object-cover"
      onError={() => {
        if (!failed) setFailed(true);
      }}
    />
  );
}
