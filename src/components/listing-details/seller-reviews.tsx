"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangleIcon,
  CalendarDaysIcon,
  RotateCcwIcon,
  StarIcon,
} from "lucide-react";
import { getSellerReviews, type ReviewRecord } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SellerReviewsProps {
  sellerId: string | null;
}

const SKELETON_CARDS = 4;

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function StarRating({ rating }: { rating: number }): React.JSX.Element {
  const normalizedRating = Math.max(1, Math.min(5, Math.round(rating)));

  return (
    <div
      role="img"
      aria-label={`Rated ${normalizedRating} out of 5 stars`}
      className="flex items-center gap-1.5"
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            className={cn(
              "h-4 w-4",
              star <= normalizedRating
                ? "fill-amber-400 text-amber-400"
                : "text-[var(--brand-charcoal)]/20",
            )}
          />
        ))}
      </div>
      <span
        className="text-xs font-semibold text-[var(--brand-charcoal)]/70"
        aria-hidden="true"
      >
        {normalizedRating} / 5
      </span>
    </div>
  );
}

function AverageStarRating({
  rating,
  reviewCount,
}: {
  rating: number;
  reviewCount: number;
}): React.JSX.Element {
  const clampedRating = Math.max(0, Math.min(5, rating));
  const fillPercentage = (clampedRating / 5) * 100;
  const formattedRating = Math.round(clampedRating * 10) / 10;

  return (
    <div
      role="img"
      aria-label={`Average seller rating: ${formattedRating} out of 5 stars based on ${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`}
      className="relative inline-flex"
    >
      <div
        className="flex items-center gap-0.5 text-[var(--brand-charcoal)]/20"
        aria-hidden="true"
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            className="h-4 w-4 shrink-0 fill-current text-current"
          />
        ))}
      </div>
      <div
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${fillPercentage}%` }}
        aria-hidden="true"
      >
        <div className="flex w-max items-center gap-0.5 text-amber-400">
          {[1, 2, 3, 4, 5].map((star) => (
            <StarIcon
              key={star}
              className="h-4 w-4 shrink-0 fill-current text-current"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ReviewCard({ review }: { review: ReviewRecord }): React.JSX.Element {
  const formattedDate = formatDate(review.createdAt);

  return (
    <li className="h-full">
      <article className="flex h-full flex-col rounded-xl border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StarRating rating={review.rating} />
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--brand-charcoal)]/55">
            <CalendarDaysIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <time dateTime={review.createdAt}>{formattedDate}</time>
          </span>
        </div>

        <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--brand-charcoal)]/80">
          {review.comment}
        </p>
      </article>
    </li>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}): React.JSX.Element {
  return (
    <div className="rounded-xl border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50 px-6 py-10 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
        <StarIcon
          className="h-6 w-6 text-[var(--brand-pine)]"
          aria-hidden="true"
        />
      </div>
      <h3
        className="text-base font-semibold text-[var(--brand-charcoal)]"
        style={{ fontFamily: "var(--font-heading)" }}
      >
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
        {description}
      </p>
    </div>
  );
}

function SellerReviewsSection({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <section
      aria-labelledby="seller-reviews-heading"
      className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm sm:p-8"
    >
      <div>
        <h2
          id="seller-reviews-heading"
          className="text-xl font-semibold tracking-tight text-[var(--brand-charcoal)] sm:text-2xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Seller Reviews
        </h2>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Reviews submitted by buyers for this seller.
        </p>
      </div>

      <div className="mt-6">{children}</div>
    </section>
  );
}

export function SellerReviews({
  sellerId,
}: SellerReviewsProps): React.JSX.Element {
  if (!sellerId) {
    return (
      <SellerReviewsSection>
        <EmptyState
          title="Seller reviews unavailable"
          description="Seller information is not available for this listing, so reviews cannot be loaded."
        />
      </SellerReviewsSection>
    );
  }

  return <SellerReviewsContent sellerId={sellerId} />;
}

function SellerReviewsContent({
  sellerId,
}: {
  sellerId: string;
}): React.JSX.Element {
  const [reviews, setReviews] = useState<ReviewRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchReviews() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getSellerReviews(sellerId);
        if (!cancelled) {
          setReviews(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load seller reviews. Please try again.";
          setError(message);
          setReviews(null);
          setIsLoading(false);
        }
      }
    }

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [sellerId, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const averageRating =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      : 0;
  const roundedAverage = Math.round(averageRating * 10) / 10;

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return (
        <div
          aria-busy="true"
          aria-label="Loading seller reviews"
          className="space-y-4"
        >
          <div className="h-20 w-full max-w-sm animate-pulse rounded-xl bg-[var(--brand-sage)]" />
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: SKELETON_CARDS }).map((_, index) => (
              <div
                key={index}
                className="rounded-xl border border-[var(--brand-sage)] bg-white p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="h-4 w-28 animate-pulse rounded bg-[var(--brand-sage)]" />
                  <div className="h-3 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-3 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                  <div className="h-3 w-5/6 animate-pulse rounded bg-[var(--brand-sage)]" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--brand-sage)]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 text-center sm:p-8"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangleIcon
              className="h-6 w-6 text-red-600"
              aria-hidden="true"
            />
          </div>
          <h3
            className="text-base font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Unable to load seller reviews
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            {error}
          </p>
          <Button
            type="button"
            onClick={handleRetry}
            className="mt-5 h-10 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
          >
            <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
            Try Again
          </Button>
        </div>
      );
    }

    if (!reviews) {
      return (
        <EmptyState
          title="No reviews available"
          description="Seller reviews could not be displayed right now."
        />
      );
    }

    if (reviews.length === 0) {
      return (
        <EmptyState
          title="No reviews yet"
          description="This seller has not received any reviews yet. Reviews from buyers will appear here once submitted."
        />
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-3 rounded-xl border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/70 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-baseline gap-1">
            <span
              className="text-3xl font-bold tracking-tight text-[var(--brand-pine)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {roundedAverage.toFixed(1)}
            </span>
            <span className="text-sm font-medium text-[var(--brand-charcoal)]/60">
              / 5
            </span>
          </div>
          <div className="space-y-1">
            <AverageStarRating
              rating={averageRating}
              reviewCount={reviews.length}
            />
            <p className="text-xs text-[var(--brand-charcoal)]/60">
              Based on {reviews.length}{" "}
              {reviews.length === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>

        <ul className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <ReviewCard key={review._id} review={review} />
          ))}
        </ul>
      </div>
    );
  };

  return <SellerReviewsSection>{renderBody()}</SellerReviewsSection>;
}
