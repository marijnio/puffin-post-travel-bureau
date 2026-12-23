"use client";

import { useState } from "react";
import { Link2, ShieldCheck, X } from "lucide-react";
import { ActivityPills } from "@/components/counter/ActivityPills";
import { PipMascot } from "@/components/pip/PipMascot";
import { SafeMarkdown } from "@/components/SafeMarkdown";
import type { ActivityPill, PartnerKey, PipMood, TripProposalDTO } from "@/lib/schemas";

interface ListingVetDrawerProps {
  trip: TripProposalDTO;
  activePartner: PartnerKey;
  hasGeminiKey: boolean;
  onClose: () => void;
  onTripUpdated: (trip: TripProposalDTO) => void;
}

export function ListingVetDrawer({
  trip,
  activePartner,
  hasGeminiKey,
  onClose,
  onTripUpdated,
}: ListingVetDrawerProps) {
  const [listingUrl, setListingUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultSummary, setResultSummary] = useState<string | null>(null);
  const [pills, setPills] = useState<ActivityPill[]>([]);

  const pipMood: PipMood = loading
    ? "vetting"
    : error
      ? "rainy_day"
      : resultSummary
        ? "stamp_approved"
        : "vetting";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listingUrl.trim() && !notes.trim()) return;
    setLoading(true);
    setError(null);
    setResultSummary(null);
    try {
      const res = await fetch(`/api/trips/${trip.id}/vet-listing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingUrl: listingUrl.trim(),
          notes: notes.trim(),
          partnerKey: activePartner,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not vet this listing right now.");
      } else {
        setResultSummary(data.summary);
        setPills(data.activityPills || []);
        if (data.trip) onTripUpdated(data.trip);
      }
    } catch {
      setError("Network error while contacting Pip.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-ink/40 backdrop-blur-[2px]">
      <div className="flex h-full w-full max-w-md flex-col border-l-2 border-ink bg-cream shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-parchment px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <PipMascot mood={pipMood} size="sm" variant="medallion" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-coral font-semibold">
                Drop a Listing on the Counter
              </p>
              <h3 className="font-display text-lg font-semibold text-ink truncate">
                Vet Stay for {trip.code}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-ink/25 bg-cream p-1.5 text-ink-muted hover:text-ink cursor-pointer"
            aria-label="Close listing drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <p className="text-xs leading-relaxed text-ink-muted">
            Paste a real Airbnb, Landal, or holiday-cottage link (or copy its
            description below). Pip uses Gemini <strong>URL Context</strong> &amp;{" "}
            <strong>Google Search</strong> — no scraping bots — to check fenced
            gardens, toddler safety, and Family Passport fit.
          </p>

          {!hasGeminiKey && (
            <div className="rounded-xl border-2 border-dashed border-coral/60 bg-coral-soft px-3.5 py-2.5 text-xs text-ink">
              Add <code className="font-mono">GEMINI_API_KEY</code> in{" "}
              <code className="font-mono">.env.local</code> to run live URL
              vetting with Pip.
            </div>
          )}

          <div>
            <label className="block font-display text-xs font-semibold text-ink mb-1">
              Listing URL
            </label>
            <div className="relative">
              <Link2 className="absolute left-3 top-2.5 w-4 h-4 text-ink-faint" />
              <input
                type="url"
                value={listingUrl}
                onChange={(e) => setListingUrl(e.target.value)}
                placeholder="https://www.airbnb.com/rooms/..."
                className="w-full rounded-xl border-2 border-ink/25 bg-parchment pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-teal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-display text-xs font-semibold text-ink mb-1">
              Extra Notes or Copied Description (optional)
            </label>
            <textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste key details about bedrooms, pool fencing, stairs, or garden if the site blocks previews…"
              className="w-full rounded-xl border-2 border-ink/25 bg-parchment px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-teal focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || (!listingUrl.trim() && !notes.trim())}
            className="bureau-btn w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-teal px-4 py-2.5 font-display text-sm font-semibold text-parchment disabled:opacity-45 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            {loading ? "Pip is reading & checking…" : "Vet Listing Against Dossier"}
          </button>

          {error && (
            <div className="rounded-xl border-2 border-coral bg-coral-soft px-3.5 py-2.5 text-xs text-ink">
              {error}
            </div>
          )}

          {resultSummary && (
            <div className="rounded-2xl border-2 border-ink bg-parchment p-4 shadow-[3px_3px_0_rgba(44,38,35,0.12)]">
              <p className="font-display text-xs font-semibold uppercase tracking-wide text-teal-dark mb-2">
                Saved to Brochure Vetted Stays
              </p>
              <ActivityPills pills={pills} />
              <SafeMarkdown content={resultSummary} />
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
