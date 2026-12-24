"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeftRight,
  BookOpen,
  Compass,
  Map as MapIcon,
  MessageCircle,
  Settings,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  CounterPane,
  type CounterWidthMode,
} from "@/components/counter/CounterPane";
import { FamilyPassport } from "@/components/dossier/FamilyPassport";
import { PipMascot } from "@/components/pip/PipMascot";
import { BackOfficePanel } from "@/components/research/BackOfficePanel";
import { SettingsModal } from "@/components/settings/SettingsModal";
import { CompareMatrix } from "@/components/trips/CompareMatrix";
import { TripBoard } from "@/components/trips/TripBoard";
import { TripDetailView } from "@/components/trips/TripDetailView";
import { playPaperRustle, playStampThud, playWarmChime } from "@/lib/sound";
import type {
  BureauSettingsDTO,
  BureauStateDTO,
  FamilyDossier,
  PartnerKey,
  PipMood,
  RefreshHints,
  ResearchJobDTO,
  StampValue,
  TripProposalDTO,
} from "@/lib/schemas";

type ArchiveTab = "board" | "backoffice" | "passport" | "compare";

export function BureauWorkspace({
  initialState,
}: {
  initialState: BureauStateDTO;
}) {
  const [state, setState] = useState<BureauStateDTO>(initialState);
  const [activePartner, setActivePartner] = useState<PartnerKey>("partner_a");
  const [activeTab, setActiveTab] = useState<ArchiveTab>("board");
  const [mobileView, setMobileView] = useState<"archive" | "counter">("archive");
  const [counterWidth, setCounterWidth] = useState<CounterWidthMode>("standard");
  const [lastSplitWidth, setLastSplitWidth] = useState<"standard" | "wide">("standard");
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(
    initialState.trips.slice(0, 2).map((t) => t.id)
  );
  const [mood, setMood] = useState<PipMood>("welcoming");
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [tripContextId, setTripContextId] = useState<string | null>(null);
  const [draftOverride, setDraftOverride] = useState("");
  const [researchPrefill, setResearchPrefill] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState<{ msg: string; mood?: PipMood } | null>(null);

  const showToast = useCallback((msg: string, toastMood?: PipMood) => {
    setToast({ msg, mood: toastMood });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3800);
  }, []);

  // Load saved household partner preference from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("puffin-active-partner");
      if (saved === "partner_a" || saved === "partner_b") {
        setActivePartner(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Load saved desktop counter width mode from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("puffin-counter-width");
      if (saved === "standard" || saved === "wide") {
        setCounterWidth(saved);
        setLastSplitWidth(saved);
      } else if (saved === "maximized") {
        setCounterWidth("maximized");
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const changeCounterWidth = useCallback(
    (mode: CounterWidthMode) => {
      setCounterWidth(mode);
      if (mode !== "maximized") {
        setLastSplitWidth(mode);
      }
      playPaperRustle(state.settings.soundEnabled);
      try {
        window.localStorage.setItem("puffin-counter-width", mode);
      } catch {
        // ignore storage errors
      }
    },
    [state.settings.soundEnabled]
  );

  // Restore split view when pressing Escape while maximized (unless typing or in Settings modal)
  useEffect(() => {
    if (counterWidth !== "maximized" || showSettings) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const el = document.activeElement as HTMLElement | null;
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable)
      ) {
        return;
      }
      changeCounterWidth(lastSplitWidth);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [counterWidth, showSettings, lastSplitWidth, changeCounterWidth]);

  const switchPartner = (key: PartnerKey) => {
    setActivePartner(key);
    playPaperRustle(state.settings.soundEnabled);
    try {
      window.localStorage.setItem("puffin-active-partner", key);
    } catch {
      // ignore
    }
  };

  const refetchBureau = useCallback(async () => {
    const res = await fetch("/api/bureau", { cache: "no-store" });
    if (res.ok) {
      const fresh = (await res.json()) as BureauStateDTO;
      setState(fresh);
    }
  }, []);

  // Poll active Back Office Deep Research jobs every 4.5s
  const hasPollingJob = state.researchJobs.some(
    (j) => j.status === "planning" || j.status === "in_progress"
  );

  useEffect(() => {
    if (!hasPollingJob) return;
    setMood("scouting");

    const interval = setInterval(async () => {
      const jobsToPoll = state.researchJobs.filter(
        (j) => j.status === "planning" || j.status === "in_progress"
      );
      for (const job of jobsToPoll) {
        try {
          const res = await fetch(`/api/research/${job.id}`, {
            cache: "no-store",
          });
          if (!res.ok) continue;
          const data = (await res.json()) as {
            job: ResearchJobDTO;
            createdTrips?: TripProposalDTO[];
          };
          setState((prev) => {
            const updatedJobs = prev.researchJobs.map((j) =>
              j.id === data.job.id ? data.job : j
            );
            let updatedTrips = prev.trips;
            if (data.createdTrips && data.createdTrips.length > 0) {
              const existingIds = new Set(prev.trips.map((t) => t.id));
              const brandNew = data.createdTrips.filter(
                (t) => !existingIds.has(t.id)
              );
              updatedTrips = [...brandNew, ...prev.trips];
            }
            return { ...prev, researchJobs: updatedJobs, trips: updatedTrips };
          });

          if (data.job.status === "awaiting_approval") {
            setMood("excited");
            playWarmChime(state.settings.soundEnabled);
            showToast("Pip drafted a Back Office scouting plan for your review!");
          } else if (data.job.status === "completed") {
            setMood("stamp_approved");
            playWarmChime(state.settings.soundEnabled);
            showToast(
              `Fresh brochures stamped! (${data.job.createdTripIds.length} added to your Trip Board)`
            );
          }
        } catch {
          // retry next tick
        }
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [hasPollingJob, state.researchJobs, state.settings.soundEnabled, showToast]);

  const handleSendChat = async (message: string) => {
    setIsSending(true);
    setChatError(null);
    playPaperRustle(state.settings.soundEnabled);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          partnerKey: activePartner,
          tripContextId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setChatError(data.error || "Pip could not reply right now.");
        setMood("welcoming");
        return;
      }

      const hints: RefreshHints = data.refreshHints || {
        dossierUpdated: false,
        tripCreatedIds: [],
        tripUpdatedIds: [],
        stayVettedTripIds: [],
      };

      setState((prev) => ({
        ...prev,
        chatMessages: [
          ...prev.chatMessages,
          data.userMessage,
          data.assistantMessage,
        ],
      }));
      setMood(data.assistantMessage.mood || "welcoming");
      playWarmChime(state.settings.soundEnabled);

      if (
        hints.dossierUpdated ||
        hints.tripCreatedIds.length > 0 ||
        hints.tripUpdatedIds.length > 0 ||
        hints.stayVettedTripIds.length > 0
      ) {
        await refetchBureau();
        if (hints.tripCreatedIds.length > 0) {
          showToast("Pip stamped a brand-new Trip Brochure onto your board!");
        } else if (hints.dossierUpdated) {
          showToast("Family Passport updated by Pip!");
        } else if (hints.stayVettedTripIds.length > 0) {
          showToast("Vetted listing saved to your brochure!");
        }
      }
    } catch {
      setChatError("Could not reach the local server.");
    } finally {
      setIsSending(false);
    }
  };

  const handleResetThread = async () => {
    const res = await fetch("/api/chat", { method: "DELETE" });
    if (res.ok) {
      const data = await res.json();
      setState((prev) => ({
        ...prev,
        settings: data.settings,
        chatMessages: data.chatMessages,
      }));
      setTripContextId(null);
      setMood("welcoming");
      playPaperRustle(state.settings.soundEnabled);
    }
  };

  const handleStamp = async (tripId: string, stamp: StampValue | null) => {
    playStampThud(state.settings.soundEnabled);
    const res = await fetch(`/api/trips/${tripId}/stamp`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partnerKey: activePartner, stamp }),
    });
    if (res.ok) {
      const { stamps } = (await res.json()) as { stamps: TripProposalDTO["stamps"] };
      const targetTrip = state.trips.find((t) => t.id === tripId);
      setState((prev) => ({
        ...prev,
        trips: prev.trips.map((t) => (t.id === tripId ? { ...t, stamps } : t)),
      }));
      const bothLoved =
        stamps.some((s) => s.partnerKey === "partner_a" && s.stamp === "loved_it") &&
        stamps.some((s) => s.partnerKey === "partner_b" && s.stamp === "loved_it");
      if (bothLoved && stamp === "loved_it") {
        setMood("celebrating");
        playWarmChime(state.settings.soundEnabled);
        showToast(
          `Both ${state.settings.partnerAName} & ${state.settings.partnerBName} loved ${targetTrip?.title ?? "this trip"}! Mutual Match!`,
          "celebrating"
        );
      } else if (stamp === "loved_it") {
        setMood("excited");
      } else if (stamp === "shortlist") {
        setMood("stamp_approved");
      }
    } else {
      showToast("Could not save rubber stamp — please retry.", "rainy_day");
    }
  };

  const handleAddNote = async (tripId: string, content: string) => {
    const res = await fetch(`/api/trips/${tripId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partnerKey: activePartner, content }),
    });
    if (res.ok) {
      const { note } = await res.json();
      playPaperRustle(state.settings.soundEnabled);
      setState((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === tripId ? { ...t, notes: [note, ...t.notes] } : t
        ),
      }));
    } else {
      showToast("Could not pin sticky note — please retry.");
    }
  };

  const handleDeleteNote = async (tripId: string, noteId: string) => {
    const res = await fetch(
      `/api/trips/${tripId}/notes?noteId=${encodeURIComponent(noteId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setState((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === tripId
            ? { ...t, notes: t.notes.filter((n) => n.id !== noteId) }
            : t
        ),
      }));
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    const res = await fetch(`/api/trips/${tripId}`, { method: "DELETE" });
    if (res.ok) {
      setState((prev) => ({
        ...prev,
        trips: prev.trips.filter((t) => t.id !== tripId),
      }));
      setCompareIds((prev) => prev.filter((id) => id !== tripId));
      setSelectedTripId(null);
      showToast("Brochure removed from the board.");
    }
  };

  const handleSaveDossier = async (dossier: FamilyDossier): Promise<boolean> => {
    const res = await fetch("/api/dossier", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dossier),
    });
    if (res.ok) {
      const data = await res.json();
      setState((prev) => ({ ...prev, dossier: data.dossier }));
      setMood("stamp_approved");
      playStampThud(state.settings.soundEnabled);
      showToast("Family Passport stamped & saved!");
      return true;
    }
    showToast("Could not save Family Passport — please retry.");
    return false;
  };

  const handleSaveSettings = async (patch: Partial<BureauSettingsDTO>) => {
    const res = await fetch("/api/bureau", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      setState((prev) => ({ ...prev, settings: data.settings }));
      showToast("Desk settings saved.");
    }
  };

  const handleLoadDemo = async (reset = false) => {
    const res = await fetch("/api/seed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reset }),
    });
    if (res.ok) {
      const data = await res.json();
      setState(data.state);
      setCompareIds(data.state.trips.slice(0, 2).map((t: TripProposalDTO) => t.id));
      setSelectedTripId(null);
      setActiveTab("board");
      setMood("excited");
      playWarmChime(state.settings.soundEnabled);
      showToast(reset ? "Demo bureau freshly reset!" : "Demo brochures loaded!");
    }
  };

  const handleToggleCompare = (tripId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(tripId)) return prev.filter((id) => id !== tripId);
      if (prev.length >= 3) return [...prev.slice(1), tripId];
      return [...prev, tripId];
    });
  };

  const selectedTrip = selectedTripId
    ? state.trips.find((t) => t.id === selectedTripId) ?? null
    : null;
  const tripContext = tripContextId
    ? state.trips.find((t) => t.id === tripContextId) ?? null
    : null;

  const activeResearchCount = state.researchJobs.filter(
    (j) =>
      j.status === "planning" ||
      j.status === "awaiting_approval" ||
      j.status === "in_progress" ||
      j.status === "synthesizing"
  ).length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Warm Wooden Bureau Top Header */}
      <header className="sticky top-0 z-30 border-b-2 border-ink bg-parchment/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand Crest */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-ink bg-teal-soft shadow-[2px_2px_0_#2C2623]">
              <img
                src="/images/pip/avatar.png"
                alt="Pip the Puffin"
                width={40}
                height={40}
                className="h-10 w-10 object-contain scale-105"
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold leading-none text-ink truncate">
                Puffin Post Travel Bureau
              </h1>
              <p className="mt-0.5 hidden sm:block font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                Family Summer Dispatch · {state.dossier.departureCity}
              </p>
            </div>
          </div>

          {/* Right Controls: Active Scout pill, Partner Switcher, SFX, Settings */}
          <div className="flex items-center gap-2">
            {activeResearchCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (counterWidth === "maximized") {
                    changeCounterWidth(lastSplitWidth);
                  }
                  setActiveTab("backoffice");
                  setSelectedTripId(null);
                  setMobileView("archive");
                }}
                className="hidden md:inline-flex items-center gap-1.5 rounded-full border-2 border-coral bg-coral-soft px-3 py-1 text-xs font-semibold text-coral cursor-pointer"
              >
                <span className="h-2 w-2 rounded-full bg-coral animate-pulse" />
                Back Office ({activeResearchCount})
              </button>
            )}

            {/* Household Partner Profile Switcher (zero login friction) */}
            <div
              className="inline-flex items-center rounded-full border-2 border-ink bg-linen p-0.5"
              role="group"
              aria-label="Active household partner"
            >
              <button
                id="switch-partner-a"
                type="button"
                onClick={() => switchPartner("partner_a")}
                className={`rounded-full px-2.5 sm:px-3 py-1 font-display text-xs font-semibold transition-colors cursor-pointer ${
                  activePartner === "partner_a"
                    ? "bg-teal text-parchment shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {state.settings.partnerAName}
              </button>
              <button
                id="switch-partner-b"
                type="button"
                onClick={() => switchPartner("partner_b")}
                className={`rounded-full px-2.5 sm:px-3 py-1 font-display text-xs font-semibold transition-colors cursor-pointer ${
                  activePartner === "partner_b"
                    ? "bg-coral text-parchment shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {state.settings.partnerBName}
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                handleSaveSettings({ soundEnabled: !state.settings.soundEnabled })
              }
              title={
                state.settings.soundEnabled ? "Mute bureau SFX" : "Enable gentle SFX"
              }
              className="rounded-xl border-1.5 border-ink/25 bg-cream p-2 text-ink-muted hover:border-ink hover:text-ink cursor-pointer"
            >
              {state.settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-teal" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              id="open-settings-btn"
              type="button"
              onClick={() => setShowSettings(true)}
              title="Bureau Settings & Demo Data"
              className="rounded-xl border-1.5 border-ink/25 bg-cream p-2 text-ink-muted hover:border-ink hover:text-ink cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile/Tablet View Switcher */}
        <div className="flex lg:hidden border-t border-ink/15 bg-cream px-4 py-1.5 gap-2">
          <button
            type="button"
            onClick={() => setMobileView("archive")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-1.5 font-display text-xs font-semibold cursor-pointer ${
              mobileView === "archive"
                ? "bg-teal text-parchment border border-ink"
                : "text-ink-muted"
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Bureau Archive ({state.trips.length})
          </button>
          <button
            type="button"
            onClick={() => setMobileView("counter")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-1.5 font-display text-xs font-semibold cursor-pointer ${
              mobileView === "counter"
                ? "bg-coral text-parchment border border-ink"
                : "text-ink-muted"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Pip Counter
          </button>
        </div>
      </header>

      {/* Main Split-Pane Living Bureau Workspace */}
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-4 sm:px-6">
        <div
          className={
            counterWidth === "maximized"
              ? "grid grid-cols-1 gap-5 items-start"
              : counterWidth === "wide"
                ? "grid grid-cols-1 lg:grid-cols-[minmax(540px,58%)_1fr] xl:grid-cols-[minmax(640px,56%)_1fr] gap-5 items-start"
                : "grid grid-cols-1 lg:grid-cols-[430px_1fr] xl:grid-cols-[440px_1fr] gap-5 items-start"
          }
        >
          {/* LEFT: The Counter (Agentic AI Clerk) */}
          <div
            className={`${
              mobileView === "counter" ? "block" : "hidden"
            } lg:block lg:sticky lg:top-[76px] lg:h-[calc(100vh-96px)] min-w-0`}
          >
            <CounterPane
              messages={state.chatMessages}
              mood={mood}
              isSending={isSending}
              hasGeminiKey={state.capabilities.hasGeminiKey}
              clerkModel={state.capabilities.clerkModel}
              activePartner={activePartner}
              partnerAName={state.settings.partnerAName}
              partnerBName={state.settings.partnerBName}
              soundEnabled={state.settings.soundEnabled}
              counterWidth={counterWidth}
              tripContext={tripContext}
              draftOverride={draftOverride}
              errorBanner={chatError}
              onChangeCounterWidth={changeCounterWidth}
              onClearDraftOverride={() => setDraftOverride("")}
              onClearTripContext={() => setTripContextId(null)}
              onSend={handleSendChat}
              onResetThread={handleResetThread}
              onPromoteToBackOffice={(prompt) => {
                if (counterWidth === "maximized") {
                  changeCounterWidth(lastSplitWidth);
                }
                setResearchPrefill(prompt);
                setActiveTab("backoffice");
                setSelectedTripId(null);
                setMobileView("archive");
              }}
              onOpenSettings={() => setShowSettings(true)}
            />
          </div>

          {/* RIGHT: The Bureau Archive */}
          <div
            className={`${
              mobileView === "archive" ? "block" : "hidden"
            } ${
              counterWidth === "maximized" ? "lg:hidden" : "lg:block"
            } space-y-4 min-w-0 @container`}
          >
            {/* Archive Tab Navigation */}
            <nav
              aria-label="Bureau Archive views"
              className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink bg-linen/90 p-1.5 shadow-[3px_3px_0_rgba(44,38,35,0.1)]"
            >
              {(
                [
                  ["board", "Trip Board", MapIcon, state.trips.length],
                  ["backoffice", "Back Office", Compass, activeResearchCount || null],
                  ["passport", "Family Passport", BookOpen, null],
                  ["compare", "Compare", ArrowLeftRight, compareIds.length >= 2 ? compareIds.length : null],
                ] as const
              ).map(([key, label, Icon, badge]) => {
                const isActive = activeTab === key && !(key === "board" && selectedTrip);
                const highlight = activeTab === key;
                return (
                  <button
                    key={key}
                    id={`tab-${key}`}
                    type="button"
                    onClick={() => {
                      setActiveTab(key);
                      if (key !== "board") setSelectedTripId(null);
                      if (key === "board" && isActive) setSelectedTripId(null);
                      playPaperRustle(state.settings.soundEnabled);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-display text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      highlight
                        ? "bg-parchment text-ink border-2 border-ink shadow-[0_2px_0_#2C2623]"
                        : "text-ink-muted hover:text-ink border-2 border-transparent"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-teal-dark" />
                    <span>{label}</span>
                    {badge !== null && (
                      <span className="rounded-full bg-mustard-soft border border-ink/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink leading-none">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Active View Content */}
            {activeTab === "board" && selectedTrip ? (
              <TripDetailView
                trip={selectedTrip}
                dossier={state.dossier}
                activePartner={activePartner}
                partnerAName={state.settings.partnerAName}
                partnerBName={state.settings.partnerBName}
                hasBrowserMapsKey={state.capabilities.hasBrowserMapsKey}
                hasGeminiKey={state.capabilities.hasGeminiKey}
                onBack={() => setSelectedTripId(null)}
                onStamp={handleStamp}
                onAddNote={handleAddNote}
                onDeleteNote={handleDeleteNote}
                onDeleteTrip={handleDeleteTrip}
                onAskPipRefine={(trip) => {
                  setTripContextId(trip.id);
                  setDraftOverride(
                    `Can you refine our ${trip.title} brochure? Specifically, suggest a gentler rainy-day backup and double-check our drive stopover.`
                  );
                  setMobileView("counter");
                }}
                onTripUpdated={(updated) => {
                  setState((prev) => ({
                    ...prev,
                    trips: prev.trips.map((t) =>
                      t.id === updated.id ? updated : t
                    ),
                  }));
                  showToast("Vetted stay added to brochure!");
                }}
              />
            ) : activeTab === "board" ? (
              <TripBoard
                trips={state.trips}
                activePartner={activePartner}
                partnerAName={state.settings.partnerAName}
                partnerBName={state.settings.partnerBName}
                maxDriveHoursPerDay={state.dossier.maxDriveHoursPerDay}
                compareIds={compareIds}
                onToggleCompare={handleToggleCompare}
                onOpenCompare={() => setActiveTab("compare")}
                onOpenTrip={(id) => {
                  setSelectedTripId(id);
                  playPaperRustle(state.settings.soundEnabled);
                }}
                onStamp={handleStamp}
                onLoadDemo={() => handleLoadDemo(false)}
                onOpenBackOffice={() => setActiveTab("backoffice")}
              />
            ) : activeTab === "backoffice" ? (
              <BackOfficePanel
                jobs={state.researchJobs}
                trips={state.trips}
                deepResearchAgent={state.capabilities.deepResearchAgent}
                hasGeminiKey={state.capabilities.hasGeminiKey}
                prefillPrompt={researchPrefill}
                onClearPrefill={() => setResearchPrefill("")}
                onJobCreatedOrUpdated={(job, createdTrips) => {
                  setState((prev) => {
                    const exists = prev.researchJobs.some((j) => j.id === job.id);
                    const nextJobs = exists
                      ? prev.researchJobs.map((j) => (j.id === job.id ? job : j))
                      : [job, ...prev.researchJobs];
                    let nextTrips = prev.trips;
                    if (createdTrips && createdTrips.length > 0) {
                      const ids = new Set(prev.trips.map((t) => t.id));
                      nextTrips = [
                        ...createdTrips.filter((t) => !ids.has(t.id)),
                        ...prev.trips,
                      ];
                    }
                    return { ...prev, researchJobs: nextJobs, trips: nextTrips };
                  });
                  setMood("scouting");
                }}
                onOpenTrip={(id) => {
                  setSelectedTripId(id);
                  setActiveTab("board");
                }}
              />
            ) : activeTab === "passport" ? (
              <FamilyPassport
                dossier={state.dossier}
                onSave={handleSaveDossier}
              />
            ) : (
              <CompareMatrix
                trips={state.trips}
                compareIds={compareIds}
                partnerAName={state.settings.partnerAName}
                partnerBName={state.settings.partnerBName}
                maxDriveHoursPerDay={state.dossier.maxDriveHoursPerDay}
                onToggleCompare={handleToggleCompare}
                onOpenTrip={(id) => {
                  setSelectedTripId(id);
                  setActiveTab("board");
                }}
              />
            )}
          </div>
        </div>
      </main>

      {/* Cozy Toast Notification */}
      {toast && (
        <div className="pip-pop-in fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border-2 border-ink bg-mustard px-4 py-2.5 font-display text-sm font-semibold text-ink shadow-[3px_4px_0_#2C2623] max-w-md">
          {toast.mood && (
            <PipMascot mood={toast.mood} size="sm" variant="sticker" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={state.settings}
          capabilities={state.capabilities}
          onClose={() => setShowSettings(false)}
          onSaveSettings={handleSaveSettings}
          onLoadDemo={handleLoadDemo}
        />
      )}
    </div>
  );
}
