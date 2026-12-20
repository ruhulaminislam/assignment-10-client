"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarDaysIcon,
  ImageOffIcon,
  MapPinIcon,
  PackageIcon,
  StarIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  OrderDetail,
  OrderDetailListing,
  ReviewRecord,
} from "@/lib/api";

export interface ReviewWithOrder {
  review: ReviewRecord;
  order: OrderDetail | null;
}

interface BuyerReviewsListProps {
  entries: ReviewWithOrder[];
}

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

const SKELETON_CARDS = 4;

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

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

function getConditionBadgeClassName(condition: string): string {
  switch (condition) {
    case "new":
    case "like-new":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "used":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "refurbished":
      return "border-[var(--brand-sage)] bg-[var(--brand-ivory)] text-[var(--brand-charcoal)]/70";
    default:
      return "border-[var(--brand-sage)] bg-[var(--brand-sage)]/50 text-[var(--brand-charcoal)]/80";
  }
}

function ListingThumbnail({
  listing,
}: {
  listing: OrderDetailListing | null;
}): React.JSX.Element {
  const [imageFailed, setImageFailed] = useState(false);
  const primaryImage = listing?.images?.[0] ?? null;
  const showImage = Boolean(primaryImage) && !imageFailed;

  return (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-[var(--brand-sage)]/40 sm:h-24 sm:w-24">
      {listing && showImage ? (
        <Image
          src={primaryImage as string}
          alt={listing.title}
          fill
          sizes="96px"
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[var(--brand-charcoal)]/40">
          {listing ? (
            <ImageOffIcon className="h-7 w-7" aria-hidden="true" />
          ) : (
            <PackageIcon className="h-7 w-7" aria-hidden="true" />
          )}
        </div>
      )}
    </div>
  );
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

function ReviewCard({ entry }: { entry: ReviewWithOrder }): React.JSX.Element {
  const { review, order } = entry;
  const listing = order?.listingId ?? null;
  const orderHref = `/dashboard/user/orders/${encodeURIComponent(review.orderId)}`;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-[var(--brand-sage)] bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="flex items-start gap-4">
        <ListingThumbnail listing={listing} />

        <div className="min-w-0 flex-1">
          <h2
            className="break-words text-base font-semibold leading-snug text-[var(--brand-charcoal)] sm:text-lg"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {listing
              ? listing.title
              : order
                ? "Listing no longer available"
                : "Listing details unavailable"}
          </h2>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {listing?.condition ? (
              <span
                className={cn(
                  "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
                  getConditionBadgeClassName(listing.condition),
                )}
              >
                {CONDITION_LABELS[listing.condition] ?? listing.condition}
              </span>
            ) : null}
            {listing?.location ? (
              <span className="inline-flex items-center gap-1 text-xs text-[var(--brand-charcoal)]/60">
                <MapPinIcon className="h-3 w-3" aria-hidden="true" />
                <span className="truncate">{listing.location}</span>
              </span>
            ) : null}
          </div>

          {listing ? (
            <p className="mt-2 text-sm font-semibold text-[var(--brand-pine)]">
              {formatAmount(listing.price)}
            </p>
          ) : order ? (
            <p className="mt-2 text-sm font-semibold text-[var(--brand-pine)]">
              Order total {formatAmount(order.amount)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-[var(--brand-sage)]/60 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StarRating rating={review.rating} />
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--brand-charcoal)]/55">
            <CalendarDaysIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDate(review.createdAt)}
          </span>
        </div>

        <p className="whitespace-pre-line break-words text-sm leading-relaxed text-[var(--brand-charcoal)]/80">
          {review.comment}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--brand-sage)]/60 pt-4">
        <span
          className="max-w-[180px] truncate font-mono text-[11px] text-[var(--brand-charcoal)]/45"
          title={review.orderId}
        >
          Order #{review.orderId}
        </span>
        <Link
          href={orderHref}
          aria-label={`View details for order ${review.orderId}`}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--brand-sage)] bg-white px-2.5 text-xs font-medium text-[var(--brand-charcoal)] transition-colors duration-150 hover:border-[var(--brand-pine)]/40 hover:bg-[var(--brand-sage)]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
        >
          View Order Details
          <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function BuyerReviewsList({
  entries,
}: BuyerReviewsListProps): React.JSX.Element {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {entries.map((entry) => (
        <ReviewCard key={entry.review._id} entry={entry} />
      ))}
    </div>
  );
}

export function BuyerReviewsListSkeleton(): React.JSX.Element {
  return (
    <div
      className="grid gap-4 lg:grid-cols-2"
      aria-busy="true"
      aria-label="Loading your reviews"
    >
      {Array.from({ length: SKELETON_CARDS }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-[var(--brand-sage)] bg-white p-5 shadow-sm"
        >
          <div className="flex items-start gap-4">
            <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-[var(--brand-sage)] sm:h-24 sm:w-24" />
            <div className="flex-1 space-y-2.5">
              <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--brand-sage)]" />
              <div className="h-5 w-20 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              <div className="h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
            </div>
          </div>
          <div className="mt-4 space-y-3 border-t border-[var(--brand-sage)]/60 pt-4">
            <div className="flex items-center justify-between gap-2">
              <div className="h-4 w-28 animate-pulse rounded bg-[var(--brand-sage)]" />
              <div className="h-3 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
            </div>
            <div className="h-3 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-[var(--brand-sage)]" />
          </div>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--brand-sage)]/60 pt-4">
            <div className="h-3 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
            <div className="h-8 w-32 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
          </div>
        </div>
      ))}
    </div>
  );
}
