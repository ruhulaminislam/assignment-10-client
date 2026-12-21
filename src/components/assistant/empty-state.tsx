"use client";

import { Sparkles } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
      <div className="bg-[var(--brand-sage)] rounded-full p-4 mb-4">
        <Sparkles className="h-8 w-8 text-[var(--brand-pine)]" />
      </div>
      <h3 className="font-heading font-semibold text-base text-[var(--brand-charcoal)] mb-2">
        Welcome to Bechedaw Assistant
      </h3>
      <p className="text-sm text-[var(--brand-charcoal)]/70 mb-4 max-w-xs">
        I'm here to help you discover products, understand listings, and learn
        about the platform.
      </p>
      <div className="bg-[var(--brand-ivory)] border border-[var(--brand-sage)] rounded-lg p-3 text-left w-full space-y-2">
        <p className="text-xs font-semibold text-[var(--brand-charcoal)]">
          Try asking:
        </p>
        <ul className="space-y-1 text-xs text-[var(--brand-charcoal)]/70">
          <li>• "Show me used laptops under 50,000 BDT"</li>
          <li>• "What's the process for selling on Bechedaw?"</li>
          <li>• "Find furniture in Dhaka"</li>
          <li>• "How do I track my orders?"</li>
        </ul>
      </div>
    </div>
  );
}
