"use client";

import { useEffect, useRef, useState } from "react";
import {
  Columns2,
  Compass,
  Link2,
  Maximize2,
  PanelLeft,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { DialogueCard } from "@/components/counter/DialogueCard";
import { PIP_MOOD_LABELS, PipMascot } from "@/components/pip/PipMascot";
import type {
  ChatMessageDTO,
  PartnerKey,
  PipMood,
  TripProposalDTO,
} from "@/lib/schemas";

export type CounterWidthMode = "standard" | "wide" | "maximized";

interface CounterPaneProps {
  messages: ChatMessageDTO[];
  mood: PipMood;
  isSending: boolean;
  hasGeminiKey: boolean;
  clerkModel: string;
  activePartner: PartnerKey;
  partnerAName: string;
  partnerBName: string;
  soundEnabled: boolean;
  counterWidth: CounterWidthMode;
  tripContext: TripProposalDTO | null;
  draftOverride: string;
  errorBanner: string | null;
  onChangeCounterWidth: (mode: CounterWidthMode) => void;
  onClearDraftOverride: () => void;
  onClearTripContext: () => void;
  onSend: (message: string) => Promise<void>;
  onResetThread: () => Promise<void>;
  onPromoteToBackOffice: (prompt: string) => void;
  onOpenSettings: () => void;
}

const WIDTH_OPTIONS: Array<{
  mode: CounterWidthMode;
  label: string;
  ariaLabel: string;
  title: string;
  Icon: typeof PanelLeft;
}> = [
  {
    mode: "standard",
    label: "Standard",
    ariaLabel: "Standard counter width",
    title: "Standard counter width",
    Icon: PanelLeft,
  },
  {
    mode: "wide",
    label: "Wide",
    ariaLabel: "Wide counter",
    title: "Wide counter (easier to read tables)",
    Icon: Columns2,
  },
  {
    mode: "maximized",
    label: "Max",
    ariaLabel: "Maximize counter",
    title: "Maximize counter (full width)",
    Icon: Maximize2,
  },
];

const URL_REGEX = /https?:\/\/[^\s]+/i;

export function CounterPane({
  messages,
  mood,
  isSending,
  hasGeminiKey,
  clerkModel,
  partnerAName,
  partnerBName,
  soundEnabled,
  counterWidth,
  tripContext,
  draftOverride,
  errorBanner,
  onChangeCounterWidth,
  onClearDraftOverride,
  onClearTripContext,
  onSend,
  onResetThread,
  onPromoteToBackOffice,
  onOpenSettings,
}: CounterPaneProps) {
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (draftOverride) {
      setDraft(draftOverride);
      onClearDraftOverride();
    }
  }, [draftOverride, onClearDraftOverride]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isSending]);

  const hasUrl = URL_REGEX.test(draft);
  const isMaximized = counterWidth === "maximized";
  const showWidthLabels = counterWidth !== "standard";
  const displayMood: PipMood = isSending
    ? "thinking"
    : hasUrl
      ? "vetting"
      : mood;

  const latestAssistantId = [...messages]
    .reverse()
    .find((m) => m.role === "assistant")?.id;

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;
    setDraft("");
    await onSend(trimmed);
  };

  return (
    <section
      aria-label="The Counter Chat"
      className="flex h-full min-h-[540px] min-w-0 flex-col rounded-3xl border-2 border-ink bg-linen/90 shadow-[4px_4px_0_rgba(44,38,35,0.14)] overflow-hidden"
    >
      {/* Counter Desk Top — Pip Portrait & Mood */}
      <div className="flex items-center gap-3 border-b-2 border-ink bg-parchment px-4 py-3">
        <PipMascot
          mood={displayMood}
          size="md"
          interactive
          soundEnabled={soundEnabled}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-display text-lg font-semibold leading-tight text-ink">
              The Counter
            </h2>
            <span className="rounded-full border border-ink/25 bg-mustard-soft px-2 py-0.5 font-mono text-[10px] font-medium text-ink">
              {clerkModel}
            </span>
          </div>
          <p className="mt-0.5 text-xs font-medium text-teal-dark flex items-center gap-1.5">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                displayMood === "scouting" || displayMood === "celebrating"
                  ? "bg-coral animate-pulse"
                  : isSending || displayMood === "vetting"
                    ? "bg-mustard animate-pulse"
                    : "bg-sage"
              }`}
            />
            {PIP_MOOD_LABELS[displayMood]}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Desktop Counter Width Switcher */}
          <div
            role="group"
            aria-label="Counter width"
            className="hidden lg:inline-flex items-center rounded-xl border-1.5 border-ink/25 bg-cream p-0.5"
          >
            {WIDTH_OPTIONS.map(({ mode, label, ariaLabel, title, Icon }) => {
              const active = counterWidth === mode;
              return (
                <button
                  key={mode}
                  id={`counter-width-${mode}`}
                  type="button"
                  onClick={() => onChangeCounterWidth(mode)}
                  aria-pressed={active}
                  aria-label={ariaLabel}
                  title={title}
                  className={`inline-flex items-center rounded-lg transition-colors cursor-pointer ${
                    showWidthLabels
                      ? "px-2 py-1 gap-1 font-display text-[11px] font-semibold"
                      : "p-1.5"
                  } ${
                    active
                      ? "bg-teal text-parchment shadow-sm"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {showWidthLabels && <span>{label}</span>}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onResetThread}
            title="Start a fresh counter chat"
            className="rounded-xl border-1.5 border-ink/25 bg-cream p-2 text-ink-muted hover:border-ink hover:text-ink transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* API Key Notice (graceful first-launch guide) */}
      {!hasGeminiKey && (
        <div
          className={`${
            isMaximized ? "mx-auto w-[calc(100%-1.5rem)] max-w-7xl" : "mx-3"
          } mt-3 rounded-2xl border-2 border-dashed border-coral/60 bg-coral-soft px-3.5 py-2.5 text-xs text-ink`}
        >
          <p className="font-semibold text-coral flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Demo mode — add GEMINI_API_KEY to chat live
          </p>
          <p className="mt-0.5 text-ink-muted leading-relaxed">
            You can browse trips, edit the Family Passport, stamp favorites, and
            compare brochures right now.{" "}
            <button
              type="button"
              onClick={onOpenSettings}
              className="underline font-semibold text-teal-dark hover:text-coral cursor-pointer"
            >
              Open setup status
            </button>
          </p>
        </div>
      )}

      {/* Active Trip Context Ribbon */}
      {tripContext && (
        <div
          className={`${
            isMaximized ? "mx-auto w-[calc(100%-1.5rem)] max-w-7xl" : "mx-3"
          } mt-3 flex items-center justify-between gap-2 rounded-xl border border-teal/40 bg-teal-soft px-3 py-1.5 text-xs text-teal-dark`}
        >
          <span className="truncate font-medium">
            Brochure on desk:{" "}
            <strong className="font-mono">{tripContext.code}</strong>{" "}
            {tripContext.title}
          </span>
          <button
            type="button"
            onClick={onClearTripContext}
            className="rounded-full p-0.5 hover:bg-teal/15 cursor-pointer"
            aria-label="Clear brochure context"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Scrollable Transcript */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4">
        <div
          className={
            isMaximized ? "mx-auto w-full max-w-7xl space-y-4" : "space-y-4"
          }
        >
          {messages.map((msg) => (
            <DialogueCard
              key={msg.id}
              message={msg}
              partnerAName={partnerAName}
              partnerBName={partnerBName}
              isLatestAssistant={msg.id === latestAssistantId && !isSending}
              onQuickReply={(text) => {
                if (text.toLowerCase().includes("back office")) {
                  onPromoteToBackOffice(
                    "Scout 3 hidden-gem summer family regions with shallow lakes or kid-safe pools, holiday parks or cottages, and great rainy-day backups."
                  );
                } else {
                  void onSend(text);
                }
              }}
            />
          ))}

          {isSending && (
            <div className="relative pt-3">
              <div className="absolute top-0 left-3 z-10 rounded-full border-2 border-ink bg-mustard px-2.5 py-0.5 font-display text-[11px] font-semibold text-ink">
                Pip • Checking…
              </div>
              <div className="rounded-2xl rounded-tl-md border-2 border-ink bg-parchment px-4 pb-3 pt-5 text-sm text-ink-muted shadow-[3px_4px_0_rgba(44,38,35,0.1)]">
                <div className="flex items-center gap-2">
                  <span className="inline-flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-teal animate-bounce [animation-delay:0ms]" />
                    <span className="h-2 w-2 rounded-full bg-coral animate-bounce [animation-delay:140ms]" />
                    <span className="h-2 w-2 rounded-full bg-mustard animate-bounce [animation-delay:280ms]" />
                  </span>
                  <span>Flipping through maps &amp; checking your Family Passport…</span>
                </div>
              </div>
            </div>
          )}

          {errorBanner && (
            <div className="rounded-xl border-2 border-coral bg-coral-soft px-3.5 py-2.5 text-xs text-ink">
              <strong className="text-coral">Bureau note:</strong> {errorBanner}
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Composer Footer */}
      <form
        onSubmit={handleSubmit}
        className="border-t-2 border-ink bg-parchment p-3"
      >
        <div
          className={
            isMaximized ? "mx-auto w-full max-w-7xl space-y-2" : "space-y-2"
          }
        >
          {hasUrl && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-teal/40 bg-teal-soft px-2.5 py-1 text-[11px] font-medium text-teal-dark">
              <Link2 className="w-3.5 h-3.5" />
              Listing URL detected — Pip will read &amp; vet it against your dossier
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              id="counter-chat-input"
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              placeholder="Ask Pip about regions, tweak your dossier, or paste a listing URL…"
              className="flex-1 resize-none rounded-2xl border-2 border-ink/25 bg-cream px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink-faint focus:border-teal focus:outline-none focus:bg-parchment transition-colors"
            />
            <button
              id="counter-send-btn"
              type="submit"
              disabled={isSending || !draft.trim()}
              className="bureau-btn inline-flex h-[46px] shrink-0 items-center justify-center rounded-2xl bg-teal px-4 text-parchment disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Send message to Pip"
            >
              <SendHorizontal className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-ink-faint">
            <span>Enter to send · Shift+Enter for new line</span>
            {draft.trim().length > 12 && (
              <button
                type="button"
                onClick={() => onPromoteToBackOffice(draft.trim())}
                className="inline-flex items-center gap-1 font-medium text-coral hover:text-ink transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                Send to Back Office instead
              </button>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
