"use client";

import { useEffect, useState } from "react";
import { imageConfig } from "@/config/images";
import { initials } from "@/lib/grades";

type Props = {
  name: string;
  alt: string;
  icon?: string;
  detail?: string;
  eager?: boolean;
  size?: "icon" | "detail";
};

export function useImagesEnabled() {
  const [enabled, setEnabled] = useState<boolean>(imageConfig.enabled);
  useEffect(() => {
    const sync = () => {
      if (!imageConfig.enabled) {
        setEnabled(false);
        return;
      }
      setEnabled(window.localStorage.getItem("umachad.images") !== "off");
    };
    sync();
    window.addEventListener("umachad-images", sync);
    return () => window.removeEventListener("umachad-images", sync);
  }, []);
  return enabled;
}

export function setImagesEnabled(on: boolean) {
  if (!imageConfig.enabled) return;
  window.localStorage.setItem("umachad.images", on ? "on" : "off");
  window.dispatchEvent(new Event("umachad-images"));
}

export function Thumb({ name, alt, icon, detail, eager = false, size = "icon" }: Props) {
  const enabled = useImagesEnabled();
  const [failed, setFailed] = useState(false);
  const px = size === "detail" ? 96 : 48;
  if (!enabled || failed || !icon) {
    return (
      <span
        aria-hidden
        className="grid shrink-0 place-items-center rounded-md bg-ink text-xs font-semibold tracking-wide text-paper"
        style={{ width: px, height: px }}
      >
        {initials(name)}
      </span>
    );
  }
  const base = imageConfig.publicPath;
  const iconSrc = `${base}/${icon}`;
  const detailSrc = detail ? `${base}/${detail}` : iconSrc;
  return (
    // Prebuilt WebP files already have a srcset. next/image would run them through another optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={size === "detail" ? detailSrc : iconSrc}
      srcSet={`${iconSrc} 160w, ${detailSrc} 256w`}
      sizes={size === "detail" ? "96px" : "48px"}
      alt={alt}
      width={px}
      height={px}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="shrink-0 rounded-md bg-line object-cover"
      style={{ width: px, height: px }}
      onError={() => setFailed(true)}
    />
  );
}
