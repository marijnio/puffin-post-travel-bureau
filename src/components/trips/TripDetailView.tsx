"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Car,
  Check,
  CloudRain,
  ExternalLink,
  Heart,
  Home,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { ListingVetDrawer } from "@/components/trips/ListingVetDrawer";
import { TripMap } from "@/components/trips/TripMap";
import { buildStayDeepLinks } from "@/lib/deep-links";
import {
  BUDGET_LABELS,
  STAMP_LABELS,
  type FamilyDossier,
  type PartnerKey,
  type StampValue,
  type TripProposalDTO,
} from "@/lib/schemas";

interface TripDetailViewProps {
  trip: TripProposalDTO;
  dossier: FamilyDossier;
  activePartner: PartnerKey;
  partnerAName: string;
  partnerBName: string;
  hasBrowserMapsKey: boolean;
  hasGeminiKey: boolean;
  onBack: () => void;
  onStamp: (tripId: string, stamp: StampValue | null) => void;
  onAddNote: (tripId: string, content: string) => Promise<void>;
  onDeleteNote: (tripId: string, noteId: string) => Promise<void>;
  onDeleteTrip: (tripId: string) => Promise<void>;
  onAskPipRefine: (trip: TripProposalDTO) => void;
  onTripUpdated: (trip: TripProposalDTO) => void;
}

const VERDICT_META = {
  great_fit: { label: "Great Family Fit", className: "bg-sage-soft border-sage text-teal-dark" },
  good_with_caveats: {
    label: "Good w/ Caveats",
    className: "bg-mustard-soft border-mustard text-ink",
  },
  skip: { label: "Skip This One", className: "bg-coral-soft border-coral text-coral" },
};

