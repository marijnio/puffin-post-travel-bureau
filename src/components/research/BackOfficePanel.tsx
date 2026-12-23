"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Loader2,
  PenLine,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { PipMascot } from "@/components/pip/PipMascot";
import { SafeMarkdown } from "@/components/SafeMarkdown";
import type { ResearchJobDTO, TripProposalDTO } from "@/lib/schemas";

interface BackOfficePanelProps {
  jobs: ResearchJobDTO[];
  trips: TripProposalDTO[];
  deepResearchAgent: string;
  hasGeminiKey: boolean;
  prefillPrompt: string;
  onClearPrefill: () => void;
  onJobCreatedOrUpdated: (job: ResearchJobDTO, createdTrips?: TripProposalDTO[]) => void;
  onOpenTrip: (tripId: string) => void;
}

const STARTER_MISSIONS = [
  "Scout 3 hidden-gem summer regions within 9 hours of driving with Landal-style parks or kid-safe cottages and shallow lakes.",
  "Find 2 calm alpine-or-foothill summer regions (cooler than southern Europe) with cable cars, gentle walks, and playgrounds for ages 3 & 6.",
  "Compare 3 coastal European family bases with calm bays (not big surf), walkable villages, and strong rainy-day backups.",
];

export function BackOfficePanel({
  jobs,
  trips,
  deepResearchAgent,
  hasGeminiKey,
  prefillPrompt,
  onClearPrefill,
  onJobCreatedOrUpdated,
  onOpenTrip,
}: BackOfficePanelProps) {
  const [mission, setMission] = useState(STARTER_MISSIONS[0]);
  const [tweakText, setTweakText] = useState("");
  const [activeTweakJobId, setActiveTweakJobId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (prefillPrompt) {
      setMission(prefillPrompt);
      onClearPrefill();
    }
  }, [prefillPrompt, onClearPrefill]);

  const handlePlan = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!mission.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/research/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: mission.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start planning.");
      } else if (data.job) {
        onJobCreatedOrUpdated(data.job);
      }
    } catch {
      setError("Network error while reaching the Back Office.");
    } finally {
      setBusy(false);
    }
  };

  const handleTweak = async (jobId: string) => {
    if (!tweakText.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/research/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, tweakFeedback: tweakText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not tweak research plan.");
      } else if (data.job) {
        onJobCreatedOrUpdated(data.job);
        setTweakText("");
        setActiveTweakJobId(null);
      }
    } catch {
      setError("Network error while tweaking the plan.");
    } finally {
      setBusy(false);
    }
  };

  const handleApprove = async (jobId: string) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/research/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not launch Deep Research.");
      } else if (data.job) {
        onJobCreatedOrUpdated(data.job);
      }
    } catch {
      setError("Network error while sending Pip scouting.");
    } finally {
      setBusy(false);
    }
  };

  const activeJobs = jobs.filter(
    (j) =>
      j.status === "planning" ||
      j.status === "awaiting_approval" ||
      j.status === "in_progress" ||
      j.status === "synthesizing"
  );
  const pastJobs = jobs.filter(
    (j) => j.status === "completed" || j.status === "failed"
  );

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bureau-card rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-4 bg-[linear-gradient(135deg,#FFFDF7_0%,#FBF1DA_100%)]">
        <PipMascot
          mood={
            activeJobs.some((j) => j.status === "in_progress" || j.status === "synthesizing")
              ? "scouting"
              : "welcoming"
          }
          size="lg"
        />
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
            <span className="rounded-full border border-ink bg-coral px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-parchment">
              Tier 2 Deep Research
            </span>
            <span className="rounded-full border border-ink/20 bg-parchment px-2 py-0.5 font-mono text-[10px] text-ink-muted">
              {deepResearchAgent}
            </span>
          </div>
          <h3 className="font-display text-2xl font-semibold text-ink">
            Send Pip to the Back Office
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Kick off multi-step autonomous scouting tailored to your Family
            Passport. First Pip brings back a <strong>Back Office Clipboard plan</strong>{" "}
            for you to approve or tweak — then scouts in the background while you
            keep browsing existing brochures.
          </p>
        </div>
      </div>

      {/* Mission Composer */}
      <form onSubmit={handlePlan} className="bureau-card rounded-3xl p-5 space-y-3">
        <label className="block font-display text-sm font-semibold text-ink">
          New Scouting Mission Brief
        </label>
        <textarea
          rows={3}
          value={mission}
          onChange={(e) => setMission(e.target.value)}
          placeholder="Describe what kind of summer regions, parks, or atmosphere Pip should scout…"
          className="w-full rounded-2xl border-2 border-ink/25 bg-cream px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-teal focus:outline-none focus:bg-parchment"
        />

        <div className="flex flex-wrap gap-1.5">
          {STARTER_MISSIONS.map((starter, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setMission(starter)}
              className="rounded-full border border-ink/20 bg-cream px-2.5 py-1 text-[11px] text-ink-muted hover:border-teal hover:text-teal-dark cursor-pointer transition-colors"
            >
              Idea {i + 1}: {starter.slice(0, 44)}…
            </button>
          ))}
        </div>

        {!hasGeminiKey && (
          <div className="rounded-xl border-2 border-dashed border-coral/60 bg-coral-soft px-3.5 py-2 text-xs text-ink">
            Add <code className="font-mono">GEMINI_API_KEY</code> to{" "}
            <code className="font-mono">.env.local</code> to run live Back Office
            Deep Research missions.
          </div>
        )}

        {error && (
          <div className="rounded-xl border-2 border-coral bg-coral-soft px-3.5 py-2 text-xs text-ink">
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy || !mission.trim()}
            className="bureau-btn inline-flex items-center gap-2 rounded-2xl bg-coral px-5 py-2.5 font-display text-sm font-semibold text-parchment disabled:opacity-45 cursor-pointer"
          >
            {busy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
            Draft Collaborative Plan
          </button>
        </div>
      </form>

      {/* Active Missions & Back Office Clipboard */}
      {activeJobs.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            Active Back Office Clipboard
          </h4>
          {activeJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-3xl border-2 border-ink bg-parchment p-5 shadow-[4px_4px_0_rgba(44,38,35,0.16)] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink/20 pb-2.5">
                <div className="flex items-center gap-2">
                  {job.status === "awaiting_approval" ? (
                    <ClipboardCheck className="w-5 h-5 text-teal" />
                  ) : (
                    <Loader2 className="w-5 h-5 text-coral animate-spin" />
                  )}
                  <span className="font-display text-base font-semibold text-ink">
                    {job.status === "planning" && "Drafting Research Plan…"}
                    {job.status === "awaiting_approval" &&
                      "Plan Ready for Your Stamp"}
                    {job.status === "in_progress" &&
                      "Pip Is Scouting the Archives…"}
                    {job.status === "synthesizing" &&
                      "Stamping Fresh Trip Brochures…"}
                  </span>
                </div>
                <span className="rounded-full border border-ink/20 bg-mustard-soft px-2.5 py-0.5 font-mono text-[10px] uppercase font-semibold text-ink">
                  {job.status.replace(/_/g, " ")}
                </span>
              </div>

              <p className="text-xs italic text-ink-muted">
                Mission: &ldquo;{job.prompt}&rdquo;
              </p>

              {job.thinkingSummary && job.status !== "awaiting_approval" && (
                <div className="rounded-xl border border-teal/30 bg-teal-soft/70 px-3.5 py-2.5 text-xs text-teal-dark leading-relaxed">
                  <span className="font-mono text-[10px] uppercase tracking-wider block mb-0.5">
                    Live Scout Notes
                  </span>
                  {job.thinkingSummary}
                </div>
              )}

              {job.planText && (
                <div className="rounded-2xl border border-ink/15 bg-cream p-4 max-h-72 overflow-y-auto">
                  <SafeMarkdown content={job.planText} />
                </div>
              )}

              {job.status === "awaiting_approval" && (
                <div className="space-y-3 pt-1">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleApprove(job.id)}
                      className="bureau-btn inline-flex items-center gap-2 rounded-2xl bg-teal px-4 py-2 font-display text-sm font-semibold text-parchment cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4" />
                      Approve &amp; Send Pip Scouting
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTweakJobId(
                          activeTweakJobId === job.id ? null : job.id
                        )
                      }
                      className="bureau-btn inline-flex items-center gap-2 rounded-2xl bg-mustard-soft px-4 py-2 font-display text-sm font-semibold text-ink cursor-pointer"
                    >
                      <PenLine className="w-4 h-4" />
                      Tweak the Plan
                    </button>
                  </div>

                  {activeTweakJobId === job.id && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tweakText}
                        onChange={(e) => setTweakText(e.target.value)}
                        placeholder="e.g., Focus more on northern Italy lakes and skip France…"
                        className="flex-1 rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-2 text-xs focus:border-teal focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={busy || !tweakText.trim()}
                        onClick={() => handleTweak(job.id)}
                        className="bureau-btn inline-flex items-center gap-1 rounded-xl bg-coral px-3.5 py-2 text-xs font-semibold text-parchment cursor-pointer disabled:opacity-45"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Update
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Mission History */}
      {pastJobs.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            Completed &amp; Archived Missions
          </h4>
          {pastJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border-1.5 border-ink/20 bg-parchment p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {job.status === "completed" ? (
                    <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-coral shrink-0" />
                  )}
                  <p className="font-display text-sm font-semibold text-ink">
                    {job.prompt}
                  </p>
                </div>
                <span className="font-mono text-[10px] text-ink-faint shrink-0">
                  {new Date(job.createdAt).toLocaleDateString()}
                </span>
              </div>

              {job.errorMessage && (
                <p className="text-xs text-coral bg-coral-soft rounded-xl px-3 py-2">
                  {job.errorMessage}
                </p>
              )}

              {job.createdTripIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.createdTripIds.map((id) => {
                    const trip = trips.find((t) => t.id === id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onOpenTrip(id)}
                        className="rounded-full border border-teal bg-teal-soft px-3 py-1 text-xs font-semibold text-teal-dark hover:bg-teal hover:text-parchment transition-colors cursor-pointer"
                      >
                        {trip ? `${trip.code} · ${trip.title}` : "Open Brochure"} →
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
