"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cardEffectRows } from "@/lib/effects";
import type { SupportCard } from "@/lib/schema";

type Box = { top: number; left: number; width: number };
type TipContext = { id: string; open: boolean };

const Tip = createContext<TipContext>({ id: "", open: false });

function EffectBody({ card }: { card: SupportCard }) {
  const rows = cardEffectRows(card);
  return (
    <div>
      <p className="font-medium leading-snug">{card.nameEn}</p>
      <p className="text-ink/60">
        {card.titleEn ? `${card.titleEn} · ` : ""}
        Max limit break, level {card.mlbLevel}
      </p>
      <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5">
        {rows.map((row) => (
          <div key={row.key} className="contents">
            <dt className="text-ink/70">{row.label}</dt>
            <dd className="text-right tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function CardHover({
  card,
  className,
  children,
}: {
  card: SupportCard;
  className?: string;
  children: ReactNode;
}) {
  const tipId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [box, setBox] = useState<Box | null>(null);
  const open = hover || pinned || (focused && keyboard);

  function place() {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.min(288, window.innerWidth - 16);
    let left = rect.left;
    if (left + width > window.innerWidth - 8) left = window.innerWidth - width - 8;
    if (left < 8) left = 8;
    const estimated = Math.min(360, window.innerHeight * 0.55);
    let top = rect.bottom + 8;
    if (top + estimated > window.innerHeight - 8) top = Math.max(8, rect.top - estimated - 8);
    setBox({ top, left, width });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Tab") setKeyboard(true);
    }
    function onPointer() {
      setKeyboard(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    place();
    const onMove = () => place();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [open]);

  useEffect(() => {
    if (!pinned) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || tipRef.current?.contains(target)) return;
      setPinned(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [pinned]);

  return (
    <Tip.Provider value={{ id: tipId, open }}>
      <div
        ref={rootRef}
        className={className}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHover(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHover(false);
        }}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null;
          if (next && rootRef.current?.contains(next)) return;
          setFocused(false);
        }}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (!target.closest("[data-effects]")) return;
          setPinned((value) => !value);
        }}
      >
        {children}
        {open && box && typeof document !== "undefined"
          ? createPortal(
              <div
                ref={tipRef}
                id={tipId}
                role="tooltip"
                style={{ top: box.top, left: box.left, width: box.width }}
                className="fixed z-50 max-h-[55vh] overflow-y-auto rounded-lg border border-line bg-card p-3 text-xs leading-relaxed text-ink shadow-lg"
              >
                <EffectBody card={card} />
              </div>,
              document.body,
            )
          : null}
      </div>
    </Tip.Provider>
  );
}

export function EffectsButton({ name, className = "" }: { name: string; className?: string }) {
  const tip = useContext(Tip);
  return (
    <button
      type="button"
      data-effects
      className={`underline decoration-current underline-offset-2 ${className}`}
      aria-label={`Effects for ${name}`}
      aria-expanded={tip.open}
      aria-describedby={tip.open ? tip.id : undefined}
    >
      Effects
    </button>
  );
}
