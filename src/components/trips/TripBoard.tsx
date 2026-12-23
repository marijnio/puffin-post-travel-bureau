"use client";

import { useState } from "react";
import { ArrowLeftRight, Compass, Sparkles } from "lucide-react";
import { BoardingPassCard } from "@/components/trips/BoardingPassCard";
import type { PartnerKey, StampValue, TripProposalDTO } from "@/lib/schemas";

interface TripBoardProps {
  trips: TripProposalDTO[];
  activePartner: PartnerKey;
  partnerAName: string;
  partnerBName: string;
  maxDriveHoursPerDay: number;
  compareIds: string[];
  onToggleCompare: (tripId: string) => void;
  onOpenCompare: () => void;
  onOpenTrip: (tripId: string) => void;
  onStamp: (tripId: string, stamp: StampValue | null) => void;
  onLoadDemo: () => Promise<void>;
  onOpenBackOffice: () => void;
}

type FilterMode = "all" | "shortlisted" | "loved" | "scouted";

export function TripBoard({
  trips,
  activePartner,
  partnerAName,
  partnerBName,
  maxDriveHoursPerDay,
  compareIds,
  onToggleCompare,
  onOpenCompare,
  onOpenTrip,
  onStamp,
  onLoadDemo,
  onOpenBackOffice,
}: TripBoardProps) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [isSeeding, setIsSeeding] = useState(false);

  const filtered = trips.filter((t) => {
    if (filter === "shortlisted") {
      return t.stamps.some((s) => s.stamp === "shortlist" || s.stamp === "loved_it");
    }
    if (filter === "loved") {
      return t.stamps.some((s) => s.stamp === "loved_it");
    }
    if (filter === "scouted") {
      return t.sourceType === "deep_research";
    }
    return true;
  });

  if (trips.length === 0) {
    return (
      <div className="bureau-card rounded-3xl p-8 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-mustard-soft">
          <Compass className="w-7 h-7 text-teal-dark" />
        </div>
        <h3 className="font-display text-2xl font-semibold text-ink">
          Your brochure rack is waiting!
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted leading-relaxed">
          Load our sample family trips (Southern France &amp; South Bohemia) to
          explore the map, stamps, and itineraries right away — or send Pip into
          the Back Office to scout fresh destinations.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={isSeeding}
            onClick={async () => {
              setIsSeeding(true);
              try {
                await onLoadDemo();
              } finally {
                setIsSeeding(false);
              }
            }}
            className="bureau-btn inline-flex items-center gap-2 rounded-2xl bg-teal px-5 py-2.5 font-display text-sm font-semibold text-parchment cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {isSeeding ? "Loading…" : "Load Demo Bureau"}
          </button>
          <button
            type="button"
            onClick={onOpenBackOffice}
            className="bureau-btn inline-flex items-center gap-2 rounded-2xl bg-mustard-soft px-5 py-2.5 font-display text-sm font-semibold text-ink cursor-pointer"
          >
            Open Back Office
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["all", `All (${trips.length})`],
              ["shortlisted", "Shortlisted & Loved"],
              ["loved", "Loved It"],
              ["scouted", "Deep Research"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full border-1.5 px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                filter === key
                  ? "border-ink bg-ink text-parchment"
                  : "border-ink/20 bg-parchment text-ink-muted hover:border-teal hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {compareIds.length >= 2 && (
          <button
            type="button"
            onClick={onOpenCompare}
            className="bureau-btn inline-flex items-center gap-1.5 rounded-full bg-coral px-3.5 py-1.5 font-display text-xs font-semibold text-parchment cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Compare {compareIds.length} Trips
          </button>
        )}
      </div>

      {/* Responsive Boarding Pass Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {filtered.map((trip) => (
          <BoardingPassCard
            key={trip.id}
            trip={trip}
            activePartner={activePartner}
            partnerAName={partnerAName}
            partnerBName={partnerBName}
            maxDriveHoursPerDay={maxDriveHoursPerDay}
            selectedForCompare={compareIds.includes(trip.id)}
            onToggleCompare={onToggleCompare}
            onOpen={onOpenTrip}
            onStamp={onStamp}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-ink/25 bg-parchment/70 p-6 text-center text-sm text-ink-muted">
          No brochures match this stamp filter yet. Try stamping a card or
          switching back to <strong>All</strong>.
        </div>
      )}
    </div>
  );
}
