"use client";

import { StarIcon, ShieldCheckIcon } from "lucide-react";
import { m, LazyMotion, domAnimation } from "motion/react";
import type { PublicReview } from "@/lib/api";

/**
 * Customer Testimonials Section for Home Page
 * 
 * This component displays customer reviews in a continuous marquee animation with two rows
 * moving in opposite directions. It's designed to work with real review data from the
 * Reviews API (to be implemented in Phase 7).
 * 
 * Data Structure:
 * - Reviews are fetched from the backend with populated reviewer, seller, and listing data
 * - The `isVerifiedPurchase` flag is computed server-side based on order.status === "delivered"
 * - Profile images use the actual user.profileImage field or show an initial fallback
 * - Review dates are formatted from the createdAt timestamp
 * 
 * Animation:
 * - Row 1: Moves continuously from right to left
 * - Row 2: Moves continuously from left to right (opposite direction)
 * - Reviews are duplicated 3x for seamless looping (visual only, no data duplication)
 * - Animation respects prefers-reduced-motion via Motion for React
 * - Duration: 40 seconds per complete cycle
 * 
 * Empty State:
 * - Shows a friendly message when no reviews are available
 * - Maintains consistent spacing and layout with other home sections
 * 
 * @param reviews - Array of PublicReview objects with populated relationships
 */

interface TestimonialsSectionProps {
  reviews: PublicReview[];
}

function TestimonialCard({ review }: { review: PublicReview }): React.JSX.Element {
  const reviewDate = new Date(review.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="inline-block w-[350px] sm:w-[380px] mx-3 flex-shrink-0">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-[var(--brand-sage)] h-full flex flex-col">
        {/* Rating Stars */}
        <div className="flex items-center gap-1 mb-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <StarIcon
              key={index}
              className={`h-4 w-4 ${
                index < review.rating
                  ? "fill-[var(--brand-copper)] text-[var(--brand-copper)]"
                  : "fill-[var(--brand-sage)] text-[var(--brand-sage)]"
              }`}
            />
          ))}
        </div>

        {/* Review Comment */}
        <p className="text-[var(--brand-charcoal)]/80 leading-relaxed mb-4 text-sm line-clamp-4 flex-grow">
          {review.comment}
        </p>

        {/* Reviewer Info */}
        <div className="flex items-start gap-3 pt-4 border-t border-[var(--brand-sage)]">
          <div className="flex-shrink-0">
            {review.reviewer.profileImage ? (
              <img
                src={review.reviewer.profileImage}
                alt={review.reviewer.name}
                className="w-10 h-10 rounded-full object-cover border border-[var(--brand-sage)]"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold text-white"
                style={{ backgroundColor: "var(--brand-pine)" }}
              >
                {review.reviewer.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-grow min-w-0">
            <p className="font-semibold text-[var(--brand-charcoal)] text-sm truncate">
              {review.reviewer.name}
            </p>
            <p className="text-xs text-[var(--brand-charcoal)]/60 truncate">
              Purchased: {review.listing.title}
            </p>
            <div className="flex items-center gap-2 mt-1">
              {review.isVerifiedPurchase && (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--brand-pine)] font-medium">
                  <ShieldCheckIcon className="h-3 w-3" />
                  Verified Purchase
                </span>
              )}
              <span className="text-xs text-[var(--brand-charcoal)]/50">{reviewDate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MarqueeRow({
  reviews,
  direction,
}: {
  reviews: PublicReview[];
  direction: "left" | "right";
}): React.JSX.Element {
  // Duplicate reviews for seamless loop - only for visual animation
  const displayReviews = reviews.length > 0 ? [...reviews, ...reviews, ...reviews] : [];

  return (
    <div className="relative overflow-hidden py-4">
      <m.div
        className="flex"
        animate={{
          x: direction === "left" ? ["0%", "-33.333%"] : ["-33.333%", "0%"],
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: 40,
            ease: "linear",
          },
        }}
        style={{
          width: "max-content",
        }}
      >
        {displayReviews.map((review, index) => (
          <TestimonialCard key={`${review._id}-${index}`} review={review} />
        ))}
      </m.div>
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
        <StarIcon className="h-8 w-8 text-[var(--brand-pine)]" />
      </div>
      <h3
        className="text-lg font-semibold mb-2"
        style={{ color: "var(--brand-charcoal)" }}
      >
        Customer Reviews Coming Soon
      </h3>
      <p className="text-sm text-[var(--brand-charcoal)]/70 max-w-md mx-auto">
        We&apos;re building a trusted community of buyers and sellers. Customer testimonials will
        appear here once our marketplace goes live.
      </p>
    </div>
  );
}

export function TestimonialsSection({ reviews }: TestimonialsSectionProps): React.JSX.Element {
  const hasReviews = reviews.length > 0;

  // Split reviews into two rows if we have enough
  const midPoint = Math.ceil(reviews.length / 2);
  const firstRowReviews = hasReviews ? reviews.slice(0, midPoint) : [];
  const secondRowReviews = hasReviews ? reviews.slice(midPoint) : [];

  return (
    <LazyMotion features={domAnimation}>
      <section className="py-16 sm:py-20 bg-[var(--brand-ivory)] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <m.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold text-center mb-4"
            style={{
              fontFamily: "var(--font-heading)",
              color: "var(--brand-charcoal)",
            }}
          >
            What Our Customers Say
          </m.h2>
          <m.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-center text-[var(--brand-charcoal)]/70 mb-12 max-w-2xl mx-auto"
          >
            Real experiences from verified buyers on Bechedaw.com
          </m.p>

          {!hasReviews ? (
            <EmptyState />
          ) : (
            <div className="space-y-6">
              {/* First Row - Moving Right to Left */}
              {firstRowReviews.length > 0 && (
                <MarqueeRow reviews={firstRowReviews} direction="left" />
              )}

              {/* Second Row - Moving Left to Right */}
              {secondRowReviews.length > 0 && (
                <MarqueeRow reviews={secondRowReviews} direction="right" />
              )}
            </div>
          )}
        </div>
      </section>
    </LazyMotion>
  );
}
