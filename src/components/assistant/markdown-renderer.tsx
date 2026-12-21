"use client";

import React from "react";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // Parse markdown into React components
  const renderContent = () => {
    const parts: React.ReactNode[] = [];

    // Split by newlines to handle block elements
    const lines = content.split("\n");
    const processed: React.ReactNode[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Check for heading
      const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = headingMatch[2];
        const className = `font-heading font-semibold ${
          level === 1
            ? "text-base mb-2"
            : level === 2
            ? "text-sm mb-1.5"
            : "text-sm mb-1"
        }`;
        
        processed.push(
          level === 1 ? (
            <h1 key={`heading-${i}`} className={className}>{text}</h1>
          ) : level === 2 ? (
            <h2 key={`heading-${i}`} className={className}>{text}</h2>
          ) : (
            <h3 key={`heading-${i}`} className={className}>{text}</h3>
          )
        );
        continue;
      }

      // Check for list item
      const listMatch = /^([*-]|\d+\.)\s+(.+)$/.exec(line);
      if (listMatch) {
        const text = listMatch[2];
        processed.push(
          <div key={`list-${i}`} className="flex gap-2 mb-1">
            <span className="text-xs mt-0.5">•</span>
            <span className="text-sm flex-1">{parseInlineMarkdown(text)}</span>
          </div>
        );
        continue;
      }

      // Regular paragraph
      if (line.trim()) {
        processed.push(
          <p key={`p-${i}`} className="text-sm mb-2 last:mb-0">
            {parseInlineMarkdown(line)}
          </p>
        );
      } else {
        processed.push(<div key={`space-${i}`} className="h-2" />);
      }
    }

    return processed;
  };

  // Parse inline markdown (bold, code, links)
  const parseInlineMarkdown = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let keyCounter = 0;

    // Combined regex to match bold, code, and links
    const inlineRegex = /(\*\*(.+?)\*\*)|(`(.+?)`)|(\[(.+?)\]\((.+?)\))/g;
    let match;

    while ((match = inlineRegex.exec(text)) !== null) {
      // Add text before match
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }

      if (match[1]) {
        // Bold text
        parts.push(
          <strong key={`bold-${keyCounter++}`} className="font-semibold">
            {match[2]}
          </strong>
        );
      } else if (match[3]) {
        // Inline code
        parts.push(
          <code
            key={`code-${keyCounter++}`}
            className="bg-[var(--brand-charcoal)]/10 px-1.5 py-0.5 rounded text-xs font-mono"
          >
            {match[4]}
          </code>
        );
      } else if (match[5]) {
        // Link
        parts.push(
          <a
            key={`link-${keyCounter++}`}
            href={match[7]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--brand-pine)] underline hover:text-[var(--brand-pine)]/80"
          >
            {match[6]}
          </a>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : [text];
  };

  return <div className="space-y-1">{renderContent()}</div>;
}
