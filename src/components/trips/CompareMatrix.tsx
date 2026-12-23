"use client";

import { Star } from "lucide-react";
import { PipMascot } from "@/components/pip/PipMascot";
import {
  BUDGET_LABELS,
  STAMP_LABELS,
  type TripProposalDTO,
} from "@/lib/schemas";

interface CompareMatrixProps {
  trips: TripProposalDTO[];
  compareIds: string[];
  partnerAName: string;
  partnerBName: string;
  maxDriveHoursPerDay: number;
  onToggleCompare: (tripId: string) => void;
  onOpenTrip: (tripId: string) => void;
}

export function CompareMatrix({
  trips,
  compareIds,
  partnerAName,
  partnerBName,
  maxDriveHoursPerDay,
  onToggleCompare,
  onOpenTrip,
}: CompareMatrixProps) {
  const activeTrips =
    compareIds.length >= 2
      ? trips.filter((t) => compareIds.includes(t.id)).slice(0, 3)
      : trips.slice(0, 3);

  if (trips.length < 2) {
    return (
      <div className="bureau-card rounded-3xl p-8 text-center flex flex-col items-center gap-3">
        <PipMascot mood="thinking" size="lg" variant="sticker" />
        <p className="text-sm text-ink-muted max-w-sm">
          Save or load at least two trip brochures so Pip can lay them out side by side for you.
        </p>
      </div>
    );
  }

  const stampFor = (trip: TripProposalDTO, key: "partner_a" | "partner_b") => {
    const s = trip.stamps.find((st) => st.partnerKey === key)?.stamp;
    return s ? STAMP_LABELS[s] : "—";
  };

  const rows: Array<{
    label: string;
    render: (t: TripProposalDTO) => React.ReactNode;
  }> = [
    {
      label: "Region & Country",
      render: (t) => (
        <span className="font-medium text-ink">
          {t.region}, {t.country}
        </span>
      ),
    },
    {
      label: "Drive Time & Stopover",
      render: (t) => (
        <div>
          <span className="font-mono font-semibold text-ink">
            {t.driveTimeHours}h
          </span>
          {t.driveDistanceKm && (
            <span className="ml-1.5 font-mono text-xs text-ink-faint">
              ({t.driveDistanceKm} km)
            </span>
          )}
          <p className="mt-1 text-xs text-ink-muted">
            {t.driveTimeHours > maxDriveHoursPerDay
              ? `1 overnight recommended (${t.midwayStopoverTown || "midway town"})`
              : "Fits inside your 1-day driving cap"}
          </p>
        </div>
      ),
    },
    {
      label: "Kid Fit (Ages 3 & 6)",
      render: (t) => (
        <div className="flex items-center gap-1 font-display font-semibold text-ink">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i < t.kidFitScore
                  ? "fill-mustard text-mustard"
                  : "text-ink/15"
              }`}
            />
          ))}
          <span className="ml-1 font-mono text-xs">{t.kidFitScore}/5</span>
        </div>
      ),
    },
    {
      label: "Budget Tier",
      render: (t) => (
        <span className="inline-block rounded-full border border-ink/20 bg-cream px-2.5 py-0.5 text-xs font-semibold text-ink">
          {BUDGET_LABELS[t.budgetTier]}
        </span>
      ),
    },
    {
      label: "Stay Style",
      render: (t) => <span className="text-xs leading-relaxed">{t.stayStyleSummary}</span>,
    },
    {
      label: "Summer Weather",
      render: (t) => (
        <p className="text-xs leading-relaxed text-ink-muted">
          {t.summerWeatherNotes || "—"}
        </p>
      ),
    },
    {
      label: "Crowds Note",
      render: (t) => (
        <p className="text-xs leading-relaxed text-ink-muted">
          {t.crowdNotes || "—"}
        </p>
      ),
    },
    {
      label: "Rainy-Day Backups",
      render: (t) => (
        <span className="font-mono text-xs font-semibold text-teal-dark">
          {t.rainyDayBackups.length} indoor ideas
        </span>
      ),
    },
    {
      label: "Partner Stamps",
      render: (t) => {
        const a = stampFor(t, "partner_a");
        const b = stampFor(t, "partner_b");
        const isMutual = a === STAMP_LABELS.loved_it && b === STAMP_LABELS.loved_it;
        return (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-display font-semibold">
            {isMutual && (
              <span className="inline-flex items-center gap-1 rounded-full border-1.5 border-ink bg-mustard pl-1 pr-2 py-0.5 text-ink">
                <PipMascot mood="celebrating" size="xs" variant="avatar" />
                Mutual Match!
              </span>
            )}
            <span className="rounded-md border border-teal/40 bg-teal-soft px-2 py-0.5 text-teal-dark">
              {partnerAName}: {a}
            </span>
            <span className="rounded-md border border-coral/40 bg-coral-soft px-2 py-0.5 text-coral">
              {partnerBName}: {b}
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-semibold text-ink">
            Side-by-Side Compare Matrix
          </h3>
          <p className="text-xs text-ink-muted">
            Select up to 3 brochures on the Trip Board (or toggle pills below).
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {trips.map((t) => {
            const active = activeTrips.some((a) => a.id === t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onToggleCompare(t.id)}
                className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer ${
                  active
                    ? "border-ink bg-teal text-parchment"
                    : "border-ink/20 bg-parchment text-ink-muted hover:border-teal"
                }`}
              >
                {t.code}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bureau-card rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink bg-teal text-parchment">
              <th className="w-40 p-3 font-mono text-[11px] uppercase tracking-wider">
                Criterion
              </th>
              {activeTrips.map((trip) => (
                <th key={trip.id} className="p-3 border-l border-parchment/25">
                  <button
                    type="button"
                    onClick={() => onOpenTrip(trip.id)}
                    className="text-left hover:underline cursor-pointer"
                  >
                    <span className="inline-block rounded bg-mustard px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink mr-1.5">
                      {trip.code}
                    </span>
                    <span className="font-display text-base font-semibold">
                      {trip.title}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={row.label}
                className={idx % 2 === 0 ? "bg-parchment" : "bg-cream/65"}
              >
                <td className="p-3 font-display text-xs font-semibold text-ink-muted align-top border-t border-ink/10">
                  {row.label}
                </td>
                {activeTrips.map((trip) => (
                  <td
                    key={trip.id}
                    className="p-3 align-top border-t border-l border-ink/10"
                  >
                    {row.render(trip)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
