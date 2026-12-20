"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  RotateCcwIcon,
  StarIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getMyReviews, getOrderById } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  BuyerReviewsList,
  BuyerReviewsListSkeleton,
  type ReviewWithOrder,
} from "./buyer-reviews-list";

export function BuyerReviewsContent(): React.JSX.Element {
  const [entries, setEntries] = useState<ReviewWithOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchReviews() {
      setIsLoading(true);
      setError(null);

      try {
        const tokenResponse = (await authClient.$fetch("/token", {
          method: "GET",
        })) as {
          data?: { token?: unknown } | null;
          error?: { status?: number; message?: string } | null;
        };

        const tokenValue = tokenResponse.data?.token;
        if (typeof tokenValue !== "string" || !tokenValue) {
          throw new Error(
            tokenResponse.error?.message ||
              "Your session has expired. Please sign in again.",
          );
        }

        const reviews = await getMyReviews(tokenValue);

        const enrichedEntries = await Promise.all(
          reviews.map(async (review): Promise<ReviewWithOrder> => {
            try {
              const order = await getOrderById(review.orderId, tokenValue);
              return { review, order };
            } catch {
              return { review, order: null };
            }
          }),
        );

        if (!cancelled) {
          setEntries(enrichedEntries);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load your reviews. Please try again.";
          setError(message);
          setEntries(null);
          setIsLoading(false);
        }
      }
    }

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <BuyerReviewsListSkeleton />;
    }

    if (error) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-8 text-center sm:p-10"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangleIcon
              className="h-6 w-6 text-red-600"
              aria-hidden="true"
            />
          </div>
          <h2
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Unable to load your reviews
          </h2>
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

    if (!entries) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            No reviews available.
          </p>
        </div>
      );
    }

    if (entries.length === 0) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
            <StarIcon
              className="h-6 w-6 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <h2
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            No reviews yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            Once your order is delivered, you can leave a review from the order
            details page. Your submitted reviews will appear here.
          </p>
          <Link
            href="/dashboard/user/orders"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
          >
            View My Orders
          </Link>
        </div>
      );
    }

    return (
      <>
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          Showing {entries.length} {entries.length === 1 ? "review" : "reviews"}
        </p>
        <BuyerReviewsList entries={entries} />
      </>
    );
  };

  return <div className="space-y-4">{renderBody()}</div>;
}
