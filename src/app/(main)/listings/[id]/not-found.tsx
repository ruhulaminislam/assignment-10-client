import Link from "next/link";
import { ArrowLeftIcon, HomeIcon, Package } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Listing Not Found | Bechedaw.com",
  description:
    "The listing you're looking for could not be found on Bechedaw.com.",
};

export default function ListingNotFound(): React.JSX.Element {
  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="mx-auto max-w-lg rounded-xl border border-[var(--brand-sage)] bg-white p-8 sm:p-10 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
            <Package
              className="h-8 w-8 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>

          <p className="text-sm font-semibold uppercase tracking-wider text-[var(--brand-charcoal)]/55">
            404
          </p>
          <h1
            className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Listing Not Found
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--brand-charcoal)]/70">
            This listing may have been removed, sold, or is no longer available.
            Explore other pre-owned goods from our community.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              nativeButton={false}
              render={<Link href="/listings" />}
              className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/85 transition-colors duration-150"
            >
              <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
              Browse Listings
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/" />}
              className="border-[var(--brand-pine)] bg-transparent text-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/10 hover:text-[var(--brand-pine)] transition-colors duration-150"
            >
              <HomeIcon className="h-4 w-4" aria-hidden="true" />
              Go to Home
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
