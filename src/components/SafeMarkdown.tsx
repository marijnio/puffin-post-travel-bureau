"use client";

import React from "react";

/**
 * Lightweight, safe Markdown renderer for Pip's dialogue cards and research plans.
 * Supports headings, bullet lists, bold, italic, inline code, and clickable URLs
 * without pulling in dangerous HTML injection.
 */
function renderInline(text: string): React.ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\)|https?:\/\/[^\s)>,]+)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic text-ink-muted">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-linen px-1.5 py-0.5 font-mono text-[0.82em] text-teal-dark"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const mdLink = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (mdLink) {
      return (
        <a
          key={idx}
          href={mdLink[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-teal/60 underline-offset-2 text-teal-dark hover:text-coral transition-colors"
        >
          {mdLink[1]}
        </a>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all underline decoration-teal/60 underline-offset-2 text-teal-dark hover:text-coral transition-colors"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function SafeMarkdown({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key} className="my-2 space-y-1 pl-4 list-disc marker:text-coral">
        {listItems.map((item, i) => (
          <li key={i} className="leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`list-${idx}`);
      return;
    }
    if (/^[-*•]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      listItems.push(line.replace(/^([-*•]|\d+\.)\s+/, ""));
      return;
    }
    flushList(`list-${idx}`);

    if (line.startsWith("### ")) {
      blocks.push(
        <h4 key={idx} className="font-display font-semibold text-sm text-teal-dark mt-3 mb-1">
          {renderInline(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith("## ")) {
      blocks.push(
        <h3 key={idx} className="font-display font-semibold text-base text-ink mt-3 mb-1">
          {renderInline(line.slice(3))}
        </h3>
      );
    } else if (line.startsWith("# ")) {
      blocks.push(
        <h3 key={idx} className="font-display font-semibold text-base text-ink mt-2 mb-1">
          {renderInline(line.slice(2))}
        </h3>
      );
    } else {
      blocks.push(
        <p key={idx} className="leading-relaxed mb-2 last:mb-0">
          {renderInline(line)}
        </p>
      );
    }
  });

  flushList("list-end");

  return <div className="text-[14px] text-ink space-y-1">{blocks}</div>;
}
