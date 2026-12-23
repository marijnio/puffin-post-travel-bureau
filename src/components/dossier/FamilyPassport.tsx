"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Stamp, Trash2, Users, X } from "lucide-react";
import { PipMascot } from "@/components/pip/PipMascot";
import type { BudgetTier, FamilyDossier, PastTrip, Traveler } from "@/lib/schemas";

interface FamilyPassportProps {
  dossier: FamilyDossier;
  onSave: (dossier: FamilyDossier) => Promise<boolean>;
}

function ChipEditor({
  label,
  values,
  placeholder,
  tone,
  onChange,
}: {
  label: string;
  values: string[];
  placeholder: string;
  tone: "teal" | "coral" | "mustard" | "sage";
  onChange: (next: string[]) => void;
}) {
  const [input, setInput] = useState("");
  const toneCls = {
    teal: "bg-teal-soft border-teal/40 text-teal-dark",
    coral: "bg-coral-soft border-coral/40 text-coral",
    mustard: "bg-mustard-soft border-mustard/60 text-ink",
    sage: "bg-sage-soft border-sage/60 text-teal-dark",
  }[tone];

  const add = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    if (!values.includes(trimmed)) {
      onChange([...values, trimmed]);
    }
    setInput("");
  };

  return (
    <div className="space-y-2">
      <label className="block font-display text-xs font-semibold text-ink">
        {label}
      </label>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <span
            key={v}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${toneCls}`}
          >
            {v}
            <button
              type="button"
              onClick={() => onChange(values.filter((x) => x !== v))}
              className="hover:opacity-70 cursor-pointer"
              aria-label={`Remove ${v}`}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-1.5 text-xs focus:border-teal focus:outline-none"
        />
        <button
          type="button"
          onClick={add}
          className="rounded-xl border-1.5 border-ink/25 bg-parchment px-3 py-1.5 text-xs font-semibold text-ink hover:border-teal cursor-pointer"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export function FamilyPassport({ dossier, onSave }: FamilyPassportProps) {
  const [form, setForm] = useState<FamilyDossier>(dossier);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  // Sync when Pip updates the Family Dossier through Tier 1 tool calls!
  useEffect(() => {
    setForm(dossier);
  }, [dossier]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedFlag(false);
    try {
      const ok = await onSave(form);
      if (ok) {
        setSavedFlag(true);
        setTimeout(() => setSavedFlag(false), 2600);
      }
    } finally {
      setSaving(false);
    }
  };

  const addTraveler = (role: "adult" | "child") => {
    const next: Traveler = {
      id: `${role}-${Date.now()}`,
      name: role === "child" ? "New Kid" : "Adult",
      role,
      age: role === "child" ? 4 : 34,
    };
    setForm({ ...form, travelers: [...form.travelers, next] });
  };

  const addPastTrip = () => {
    const next: PastTrip = {
      id: `past-${Date.now()}`,
      destination: "",
      country: "",
      year: new Date().getFullYear(),
      loved: "",
      avoidNextTime: "",
    };
    setForm({ ...form, pastTrips: [...form.pastTrips, next] });
  };

  const toggleTransport = (mode: "car" | "train" | "flight") => {
    const exists = form.preferredTransport.includes(mode);
    const next = exists
      ? form.preferredTransport.filter((m) => m !== mode)
      : [...form.preferredTransport, mode];
    if (next.length > 0) {
      setForm({ ...form, preferredTransport: next });
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 pb-6">
      {/* Passport Cover Header */}
      <div className="rounded-3xl border-2 border-ink bg-teal px-5 py-4 text-parchment shadow-[4px_4px_0_rgba(44,38,35,0.16)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <PipMascot
            mood={savedFlag ? "stamp_approved" : "welcoming"}
            size="sm"
            variant="medallion"
          />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mustard">
              Puffin Post Travel Bureau • Official Record
            </p>
            <h3 className="font-display text-2xl font-semibold">Family Passport</h3>
            <p className="text-xs text-parchment/85">
              Pip reads this before every reply &amp; updates it automatically when you share new preferences in chat.
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bureau-btn inline-flex items-center gap-2 rounded-2xl bg-mustard px-4 py-2 font-display text-sm font-semibold text-ink cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving…" : savedFlag ? "Passport Stamped!" : "Save Passport"}
        </button>
      </div>

      {/* Travelers */}
      <section className="bureau-card rounded-3xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-ink flex items-center gap-2">
            <Users className="w-4 h-4 text-teal" />
            Travelers
          </h4>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => addTraveler("adult")}
              className="rounded-full border border-ink/25 bg-cream px-2.5 py-1 text-[11px] font-semibold hover:border-teal cursor-pointer"
            >
              + Adult
            </button>
            <button
              type="button"
              onClick={() => addTraveler("child")}
              className="rounded-full border border-ink/25 bg-mustard-soft px-2.5 py-1 text-[11px] font-semibold hover:border-ink cursor-pointer"
            >
              + Child
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {form.travelers.map((t, idx) => (
            <div
              key={t.id}
              className="flex items-center gap-2 rounded-2xl border border-ink/15 bg-cream p-2.5"
            >
              <span
                className={`rounded-lg px-2 py-1 font-mono text-[10px] font-bold uppercase ${
                  t.role === "child"
                    ? "bg-coral-soft text-coral"
                    : "bg-teal-soft text-teal-dark"
                }`}
              >
                {t.role}
              </span>
              <input
                type="text"
                value={t.name}
                onChange={(e) => {
                  const copy = [...form.travelers];
                  copy[idx] = { ...t, name: e.target.value };
                  setForm({ ...form, travelers: copy });
                }}
                className="min-w-0 flex-1 rounded-lg border border-ink/15 bg-parchment px-2 py-1 text-xs font-medium"
                aria-label="Traveler name"
              />
              <label className="flex items-center gap-1 text-[11px] text-ink-muted shrink-0">
                Age
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={t.age}
                  onChange={(e) => {
                    const copy = [...form.travelers];
                    copy[idx] = { ...t, age: Number(e.target.value) || 0 };
                    setForm({ ...form, travelers: copy });
                  }}
                  className="w-12 rounded-lg border border-ink/15 bg-parchment px-1.5 py-1 text-xs font-mono text-center"
                />
              </label>
              {form.travelers.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      travelers: form.travelers.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-ink-faint hover:text-coral p-1 cursor-pointer"
                  aria-label="Remove traveler"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Logistics, Window & Budget */}
      <section className="bureau-card rounded-3xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-display text-xs font-semibold text-ink mb-1">
            Home Departure City
          </label>
          <input
            id="dossier-departure-city"
            type="text"
            value={form.departureCity}
            onChange={(e) => setForm({ ...form, departureCity: e.target.value })}
            className="w-full rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-2 text-sm focus:border-teal focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-display text-xs font-semibold text-ink mb-1">
            Country
          </label>
          <input
            type="text"
            value={form.departureCountry}
            onChange={(e) => setForm({ ...form, departureCountry: e.target.value })}
            className="w-full rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-2 text-sm focus:border-teal focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-display text-xs font-semibold text-ink mb-1">
            Target Summer Window
          </label>
          <input
            type="text"
            value={form.targetWindow}
            onChange={(e) => setForm({ ...form, targetWindow: e.target.value })}
            className="w-full rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-2 text-sm focus:border-teal focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block font-display text-xs font-semibold text-ink mb-1">
              Min Days
            </label>
            <input
              type="number"
              min={2}
              max={40}
              value={form.durationDaysMin}
              onChange={(e) =>
                setForm({ ...form, durationDaysMin: Number(e.target.value) || 2 })
              }
              className="w-full rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-2 text-sm font-mono focus:border-teal focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-display text-xs font-semibold text-ink mb-1">
              Max Days
            </label>
            <input
              type="number"
              min={2}
              max={45}
              value={form.durationDaysMax}
              onChange={(e) =>
                setForm({ ...form, durationDaysMax: Number(e.target.value) || 2 })
              }
              className="w-full rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-2 text-sm font-mono focus:border-teal focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block font-display text-xs font-semibold text-ink mb-1">
            Max Drive Hours / Day:{" "}
            <span className="font-mono text-teal-dark">
              {form.maxDriveHoursPerDay}h
            </span>
          </label>
          <input
            id="dossier-max-drive"
            type="range"
            min={2}
            max={12}
            step={0.5}
            value={form.maxDriveHoursPerDay}
            onChange={(e) =>
              setForm({ ...form, maxDriveHoursPerDay: Number(e.target.value) })
            }
            className="w-full accent-teal"
          />
          <label className="mt-2 inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={form.allowOvernightStopover}
              onChange={(e) =>
                setForm({ ...form, allowOvernightStopover: e.target.checked })
              }
              className="accent-teal rounded"
            />
            Happy to split long drives with a midway overnight stopover
          </label>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block font-display text-xs font-semibold text-ink mb-1">
              Preferred Transport
            </label>
            <div className="flex gap-2">
              {(["car", "train", "flight"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => toggleTransport(mode)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize cursor-pointer ${
                    form.preferredTransport.includes(mode)
                      ? "border-ink bg-teal text-parchment"
                      : "border-ink/20 bg-cream text-ink-muted"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-display text-xs font-semibold text-ink mb-1">
              Rough Budget Tier
            </label>
            <div className="flex gap-2">
              {(
                [
                  ["value", "€ Friendly"],
                  ["mid_range", "€€ Mid-Range"],
                  ["splurge", "€€€ Treat"],
                ] as [BudgetTier, string][]
              ).map(([tier, label]) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setForm({ ...form, budgetTier: tier })}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                    form.budgetTier === tier
                      ? "border-ink bg-mustard text-ink"
                      : "border-ink/20 bg-cream text-ink-muted"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Preferences Chip Editors */}
      <section className="bureau-card rounded-3xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
        <ChipEditor
          label="Stay Styles"
          values={form.stayStyles}
          placeholder="e.g., Landal, Farm Stay…"
          tone="teal"
          onChange={(stayStyles) => setForm({ ...form, stayStyles })}
        />
        <ChipEditor
          label="Must-Haves"
          values={form.mustHaves}
          placeholder="e.g., Fenced garden, washer…"
          tone="sage"
          onChange={(mustHaves) => setForm({ ...form, mustHaves })}
        />
        <ChipEditor
          label="Dealbreakers"
          values={form.dealbreakers}
          placeholder="e.g., Busy road, unfenced pool…"
          tone="coral"
          onChange={(dealbreakers) => setForm({ ...form, dealbreakers })}
        />
        <ChipEditor
          label="Desired Vibes"
          values={form.vibes}
          placeholder="e.g., Castles, lakes, gentle hills…"
          tone="mustard"
          onChange={(vibes) => setForm({ ...form, vibes })}
        />
        <div className="md:col-span-2">
          <label className="block font-display text-xs font-semibold text-ink mb-1">
            Extra Notes for Pip
          </label>
          <textarea
            rows={2}
            value={form.extraNotes}
            onChange={(e) => setForm({ ...form, extraNotes: e.target.value })}
            className="w-full rounded-xl border-1.5 border-ink/25 bg-cream px-3 py-2 text-xs text-ink focus:border-teal focus:outline-none"
          />
        </div>
      </section>

      {/* Past Trips Passport Stamps */}
      <section className="bureau-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-ink flex items-center gap-2">
            <Stamp className="w-4 h-4 text-coral" />
            Past Trips (Passport Stamps)
          </h4>
          <button
            type="button"
            onClick={addPastTrip}
            className="inline-flex items-center gap-1 rounded-full border border-ink/25 bg-cream px-3 py-1 text-[11px] font-semibold hover:border-teal cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            Add Past Trip
          </button>
        </div>

        <div className="space-y-3">
          {form.pastTrips.map((pt, idx) => (
            <div
              key={pt.id}
              className="postage-edge rounded-2xl p-3.5 space-y-2"
            >
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  type="text"
                  value={pt.destination}
                  placeholder="Region / City"
                  onChange={(e) => {
                    const copy = [...form.pastTrips];
                    copy[idx] = { ...pt, destination: e.target.value };
                    setForm({ ...form, pastTrips: copy });
                  }}
                  className="flex-1 min-w-[140px] rounded-lg border border-ink/20 bg-cream px-2.5 py-1 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={pt.country}
                  placeholder="Country"
                  onChange={(e) => {
                    const copy = [...form.pastTrips];
                    copy[idx] = { ...pt, country: e.target.value };
                    setForm({ ...form, pastTrips: copy });
                  }}
                  className="w-32 rounded-lg border border-ink/20 bg-cream px-2.5 py-1 text-xs"
                />
                <input
                  type="number"
                  value={pt.year}
                  onChange={(e) => {
                    const copy = [...form.pastTrips];
                    copy[idx] = { ...pt, year: Number(e.target.value) || 2025 };
                    setForm({ ...form, pastTrips: copy });
                  }}
                  className="w-20 rounded-lg border border-ink/20 bg-cream px-2 py-1 text-xs font-mono text-center"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      pastTrips: form.pastTrips.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-ink-faint hover:text-coral p-1 cursor-pointer"
                  aria-label="Remove past trip"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={pt.loved}
                  placeholder="What we loved…"
                  onChange={(e) => {
                    const copy = [...form.pastTrips];
                    copy[idx] = { ...pt, loved: e.target.value };
                    setForm({ ...form, pastTrips: copy });
                  }}
                  className="rounded-lg border border-ink/15 bg-parchment px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={pt.avoidNextTime}
                  placeholder="What to avoid next time…"
                  onChange={(e) => {
                    const copy = [...form.pastTrips];
                    copy[idx] = { ...pt, avoidNextTime: e.target.value };
                    setForm({ ...form, pastTrips: copy });
                  }}
                  className="rounded-lg border border-ink/15 bg-parchment px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
