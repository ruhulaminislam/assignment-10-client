"use client";

import Link from "next/link";
import { AlertTriangleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ListingDetailsErrorProps {
  error: Error & { digest?: string };
  retry: () => void;
}

export default function ListingDetailsError({
  retry,
}: ListingDetailsErrorProps): React.JSX.Element {
  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="mx-auto max-w-lg rounded-xl border border-[var(--brand-sage)] bg-white p-8 sm:p-10 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
            <AlertTriangleIcon
              className="h-7 w-7 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>

          <h1
            className="text-2xl font-semibold tracking-tight text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Couldn&apos;t load listing details
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            Something went wrong while fetching this listing. Please try again.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={retry}
              className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150"
            >
              Try Again
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/listings" />}
              className="border-[var(--brand-pine)] bg-transparent text-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/10 hover:text-[var(--brand-pine)] transition-colors duration-150"
            >
              Browse Listings
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
