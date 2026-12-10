"use client";

import { useImagesEnabled } from "@/components/Thumb";
import { initials } from "@/lib/grades";
import { imageConfig } from "@/config/images";
import type { ImageRecord } from "@/lib/schema";
import { useState } from "react";

export function ScenarioArt({ name, image }: { name: string; image?: ImageRecord }) {
  const enabled = useImagesEnabled();
  const [failed, setFailed] = useState(false);
  if (!enabled || failed || !image) {
    return (
      <span className="grid h-28 w-full place-items-center bg-chrome text-sm font-semibold tracking-wide text-on-chrome" aria-hidden>
        {initials(name)}
      </span>
    );
  }
  const src = `${imageConfig.publicPath}/${image.detail || image.icon}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={640}
      height={192}
      className="h-auto max-h-44 w-full bg-chrome object-contain"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
