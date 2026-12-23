"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, Sparkles, Volume2, VolumeX, X, XCircle } from "lucide-react";
import {
  ALL_PIP_MOODS,
  PIP_MOOD_DESCRIPTIONS,
  PIP_MOOD_LABELS,
  PipMascot,
} from "@/components/pip/PipMascot";
import type { BureauSettingsDTO, BureauStateDTO } from "@/lib/schemas";

interface SettingsModalProps {
  settings: BureauSettingsDTO;
  capabilities: BureauStateDTO["capabilities"];
  onClose: () => void;
  onSaveSettings: (patch: Partial<BureauSettingsDTO>) => Promise<void>;
  onLoadDemo: (reset: boolean) => Promise<void>;
}

export function SettingsModal({
  settings,
  capabilities,
  onClose,
  onSaveSettings,
  onLoadDemo,
}: SettingsModalProps) {
  const [partnerAName, setPartnerAName] = useState(settings.partnerAName);
  const [partnerBName, setPartnerBName] = useState(settings.partnerBName);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        partnerAName: partnerAName.trim() || "Alex",
        partnerBName: partnerBName.trim() || "Sam",
        soundEnabled,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-lg rounded-3xl border-2 border-ink bg-cream shadow-[6px_6px_0_rgba(44,38,35,0.22)] overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-ink bg-parchment px-5 py-3.5">
          <h3 id="settings-modal-title" className="font-display text-lg font-semibold text-ink">
            Bureau Desk Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-ink/20 bg-cream p-1.5 text-ink-muted hover:text-ink cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Partner Names */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold text-ink mb-1">
                Partner A Name
              </label>
              <input
                id="settings-partner-a"
                type="text"
                value={partnerAName}
                onChange={(e) => setPartnerAName(e.target.value)}
                className="w-full rounded-xl border-1.5 border-ink/25 bg-parchment px-3 py-2 text-sm focus:border-teal focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold text-ink mb-1">
                Partner B Name
              </label>
              <input
                id="settings-partner-b"
                type="text"
                value={partnerBName}
                onChange={(e) => setPartnerBName(e.target.value)}
                className="w-full rounded-xl border-1.5 border-ink/25 bg-parchment px-3 py-2 text-sm focus:border-teal focus:outline-none"
              />
            </div>
          </div>

          {/* Gentle SFX Toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-ink/15 bg-parchment px-4 py-3">
            <div>
              <p className="font-display text-sm font-semibold text-ink flex items-center gap-2">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-teal" />
                ) : (
                  <VolumeX className="w-4 h-4 text-ink-faint" />
                )}
                Cozy Bureau Sound Effects
              </p>
              <p className="text-[11px] text-ink-muted">
                Soft paper rustle, stamp thud &amp; warm chime (muted by default).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className={`rounded-full border-2 border-ink px-3.5 py-1 text-xs font-bold cursor-pointer transition-colors ${
                soundEnabled
                  ? "bg-teal text-parchment"
                  : "bg-linen text-ink-muted"
              }`}
            >
              {soundEnabled ? "ON" : "OFF"}
            </button>
          </div>

          {/* API Key Status & Active Models (read-only booleans, no secrets) */}
          <div className="rounded-2xl border border-ink/15 bg-parchment p-4 space-y-2.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted font-semibold">
              Server Configuration Status
            </p>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span>GEMINI_API_KEY (server-side)</span>
                {capabilities.hasGeminiKey ? (
                  <span className="inline-flex items-center gap-1 text-teal-dark font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-coral font-semibold">
                    <XCircle className="w-3.5 h-3.5" /> Not set
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span>GOOGLE_MAPS_SERVER_API_KEY (Places)</span>
                {capabilities.hasPlacesKey ? (
                  <span className="inline-flex items-center gap-1 text-teal-dark font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                  </span>
                ) : (
                  <span className="text-ink-faint font-medium">Optional</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (Map)</span>
                {capabilities.hasBrowserMapsKey ? (
                  <span className="inline-flex items-center gap-1 text-teal-dark font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                  </span>
                ) : (
                  <span className="text-ink-faint font-medium">Sketch fallback</span>
                )}
              </div>
              <div className="border-t border-dashed border-ink/15 pt-2 flex flex-wrap justify-between gap-2 font-mono text-[11px] text-ink-muted">
                <span>Clerk: <strong className="text-ink">{capabilities.clerkModel}</strong></span>
                <span>Research: <strong className="text-ink">{capabilities.deepResearchAgent}</strong></span>
              </div>
            </div>
          </div>

          {/* Meet Pip — Bureau Mood Gallery */}
          <div className="rounded-2xl border border-ink/15 bg-parchment p-4 space-y-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted font-semibold">
                Meet Pip • Bureau Mood Gallery
              </p>
              <p className="text-[11px] text-ink-muted">
                Pip changes stances across the bureau depending on what you&apos;re planning together.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {ALL_PIP_MOODS.map((m) => (
                <div
                  key={m}
                  title={PIP_MOOD_DESCRIPTIONS[m]}
                  className="flex flex-col items-center rounded-2xl border border-ink/15 bg-cream/80 p-2 text-center"
                >
                  <PipMascot mood={m} size="sm" variant="sticker" />
                  <span className="mt-1 font-display text-[11px] font-semibold leading-tight text-ink">
                    {PIP_MOOD_LABELS[m]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Load Demo Bureau */}
          <div className="rounded-2xl border-2 border-dashed border-ink/25 bg-mustard-soft/55 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-semibold text-ink">
                Demo Bureau Data
              </p>
              <p className="text-[11px] text-ink-muted">
                Loads Utrecht family dossier + Dordogne &amp; South Bohemia brochures.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={seeding}
                onClick={async () => {
                  setSeeding(true);
                  try {
                    await onLoadDemo(false);
                  } finally {
                    setSeeding(false);
                  }
                }}
                className="bureau-btn inline-flex items-center gap-1.5 rounded-xl bg-teal px-3 py-1.5 text-xs font-semibold text-parchment cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Load Demo
              </button>
              <button
                type="button"
                disabled={seeding}
                onClick={async () => {
                  if (
                    window.confirm(
                      "Reset all trips, chats, and dossier back to the clean demo bureau?"
                    )
                  ) {
                    setSeeding(true);
                    try {
                      await onLoadDemo(true);
                    } finally {
                      setSeeding(false);
                    }
                  }
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-coral/50 bg-coral-soft px-3 py-1.5 text-xs font-semibold text-coral hover:bg-coral hover:text-parchment transition-colors cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-ink/25 bg-parchment px-4 py-2 text-xs font-semibold text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bureau-btn rounded-xl bg-teal px-5 py-2 font-display text-xs font-semibold text-parchment cursor-pointer disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
