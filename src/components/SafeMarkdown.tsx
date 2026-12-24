"use client";

import React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const PIP_META_COMMENT_REGEX = /<!--\s*PIP_META\b[\s\S]*?-->/gi;

function safeUrlTransform(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed, "https://example.invalid");
    if (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:"
    ) {
      return trimmed;
    }
    return "";
  } catch {
    return "";
  }
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h3 className="font-display font-semibold text-base text-ink mt-3 mb-1.5 first:mt-0">
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h3 className="font-display font-semibold text-[15px] text-ink mt-3 mb-1.5 first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 className="font-display font-semibold text-sm text-teal-dark mt-2.5 mb-1 first:mt-0">
      {children}
    </h4>
  ),
  h4: ({ children }) => (
    <h5 className="font-display font-semibold text-[13px] text-teal-dark mt-2 mb-1 first:mt-0">
      {children}
    </h5>
  ),
  h5: ({ children }) => (
    <h6 className="font-semibold text-[13px] text-ink mt-2 mb-0.5 first:mt-0">
      {children}
    </h6>
  ),
  h6: ({ children }) => (
    <h6 className="font-semibold text-[12px] uppercase tracking-wide text-ink-muted mt-2 mb-0.5 first:mt-0">
      {children}
    </h6>
  ),
  p: ({ children }) => (
    <p className="leading-relaxed mb-2 last:mb-0">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-ink-muted">{children}</em>,
  del: ({ children }) => (
    <del className="line-through text-ink-muted">{children}</del>
  ),
  ul: ({ children, className }) => {
    const isTaskList = className?.includes("contains-task-list");
    return (
      <ul
        className={`my-1.5 space-y-1 ${
          isTaskList
            ? "list-none pl-1"
            : "pl-5 list-disc marker:text-coral [&_ul]:list-[circle] [&_ul]:my-1"
        }`}
      >
        {children}
      </ul>
    );
  },
  ol: ({ children }) => (
    <ol className="my-1.5 space-y-1 pl-5 list-decimal marker:text-teal-dark marker:font-semibold [&_ol]:my-1">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="leading-relaxed [&>p]:mb-1 [&>p:last-child]:mb-0">
      {children}
    </li>
  ),
  input: ({ type, checked, ...props }) => {
    if (type === "checkbox") {
      return (
        <input
          type="checkbox"
          checked={Boolean(checked)}
          readOnly
          className="mr-1.5 accent-teal align-middle"
          {...props}
        />
      );
    }
    return null;
  },
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-3 border-teal/50 bg-teal-soft/45 rounded-r-xl pl-3 pr-2.5 py-1.5 text-ink-muted italic [&>p]:mb-1 [&>p:last-child]:mb-0">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-xl border border-ink/15 bg-linen px-3 py-2.5 font-mono text-[12.5px] leading-relaxed text-ink [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit [&_code]:text-[length:inherit] [&_code]:rounded-none">
      {children}
    </pre>
  ),
  code: ({ children, className }) => (
    <code
      className={`rounded bg-linen px-1.5 py-0.5 font-mono text-[0.82em] text-teal-dark break-words ${
        className ?? ""
      }`}
    >
      {children}
    </code>
  ),
  hr: () => <hr className="my-3 border-0 border-t border-dashed border-ink/25" />,
  a: ({ href, children }) => {
    if (!href) {
      return <span>{children}</span>;
    }
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="break-words underline decoration-teal/60 underline-offset-2 text-teal-dark hover:text-coral transition-colors"
      >
        {children}
      </a>
    );
  },
  table: ({ children }) => (
    <div className="my-2.5 max-w-full overflow-x-auto rounded-xl border border-ink/20 bg-cream/60">
      <table className="w-full border-collapse text-left text-[13px]">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-linen/90 border-b border-ink/20">{children}</thead>
  ),
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr className="even:bg-parchment/60">{children}</tr>,
  th: ({ children }) => (
    <th className="px-3 py-2 font-display font-semibold text-teal-dark whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 border-t border-ink/10 align-top">
      {children}
    </td>
  ),
  img: ({ src, alt }) => {
    if (!src || typeof src !== "string") return null;
    const safeSrc = safeUrlTransform(src);
    if (!safeSrc) return null;
    return (
      <img
        src={safeSrc}
        alt={alt ?? ""}
        className="my-2 max-w-full rounded-xl border border-ink/15"
        loading="lazy"
      />
    );
  },
};

/**
 * Safe CommonMark + GFM Markdown renderer for Pip's dialogue cards,
 * listing vet summaries, and Back Office research plans.
 * Renders via React elements (no raw HTML injection) with strict URL filtering.
 */
export function SafeMarkdown({ content }: { content: string }) {
  const sanitized = content.replace(PIP_META_COMMENT_REGEX, "").trim();

  return (
    <div className="min-w-0 text-[14px] text-ink break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={markdownComponents}
        urlTransform={safeUrlTransform}
      >
        {sanitized}
      </ReactMarkdown>
    </div>
  );
}
