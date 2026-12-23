"use client";

import { useEffect, useState } from "react";
import { playPaperRustle } from "@/lib/sound";
import type { PipMood } from "@/lib/schemas";

interface PipMascotProps {
  mood: PipMood;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "medallion" | "sticker" | "avatar";
  interactive?: boolean;
  soundEnabled?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<PipMascotProps["size"]>, number> = {
  xs: 26,
  sm: 52,
  md: 96,
  lg: 132,
  xl: 168,
};

const MEDALLION_BG: Record<PipMood, string> = {
  welcoming: "bg-teal-soft",
  thinking: "bg-linen",
  scouting: "bg-coral-soft",
  excited: "bg-mustard-soft",
  stamp_approved: "bg-sage-soft",
  vetting: "bg-parchment",
  rainy_day: "bg-teal-soft",
  celebrating: "bg-mustard-soft",
};

const PIP_QUIPS = [
  "Adjusts brass spectacles — always check if the pool is fenced!",
  "Fresh maps on the counter! Paste any listing URL for a quick vet.",
  "Short morning hops + lazy afternoons = happy travelers.",
  "Two 'LOVED IT' stamps unlock a bureau celebration!",
  "Rainy forecast? I always tuck 3 indoor backups into every brochure.",
  "Need deeper scouting? Send me to the Back Office anytime!",
];

export const ALL_PIP_MOODS: PipMood[] = [
  "welcoming",
  "thinking",
  "scouting",
  "excited",
  "stamp_approved",
  "vetting",
  "rainy_day",
  "celebrating",
];

export const PIP_MOOD_LABELS: Record<PipMood, string> = {
  welcoming: "Ready at the Counter",
  thinking: "Checking the Ledger…",
  scouting: "Scouting in Back Office",
  excited: "Spotted Something Lovely!",
  stamp_approved: "Stamped & Filed!",
  vetting: "Inspecting Listing Details",
  rainy_day: "Rainy-Day Backup Ready",
  celebrating: "Bags Packed & Matched!",
};

export const PIP_MOOD_DESCRIPTIONS: Record<PipMood, string> = {
  welcoming: "Greeting you at the counter for fresh travel chats.",
  thinking: "Cross-checking your Family Passport & drive caps.",
  scouting: "Running deep multi-step research in the Back Office.",
  excited: "Pitching fresh regional gems or celebrating a 'Loved It' stamp.",
  stamp_approved: "Filing a new brochure, vetted stay, or passport update.",
  vetting: "Reading a pasted listing URL with clipboard & red pencil.",
  rainy_day: "Preparing cozy indoor backups & gentle weather caveats.",
  celebrating: "Both partners stamped 'Loved It' — mutual favorite!",
};

function getMotionClass(mood: PipMood): string {
  switch (mood) {
    case "thinking":
    case "vetting":
      return "pip-think";
    case "excited":
      return "pip-excited";
    case "celebrating":
      return "pip-celebrate";
    case "scouting":
    case "rainy_day":
    case "stamp_approved":
    case "welcoming":
    default:
      return "pip-bob";
  }
}

/**
 * 2D hand-drawn colored-manga illustration of Pip the Puffin across 8 expressive
 * poses, with vintage coastal medallion, free-standing sticker, and avatar modes.
 */
export function PipMascot({
  mood,
  size = "md",
  variant = "medallion",
  interactive = false,
  soundEnabled = false,
  className = "",
}: PipMascotProps) {
  const px = SIZE_MAP[size];
  const [quipIndex, setQuipIndex] = useState<number | null>(null);
  const [boing, setBoing] = useState(false);

  useEffect(() => {
    if (quipIndex === null) return;
    const t = setTimeout(() => setQuipIndex(null), 4200);
    return () => clearTimeout(t);
  }, [quipIndex]);

  const handleClick = () => {
    if (!interactive) return;
    playPaperRustle(soundEnabled);
    setBoing(true);
    setTimeout(() => setBoing(false), 260);
    setQuipIndex((prev) =>
      prev === null ? Math.floor(Math.random() * PIP_QUIPS.length) : (prev + 1) % PIP_QUIPS.length
    );
  };

  const src = `/images/pip/${mood}.png`;
  const motionCls = getMotionClass(mood);
  const label = `Pip the Puffin — ${PIP_MOOD_LABELS[mood]}`;

  if (variant === "avatar") {
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-1.5 border-ink ${MEDALLION_BG[mood]} select-none ${className}`}
        style={{ width: px, height: px }}
        title={label}
      >
        <img
          src={src}
          alt={label}
          width={px}
          height={px}
          loading="eager"
          decoding="async"
          draggable={false}
          className="h-full w-full object-contain scale-[1.18] translate-y-[4%]"
        />
      </span>
    );
  }

  if (variant === "sticker") {
    return (
      <div
        className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
        style={{ width: px, height: px }}
        role="img"
        aria-label={label}
      >
        <img
          key={mood}
          src={src}
          alt={label}
          width={px}
          height={px}
          loading="eager"
          decoding="async"
          draggable={false}
          className={`h-full w-full object-contain drop-shadow-[0_4px_4px_rgba(44,38,35,0.16)] pip-pop-in ${motionCls}`}
        />
      </div>
    );
  }

  // Default: "medallion" — coastal postage frame with Pip peeking slightly proud
  const Wrapper = interactive ? "button" : "div";

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${className}`}>
      <Wrapper
        {...(interactive
          ? {
              type: "button" as const,
              onClick: handleClick,
              title: "Click Pip for a quick bureau tip!",
            }
          : {
              role: "img" as const,
              "aria-label": label,
            })}
        className={`group relative inline-flex items-center justify-center rounded-full border-2 border-ink ${MEDALLION_BG[mood]} shadow-[2px_3px_0_rgba(44,38,35,0.18)] select-none transition-transform duration-150 ${
          interactive
            ? "cursor-pointer hover:scale-[1.04] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            : ""
        } ${boing ? "scale-105" : ""}`}
        style={{ width: px, height: px }}
      >
        {/* Decorative inner postage ring */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4px] rounded-full border border-dashed border-ink/30"
        />
        <img
          key={mood}
          src={src}
          alt={label}
          width={px}
          height={px}
          loading="eager"
          decoding="async"
          draggable={false}
          className={`relative z-10 h-[108%] w-[108%] max-w-none -translate-y-[3%] object-contain drop-shadow-[0_2px_2px_rgba(44,38,35,0.14)] pip-pop-in ${motionCls}`}
        />
      </Wrapper>

      {/* Interactive speech tooltip */}
      {interactive && quipIndex !== null && (
        <div
          role="status"
          className="pip-pop-in pointer-events-none absolute left-full top-1/2 z-30 ml-2.5 w-52 -translate-y-1/2 rounded-2xl border-2 border-ink bg-parchment px-3 py-2 text-left text-[11px] font-medium leading-snug text-ink shadow-[3px_3px_0_rgba(44,38,35,0.18)]"
        >
          <span
            aria-hidden="true"
            className="absolute -left-[7px] top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-ink bg-parchment"
          />
          {PIP_QUIPS[quipIndex]}
        </div>
      )}
    </div>
  );
}
