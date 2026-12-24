"use client";

import { ExternalLink, Globe, MapPin } from "lucide-react";
import { ActivityPills } from "@/components/counter/ActivityPills";
import { PipMascot } from "@/components/pip/PipMascot";
import { SafeMarkdown } from "@/components/SafeMarkdown";
import type { ChatMessageDTO, PartnerKey } from "@/lib/schemas";

interface DialogueCardProps {
  message: ChatMessageDTO;
  partnerAName: string;
  partnerBName: string;
  isLatestAssistant?: boolean;
  onQuickReply?: (text: string) => void;
}

function partnerLabel(
  key: PartnerKey | null,
  partnerAName: string,
  partnerBName: string
) {
  if (key === "partner_b") return partnerBName;
  return partnerAName;
}

export function DialogueCard({
  message,
  partnerAName,
  partnerBName,
  isLatestAssistant,
  onQuickReply,
}: DialogueCardProps) {
  if (message.role === "user") {
    const speaker = partnerLabel(message.partnerKey, partnerAName, partnerBName);
    const isB = message.partnerKey === "partner_b";
    return (
      <div className="flex flex-col items-end">
        <span className="mb-1 mr-2 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
          {speaker}
        </span>
        <div
          className={`max-w-[88%] rounded-2xl rounded-tr-sm border-2 border-ink px-3.5 py-2.5 text-[14px] leading-relaxed shadow-[2px_3px_0_rgba(44,38,35,0.14)] ${
            isB ? "bg-mustard-soft" : "bg-teal-soft"
          }`}
        >
          <p className="whitespace-pre-wrap break-words text-ink">{message.content}</p>
        </div>
      </div>
    );
  }

  const webCitations = message.citations.filter((c) => c.sourceType === "web");
  const mapsCitations = message.citations.filter((c) => c.sourceType === "maps");

  return (
    <div className="relative pt-4">
      {/* Floating retro dialogue name tag with per-message Pip expression avatar */}
      <div className="absolute top-0 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-teal pl-1 pr-2.5 py-0.5 font-display text-[11px] font-semibold tracking-wide text-parchment shadow-[1px_2px_0_rgba(44,38,35,0.2)]">
        <PipMascot mood={message.mood ?? "welcoming"} size="xs" variant="avatar" />
        Pip • Travel Clerk
      </div>

      {/* Chunky cream dialogue card with subtle pointer tail */}
      <div className="relative min-w-0 rounded-2xl rounded-tl-md border-2 border-ink bg-parchment px-4 pb-3.5 pt-5 shadow-[3px_4px_0_rgba(44,38,35,0.14)]">
        <ActivityPills pills={message.activityPills} />
        <SafeMarkdown content={message.content} />

        {/* Grounding citations: Web + Google Maps attributions */}
        {(webCitations.length > 0 || mapsCitations.length > 0) && (
          <div className="mt-3 border-t border-dashed border-ink/20 pt-2.5 space-y-1.5">
            {mapsCitations.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-ink-muted mr-1">
                  <MapPin className="w-3 h-3 text-coral" />
                  Google Maps
                </span>
                {mapsCitations.slice(0, 6).map((c, idx) => (
                  <a
                    key={`map-${idx}`}
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-coral/40 bg-coral-soft px-2 py-0.5 text-[11px] font-medium text-ink hover:border-coral transition-colors"
                  >
                    <span className="truncate max-w-[160px]">{c.title}</span>
                    <ExternalLink className="w-2.5 h-2.5 shrink-0 text-coral" />
                  </a>
                ))}
              </div>
            )}

            {webCitations.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-ink-muted mr-1">
                  <Globe className="w-3 h-3 text-teal" />
                  Sources
                </span>
                {webCitations.slice(0, 5).map((c, idx) => (
                  <a
                    key={`web-${idx}`}
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-linen/70 px-2 py-0.5 text-[11px] text-ink-muted hover:text-ink hover:border-teal transition-colors"
                  >
                    <span className="truncate max-w-[150px]">{c.title}</span>
                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Intake Chips (clickable quick replies on latest Pip message) */}
      {isLatestAssistant &&
        message.quickReplies &&
        message.quickReplies.length > 0 &&
        onQuickReply && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 pl-1">
            {message.quickReplies.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onQuickReply(chip)}
                className="rounded-full border-1.5 border-ink/30 bg-parchment px-3 py-1.5 text-[12px] font-medium text-teal-dark hover:border-teal hover:bg-teal-soft transition-all cursor-pointer shadow-[0_2px_0_rgba(44,38,35,0.08)]"
              >
                {chip}
              </button>
            ))}
          </div>
        )}
    </div>
  );
}
