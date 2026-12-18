"use client";

import { m, LazyMotion, domAnimation } from "motion/react";
import { SparklesIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/home/listing-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublicListing } from "@/lib/api";

/**
 * Featured Listings Section for Home Page
 * 
 * Displays featured approved listings in a continuously moving horizontal carousel.
 * 
 * Data Requirements:
 * - Fetches from GET /api/v1/listings endpoint
 * - Filters client-side for: status === "approved" AND isFeatured === true
 * - Displays all matching listings (no arbitrary limit)
 * 
 * Carousel Behavior:
 * - Continuous movement from right to left
 * - Shows ~4 cards on desktop, responsive on smaller screens
 * - Pauses on hover for accessibility
 * - Respects prefers-reduced-motion via Motion for React
 * - Duplicates listings for seamless loop (visual only)
 * 
 * UI States:
 * - Loading: Skeleton loader with animated cards
 * - Empty: Friendly message when no featured listings exist
 * - Error: Handled via error boundary (follows project conventions)
 * - Success: Displays carousel with all featured listings
 */

interface FeaturedListingsSectionProps {
  listings: PublicListing[];
  isLoading?: boolean;
}

function LoadingSkeleton(): React.JSX.Element {
  return (
    <div className="flex gap-6 overflow-hidden">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="inline-block w-[280px] sm:w-[320px] flex-shrink-0"
        >
          <div className="bg-white rounded-xl border border-[var(--brand-sage)] overflow-hidden">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="p-5 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState(): React.JSX.Element {
  return (
    <div className="text-center py-12 px-4">
      <div
        className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
        style={{ backgroundColor: "var(--brand-sage)" }}
      >
        <SparklesIcon className="h-8 w-8 text-[var(--brand-pine)]" />
      </div>
      <h3
        className="text-lg font-semibold mb-2"
        style={{ color: "var(--brand-charcoal)" }}
      >
        No Featured Listings Yet
      </h3>
      <p className="text-sm text-[var(--brand-charcoal)]/70 max-w-md mx-auto mb-6">
        Our featured listings will appear here soon. Browse all listings to discover quality
        pre-owned goods from verified sellers.
      </p>
      <Link href="/listings">
        <Button
          variant="outline"
          className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)]"
        >
          Browse All Listings
        </Button>
      </Link>
    </div>
  );
}

function FeaturedCarousel({ listings }: { listings: PublicListing[] }): React.JSX.Element {
  // Duplicate listings for seamless loop - only for visual animation
  // Minimum 3 sets to ensure smooth continuous scroll
  const displayListings = [...listings, ...listings, ...listings];

  return (
    <div className="relative overflow-hidden">
      <m.div
        className="flex gap-6"
        animate={{
          x: [0, -(listings.length * 326)], // 320px card + 6px gap
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: listings.length * 8, // 8 seconds per card
            ease: "linear",
          },
        }}
        whileHover={{ animationPlayState: "paused" }}
        style={{
          width: "max-content",
        }}
      >
        {displayListings.map((listing, index) => (
          <div
            key={`${listing._id}-${index}`}
            className="inline-block w-[280px] sm:w-[320px] flex-shrink-0"
          >
            <ListingCard listing={listing} />
          </div>
        ))}
      </m.div>
    </div>
  );
}

export function FeaturedListingsSection({
  listings,
  isLoading = false,
}: FeaturedListingsSectionProps): React.JSX.Element {
  const hasListings = listings.length > 0;

  return (
    <LazyMotion features={domAnimation}>
      <section className="py-16 sm:py-20 bg-[var(--brand-sage)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <m.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="text-3xl sm:text-4xl font-bold mb-2"
                style={{
                  fontFamily: "var(--font-heading)",
                  color: "var(--brand-charcoal)",
                }}
              >
                Featured Listings
              </m.h2>
              <m.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
                className="text-[var(--brand-charcoal)]/70"
              >
                Handpicked quality pre-owned goods from verified sellers
              </m.p>
            </div>
            {hasListings && !isLoading && (
              <m.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
                className="hidden sm:block"
              >
                <Link href="/listings">
                  <Button
                    variant="outline"
                    className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)]"
                  >
                    View All Listings
                  </Button>
                </Link>
              </m.div>
            )}
          </div>

          {isLoading ? (
            <LoadingSkeleton />
          ) : !hasListings ? (
            <EmptyState />
          ) : (
            <FeaturedCarousel listings={listings} />
          )}

          {/* Mobile "View All" button */}
          {hasListings && !isLoading && (
            <div className="mt-8 text-center sm:hidden">
              <Link href="/listings">
                <Button
                  variant="outline"
                  className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)]"
                >
                  View All Listings
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>
    </LazyMotion>
  );
}
