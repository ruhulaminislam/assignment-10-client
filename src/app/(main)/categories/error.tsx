"use client";

import { Button } from "@/components/ui/button";

interface CategoriesErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CategoriesError({
  reset,
}: CategoriesErrorProps): React.JSX.Element {
  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="mx-auto max-w-lg bg-white border border-[var(--brand-sage)] rounded-lg p-10 text-center">
          <h1
            className="text-xl font-semibold mb-2"
            style={{
              fontFamily: "var(--font-heading)",
              color: "var(--brand-charcoal)",
            }}
          >
            Couldn&apos;t load categories
          </h1>
          <p className="text-sm text-[var(--brand-charcoal)]/70 mb-6">
            Something went wrong while fetching categories from the
            marketplace. Please try again.
          </p>
          <Button
            onClick={reset}
            className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150"
          >
            Try Again
          </Button>
        </div>
      </div>
    </main>
  );
}
