"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Globe,
  MapPin,
  Link2,
  BookOpen,
  FilePlus2,
  ShieldCheck,
} from "lucide-react";
import type { ActivityPill } from "@/lib/schemas";

function pillIcon(tool: string) {
  if (tool === "google_search") return <Globe className="w-3.5 h-3.5" />;
  if (tool === "google_maps") return <MapPin className="w-3.5 h-3.5" />;
  if (tool === "url_context") return <Link2 className="w-3.5 h-3.5" />;
  if (tool === "update_family_dossier") return <BookOpen className="w-3.5 h-3.5" />;
  if (tool === "save_trip_proposal") return <FilePlus2 className="w-3.5 h-3.5" />;
  if (tool === "save_vetted_stay") return <ShieldCheck className="w-3.5 h-3.5" />;
  return <CheckCircle2 className="w-3.5 h-3.5" />;
}

export function ActivityPills({ pills }: { pills: ActivityPill[] }) {
  const [expanded, setExpanded] = useState(false);
  if (!pills || pills.length === 0) return null;

  return (
    <div className="mb-2.5">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 bg-linen/90 px-2.5 py-1 text-[11px] font-medium text-ink-muted hover:bg-mustard-soft hover:text-ink transition-colors"
      >
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-teal" />
        <span>
          {pills.length} Bureau {pills.length === 1 ? "action" : "actions"}
        </span>
        {expanded ? (
          <ChevronUp className="w-3 h-3" />
        ) : (
          <ChevronDown className="w-3 h-3" />
        )}
      </button>

      {expanded && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {pills.map((pill, idx) => (
            <span
              key={`${pill.tool}-${idx}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                pill.status === "error"
                  ? "border-coral/50 bg-coral-soft text-coral"
                  : pill.status === "warn"
                    ? "border-mustard bg-mustard-soft text-ink"
                    : "border-teal/35 bg-teal-soft text-teal-dark"
              }`}
              title={pill.detail}
            >
              {pill.status === "error" ? (
                <AlertTriangle className="w-3.5 h-3.5" />
              ) : (
                pillIcon(pill.tool)
              )}
              <span>{pill.label}</span>
              {pill.detail && (
                <span className="opacity-75 font-mono text-[10px] break-words">
                  · {pill.detail}
                </span>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
