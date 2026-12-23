"use client";

import { Car, Check, Heart, Home, Sparkles, Star, X } from "lucide-react";
import { PipMascot } from "@/components/pip/PipMascot";
import {
  BUDGET_LABELS,
  STAMP_LABELS,
  type PartnerKey,
  type StampValue,
  type TripProposalDTO,
} from "@/lib/schemas";

interface BoardingPassCardProps {
  trip: TripProposalDTO;
  activePartner: PartnerKey;
  partnerAName: string;
  partnerBName: string;
  maxDriveHoursPerDay: number;
  selectedForCompare: boolean;
  onToggleCompare: (tripId: string) => void;
  onOpen: (tripId: string) => void;
  onStamp: (tripId: string, stamp: StampValue | null) => void;
}

const STAMP_STYLE: Record<StampValue, string> = {
  loved_it: "border-coral text-coral bg-coral-soft/90",
  shortlist: "border-teal text-teal-dark bg-teal-soft/90",
  pass: "border-ink/45 text-ink-muted bg-linen/90",
};

export function BoardingPassCard({
  trip,
  activePartner,
  partnerAName,
  partnerBName,
  maxDriveHoursPerDay,
  selectedForCompare,
  onToggleCompare,
  onOpen,
  onStamp,
}: BoardingPassCardProps) {
  const stampA = trip.stamps.find((s) => s.partnerKey === "partner_a")?.stamp ?? null;
  const stampB = trip.stamps.find((s) => s.partnerKey === "partner_b")?.stamp ?? null;
  const myStamp = activePartner === "partner_a" ? stampA : stampB;
  const isMutualLove = stampA === "loved_it" && stampB === "loved_it";
  const needsStopover = trip.driveTimeHours > maxDriveHoursPerDay;

  return (
    <article className="group relative flex flex-col rounded-2xl border-2 border-ink bg-parchment shadow-[4px_4px_0_rgba(44,38,35,0.14)] transition-transform hover:-translate-y-0.5 overflow-hidden">
      {/* Top Boarding Pass Strip */}
      <div className="flex items-center justify-between gap-2 bg-teal px-4 py-2 text-parchment border-b-2 border-ink">
        <div className="flex items-center gap-2 min-w-0">
          <span className="rounded-md bg-mustard px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink border border-ink">
            {trip.code}
          </span>
          <span className="truncate font-mono text-[11px] uppercase tracking-wider text-parchment/95">
            {trip.country}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {trip.sourceType === "deep_research" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-parchment/20 px-2 py-0.5 text-[10px] font-semibold">
              <Sparkles className="w-3 h-3 text-mustard" />
              Scouted
            </span>
          )}
          <label
            className="inline-flex items-center gap-1 rounded-full bg-parchment/15 px-2 py-0.5 text-[10px] font-medium cursor-pointer hover:bg-parchment/25"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              checked={selectedForCompare}
              onChange={() => onToggleCompare(trip.id)}
              className="accent-mustard rounded cursor-pointer"
            />
            Compare
          </label>
        </div>
      </div>

      {/* Main Brochure Body (clickable) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(trip.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(trip.id);
          }
        }}
        className="flex-1 p-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-semibold leading-snug text-ink group-hover:text-teal-dark transition-colors">
              {trip.title}
            </h3>
            <p className="text-xs font-medium text-ink-muted">{trip.region}</p>
          </div>
          {/* Mini circular destination postmark */}
          <div className="shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-full border-2 border-dashed border-coral/65 bg-cream rotate-6">
            <span className="font-mono text-[9px] font-bold uppercase text-coral leading-none">
              FIT
            </span>
            <span className="font-display text-sm font-bold text-ink leading-tight flex items-center">
              {trip.kidFitScore}
              <Star className="w-3 h-3 fill-mustard text-mustard ml-0.5" />
            </span>
          </div>
        </div>

        <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink/90">
          {trip.tagline}
        </p>

        {/* Quick-glance Stat Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-cream px-2.5 py-1 font-mono text-[11px] font-medium text-ink">
            <Car className="w-3.5 h-3.5 text-teal" />
            {trip.driveTimeHours}h
            {needsStopover && (
              <span className="text-coral font-sans font-semibold ml-0.5">
                · 1 stop
              </span>
            )}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-cream px-2.5 py-1 text-[11px] font-medium text-ink">
            {BUDGET_LABELS[trip.budgetTier]}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-cream px-2.5 py-1 text-[11px] text-ink-muted">
            <Home className="w-3 h-3 text-sage" />
            <span className="truncate max-w-[175px]">{trip.stayStyleSummary}</span>
          </span>
        </div>

        {/* Partner Rubber Stamps Row */}
        {(stampA || stampB) && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {isMutualLove && (
              <span className="stamp-pop inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mustard pl-1 pr-2.5 py-0.5 font-display text-[11px] font-bold text-ink shadow-[1px_2px_0_rgba(44,38,35,0.2)]">
                <PipMascot mood="celebrating" size="xs" variant="avatar" />
                Mutual Match!
              </span>
            )}
            {stampA && (
              <span
                className={`stamp-pop inline-flex items-center gap-1 rounded-md border-2 border-dashed px-2 py-0.5 font-display text-[11px] font-bold tracking-wider -rotate-3 ${STAMP_STYLE[stampA]}`}
              >
                {partnerAName}: {STAMP_LABELS[stampA]}
              </span>
            )}
            {stampB && (
              <span
                className={`stamp-pop inline-flex items-center gap-1 rounded-md border-2 border-dashed px-2 py-0.5 font-display text-[11px] font-bold tracking-wider rotate-2 ${STAMP_STYLE[stampB]}`}
              >
                {partnerBName}: {STAMP_LABELS[stampB]}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Perforated Ticket Tear Line */}
      <div className="ticket-perf" />

      {/* Bottom Stamp Action Bar */}
      <div className="flex items-center justify-between gap-2 bg-cream/80 px-3.5 py-2.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onStamp(trip.id, myStamp === "loved_it" ? null : "loved_it")}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              myStamp === "loved_it"
                ? "border-coral bg-coral text-parchment"
                : "border-ink/20 bg-parchment text-ink-muted hover:border-coral hover:text-coral"
            }`}
            title={`Stamp Loved It as ${activePartner === "partner_a" ? partnerAName : partnerBName}`}
          >
            <Heart className={`w-3 h-3 ${myStamp === "loved_it" ? "fill-parchment" : ""}`} />
            Love
          </button>
          <button
            type="button"
            onClick={() => onStamp(trip.id, myStamp === "shortlist" ? null : "shortlist")}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              myStamp === "shortlist"
                ? "border-teal bg-teal text-parchment"
                : "border-ink/20 bg-parchment text-ink-muted hover:border-teal hover:text-teal-dark"
            }`}
          >
            <Check className="w-3 h-3" />
            Shortlist
          </button>
          <button
            type="button"
            onClick={() => onStamp(trip.id, myStamp === "pass" ? null : "pass")}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              myStamp === "pass"
                ? "border-ink bg-ink text-parchment"
                : "border-ink/20 bg-parchment text-ink-muted hover:border-ink hover:text-ink"
            }`}
          >
            <X className="w-3 h-3" />
            Pass
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpen(trip.id)}
          className="font-display text-xs font-semibold text-teal-dark hover:text-coral transition-colors cursor-pointer"
        >
          Open brochure →
        </button>
      </div>
    </article>
  );
}