export function TripDetailView({
  trip,
  dossier,
  activePartner,
  partnerAName,
  partnerBName,
  hasBrowserMapsKey,
  hasGeminiKey,
  onBack,
  onStamp,
  onAddNote,
  onDeleteNote,
  onDeleteTrip,
  onAskPipRefine,
  onTripUpdated,
}: TripDetailViewProps) {
  const [noteInput, setNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [showVetDrawer, setShowVetDrawer] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const stampA = trip.stamps.find((s) => s.partnerKey === "partner_a")?.stamp ?? null;
  const stampB = trip.stamps.find((s) => s.partnerKey === "partner_b")?.stamp ?? null;
  const myStamp = activePartner === "partner_a" ? stampA : stampB;

  const needsStopover = trip.driveTimeHours > dossier.maxDriveHoursPerDay;
  const regionLinks = buildStayDeepLinks(`${trip.region}, ${trip.country}`, dossier);

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    setSavingNote(true);
    try {
      await onAddNote(trip.id, noteInput.trim());
      setNoteInput("");
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border-1.5 border-ink/25 bg-parchment px-3.5 py-1.5 font-display text-xs font-semibold text-ink hover:border-ink cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Trip Board
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onAskPipRefine(trip)}
            className="bureau-btn inline-flex items-center gap-1.5 rounded-full bg-mustard-soft px-3.5 py-1.5 font-display text-xs font-semibold text-ink cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-coral" />
            Ask Pip to Refine
          </button>
          <button
            type="button"
            onClick={() => setShowVetDrawer(true)}
            className="bureau-btn inline-flex items-center gap-1.5 rounded-full bg-teal px-3.5 py-1.5 font-display text-xs font-semibold text-parchment cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Drop a Listing
          </button>
        </div>
      </div>

      {/* Hero Brochure Card */}
      <section className="bureau-card rounded-3xl overflow-hidden">
        <div className="bg-teal px-5 py-4 text-parchment border-b-2 border-ink flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="rounded-md border border-ink bg-mustard px-2 py-0.5 font-mono text-xs font-bold text-ink">
                {trip.code}
              </span>
              <span className="font-mono text-xs uppercase tracking-wider text-parchment/90">
                {trip.region} · {trip.country}
              </span>
              <span className="rounded-full bg-parchment/20 px-2.5 py-0.5 text-[11px] font-semibold">
                {BUDGET_LABELS[trip.budgetTier]}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">
              {trip.title}
            </h2>
            <p className="mt-1 text-sm text-parchment/90 max-w-2xl">
              {trip.tagline}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-parchment px-3 py-1 font-display text-sm font-bold text-ink">
              Kid Fit: {trip.kidFitScore}/5
              <Star className="w-4 h-4 fill-mustard text-mustard" />
            </div>
            <div className="flex flex-wrap justify-end gap-1.5">
              {stampA && (
                <span className="rounded-md border-2 border-dashed border-parchment/80 bg-ink/25 px-2 py-0.5 font-display text-[10px] font-bold">
                  {partnerAName}: {STAMP_LABELS[stampA]}
                </span>
              )}
              {stampB && (
                <span className="rounded-md border-2 border-dashed border-parchment/80 bg-ink/25 px-2 py-0.5 font-display text-[10px] font-bold">
                  {partnerBName}: {STAMP_LABELS[stampB]}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Why Pip Picked This */}
          <div className="rounded-2xl border border-ink/15 bg-cream p-4">
            <h3 className="font-display text-sm font-semibold text-teal-dark mb-1">
              Why Pip picked this for your crew
            </h3>
            <p className="text-sm leading-relaxed text-ink">{trip.kidFitSummary}</p>
          </div>

          {/* Logistics Grid: Drive, Stopover, Weather, Crowds */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-ink/15 bg-parchment p-3.5">
              <p className="flex items-center gap-1.5 font-display text-xs font-semibold text-teal-dark">
                <Car className="w-4 h-4" />
                Drive from {dossier.departureCity}
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-ink">
                ~{trip.driveTimeHours} hours
                {trip.driveDistanceKm ? (
                  <span className="ml-1.5 text-xs text-ink-faint font-normal">
                    ({trip.driveDistanceKm} km)
                  </span>
                ) : null}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {trip.driveSummary}
              </p>
              {needsStopover && (
                <div className="mt-2 rounded-xl border border-coral/40 bg-coral-soft px-2.5 py-2 text-xs text-ink">
                  <strong className="text-coral">
                    Suggested Stopover: {trip.midwayStopoverTown || "Midway town"}
                  </strong>
                  {trip.midwayStopoverNotes && (
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                      {trip.midwayStopoverNotes}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-ink/15 bg-parchment p-3.5">
              <p className="flex items-center gap-1.5 font-display text-xs font-semibold text-ink">
                <Sun className="w-4 h-4 text-mustard" />
                Summer Weather
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {trip.summerWeatherNotes || "Warm European summer conditions."}
              </p>
            </div>

            <div className="rounded-2xl border border-ink/15 bg-parchment p-3.5">
              <p className="flex items-center gap-1.5 font-display text-xs font-semibold text-ink">
                <Users className="w-4 h-4 text-sage" />
                Crowds &amp; Rhythm
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {trip.crowdNotes || "Start outings early to beat peak midday crowds."}
              </p>
            </div>
          </div>

          {/* Partner Stamp Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-ink/20 pt-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Stamp as{" "}
              <strong className="text-ink">
                {activePartner === "partner_a" ? partnerAName : partnerBName}
              </strong>
              :
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ["loved_it", "LOVED IT", Heart, "bg-coral text-parchment border-coral"],
                  ["shortlist", "SHORTLIST", Check, "bg-teal text-parchment border-teal"],
                  ["pass", "PASS", X, "bg-ink text-parchment border-ink"],
                ] as const
              ).map(([value, label, Icon, activeCls]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onStamp(trip.id, myStamp === value ? null : value)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-display text-xs font-semibold transition-all cursor-pointer ${
                    myStamp === value
                      ? activeCls
                      : "border-ink/20 bg-cream text-ink-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Map Section */}
      <section className="bureau-card rounded-3xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink">
              Interactive Bureau Map &amp; Pins
            </h3>
            <p className="text-xs text-ink-muted">
              Color-coded stay bases, kid activities, swimming spots, and rainy-day backups.
            </p>
          </div>
        </div>
        <TripMap
          tripTitle={trip.title}
          centerLat={trip.centerLat}
          centerLng={trip.centerLng}
          pins={trip.pins}
          hasBrowserMapsKey={hasBrowserMapsKey}
        />
      </section>

      {/* Stays, Base Villages & Pre-Filtered Deep Links */}
      <section className="bureau-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
              <Home className="w-5 h-5 text-teal" />
              Where to Stay &amp; Live Search Links
            </h3>
            <p className="text-xs text-ink-muted">
              Links pre-fill your exact guest count ({dossier.travelers.filter((t) => t.role === "adult").length} adults,{" "}
              {dossier.travelers.filter((t) => t.role === "child").length} kids). Check live availability directly on each site.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={regionLinks.airbnbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border-1.5 border-ink bg-coral-soft px-3 py-1 text-xs font-semibold text-ink hover:bg-coral hover:text-parchment transition-colors"
            >
              Airbnb
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={regionLinks.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border-1.5 border-ink bg-teal-soft px-3 py-1 text-xs font-semibold text-ink hover:bg-teal hover:text-parchment transition-colors"
            >
              Booking.com
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={regionLinks.landalSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border-1.5 border-ink bg-mustard-soft px-3 py-1 text-xs font-semibold text-ink hover:bg-mustard transition-colors"
            >
              Landal &amp; Parks
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Base Villages */}
        {trip.baseVillages.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {trip.baseVillages.map((v, idx) => {
              const vLinks = buildStayDeepLinks(
                v.searchQuery || `${v.name}, ${trip.country}`,
                dossier
              );
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-ink/15 bg-cream p-3.5 flex flex-col justify-between gap-2"
                >
                  <div>
                    <h4 className="font-display text-sm font-semibold text-ink">
                      {v.name}
                    </h4>
                    <p className="text-[11px] font-medium text-teal-dark">
                      {v.character}
                    </p>
                    <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">
                      {v.whyForFamily}
                    </p>
                  </div>
                  <div className="flex gap-2 pt-1 text-[11px] font-semibold">
                    <a
                      href={vLinks.airbnbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-coral hover:underline"
                    >
                      Airbnb ↗
                    </a>
                    <a
                      href={vLinks.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-dark hover:underline"
                    >
                      Booking ↗
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Stay Options */}
        {trip.stayOptions.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Suggested Stay Styles &amp; Parks
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {trip.stayOptions.map((opt, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-ink/15 bg-parchment p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-semibold text-ink">
                        {opt.name}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {opt.kind} · {opt.location}
                      </p>
                    </div>
                    <span className="rounded-full bg-cream border border-ink/15 px-2 py-0.5 text-[10px] font-semibold shrink-0">
                      {BUDGET_LABELS[opt.budgetTier]}
                    </span>
                  </div>
                  {opt.highlights.length > 0 && (
                    <ul className="space-y-1 text-xs text-ink/90 list-disc pl-4 marker:text-sage">
                      {opt.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                  {opt.note && (
                    <p className="text-[11px] italic text-ink-muted border-t border-dashed border-ink/15 pt-1.5">
                      {opt.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Vetted Real Listings */}
        <div className="border-t-2 border-dashed border-ink/15 pt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display text-sm font-semibold text-ink">
              Vetted Listings ({trip.vettedStays.length})
            </h4>
            <button
              type="button"
              onClick={() => setShowVetDrawer(true)}
              className="text-xs font-semibold text-teal-dark hover:text-coral cursor-pointer"
            >
              + Vet a listing URL
            </button>
          </div>

          {trip.vettedStays.length === 0 ? (
            <p className="text-xs text-ink-muted bg-cream rounded-xl px-3.5 py-2.5 border border-dashed border-ink/20">
              No specific listings vetted yet. Drop an Airbnb or Landal link on
              the counter to check pool fencing, stairs, and host questions.
            </p>
          ) : (
            <div className="space-y-3">
              {trip.vettedStays.map((stay) => {
                const vm = VERDICT_META[stay.verdict];
                return (
                  <div
                    key={stay.id}
                    className="rounded-2xl border-2 border-ink/20 bg-cream p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-1 ${vm.className}`}
                        >
                          {vm.label}
                        </span>
                        <h5 className="font-display text-sm font-semibold text-ink">
                          {stay.title}
                        </h5>
                        <p className="text-[11px] text-ink-muted">
                          {stay.provider}
                          {stay.locationName ? ` · ${stay.locationName}` : ""}
                        </p>
                      </div>
                      {stay.sourceUrl && (
                        <a
                          href={stay.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-parchment px-2.5 py-1 text-[11px] font-semibold text-teal-dark hover:text-coral"
                        >
                          Listing
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <p className="text-xs leading-relaxed text-ink">
                      {stay.summary}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {stay.pros.length > 0 && (
                        <div>
                          <p className="font-semibold text-teal-dark mb-1">Highlights</p>
                          <ul className="list-disc pl-4 space-y-0.5 text-ink-muted marker:text-sage">
                            {stay.pros.map((p, i) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {stay.toddlerSafetyNotes.length > 0 && (
                        <div>
                          <p className="font-semibold text-coral mb-1 flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Toddler Safety Checks
                          </p>
                          <ul className="list-disc pl-4 space-y-0.5 text-ink-muted marker:text-coral">
                            {stay.toddlerSafetyNotes.map((n, i) => (
                              <li key={i}>{n}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {stay.hostQuestions.length > 0 && (
                      <div className="rounded-xl bg-parchment border border-ink/15 p-2.5 text-xs">
                        <p className="font-semibold text-ink mb-1">
                          Questions to ask the host:
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5 text-ink-muted">
                          {stay.hostQuestions.map((q, i) => (
                            <li key={i}>{q}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Sample Kid-Paced Itinerary */}
      {trip.itinerary.length > 0 && (
        <section className="bureau-card rounded-3xl p-5 space-y-3">
          <h3 className="font-display text-lg font-semibold text-ink">
            Kid-Paced Sample Rhythm ({trip.itinerary.length} Days)
          </h3>
          <div className="space-y-2.5">
            {trip.itinerary.map((day) => (
              <div
                key={day.day}
                className="rounded-2xl border border-ink/15 bg-cream p-3.5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="rounded-lg border border-ink bg-mustard px-2 py-0.5 font-mono text-[11px] font-bold text-ink">
                    DAY {day.day}
                  </span>
                  <h4 className="font-display text-sm font-semibold text-ink">
                    {day.title}
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs leading-relaxed">
                  <div>
                    <span className="font-semibold text-teal-dark">Morning: </span>
                    <span className="text-ink/90">{day.morning}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-coral">Afternoon: </span>
                    <span className="text-ink/90">{day.afternoon}</span>
                  </div>
                </div>
                {(day.dining || day.toddlerTip) && (
                  <div className="mt-2 pt-2 border-t border-dashed border-ink/15 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-ink-muted">
                    {day.dining && (
                      <span>
                        <strong className="text-ink">Easy Dinner:</strong> {day.dining}
                      </span>
                    )}
                    {day.toddlerTip && (
                      <span>
                        <strong className="text-teal-dark">Toddler Tip:</strong>{" "}
                        {day.toddlerTip}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Rainy-Day Backups & Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bureau-card rounded-3xl p-5 space-y-3">
          <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
            <CloudRain className="w-5 h-5 text-mustard" />
            Rainy-Day Backups
          </h3>
          <div className="space-y-2">
            {trip.rainyDayBackups.map((b, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-ink/15 bg-cream p-3 text-xs"
              >
                <p className="font-display font-semibold text-ink">
                  {b.title}{" "}
                  {b.location && (
                    <span className="font-sans font-normal text-ink-faint">
                      · {b.location}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-ink-muted leading-relaxed">
                  {b.description}
                </p>
                {b.ageNote && (
                  <p className="mt-1 text-[11px] font-medium text-teal-dark">
                    {b.ageNote}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Partner Sticky Notes */}
        <section className="bureau-card rounded-3xl p-5 space-y-3 flex flex-col">
          <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5 text-coral" />
            Partner Sticky Notes
          </h3>
          <div className="flex-1 space-y-2 max-h-60 overflow-y-auto">
            {trip.notes.length === 0 ? (
              <p className="text-xs text-ink-muted italic">
                Jot quick thoughts for each other — e.g., &ldquo;Ask about shaded terrace&rdquo; or &ldquo;Check drive on Saturday&rdquo;.
              </p>
            ) : (
              trip.notes.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3 text-xs relative ${
                    n.partnerKey === "partner_b"
                      ? "bg-coral-soft border-coral/40 -rotate-[0.4deg]"
                      : "bg-mustard-soft border-mustard/60 rotate-[0.4deg]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                      {n.partnerKey === "partner_b" ? partnerBName : partnerAName}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(trip.id, n.id)}
                      className="text-ink-faint hover:text-coral cursor-pointer"
                      aria-label="Delete note"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-ink leading-relaxed">{n.content}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleNoteSubmit} className="flex gap-2 pt-2">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={`Add a sticky note as ${activePartner === "partner_a" ? partnerAName : partnerBName}…`}
              className="flex-1 rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-teal focus:outline-none"
            />
            <button
              type="submit"
              disabled={savingNote || !noteInput.trim()}
              className="bureau-btn rounded-xl bg-mustard px-3.5 py-2 font-display text-xs font-semibold text-ink disabled:opacity-45 cursor-pointer"
            >
              Pin
            </button>
          </form>
        </section>
      </div>

      {/* Citations & Delete Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {trip.citations.map((c, idx) => (
            <a
              key={idx}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-parchment px-2.5 py-1 text-[11px] text-ink-muted hover:text-teal-dark hover:border-teal"
            >
              <span className="truncate max-w-[180px]">{c.title}</span>
              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
            </a>
          ))}
        </div>

        {confirmDelete ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-coral font-medium">Archive this brochure?</span>
            <button
              type="button"
              onClick={() => onDeleteTrip(trip.id)}
              className="rounded-lg border border-coral bg-coral px-2.5 py-1 text-parchment font-semibold cursor-pointer"
            >
              Yes, delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg border border-ink/25 bg-parchment px-2.5 py-1 text-ink cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1 text-[11px] text-ink-faint hover:text-coral cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove brochure
          </button>
        )}
      </div>

      {showVetDrawer && (
        <ListingVetDrawer
          trip={trip}
          activePartner={activePartner}
          hasGeminiKey={hasGeminiKey}
          onClose={() => setShowVetDrawer(false)}
          onTripUpdated={onTripUpdated}
        />
      )}
    </div>
  );
}
