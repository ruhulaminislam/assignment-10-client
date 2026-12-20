"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  RotateCcwIcon,
  StarIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getAdminReviews, getOrderById } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  AdminReviewsTable,
  AdminReviewsTableSkeleton,
  type AdminReviewEntry,
} from "./admin-reviews-table";
import { AdminReviewsPagination } from "./admin-reviews-pagination";
import { DeleteReviewDialog } from "./delete-review-dialog";

interface AdminReviewsContentProps {
  searchParams: {
    page?: string;
  };
}

interface AdminReviewsView {
  entries: AdminReviewEntry[];
  total: number;
  page: number;
  totalPages: number;
}

const ADMIN_REVIEWS_PAGE_SIZE = 10;

function parsePageNumber(raw: string | undefined): number {
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function AdminReviewsContent({
  searchParams,
}: AdminReviewsContentProps): React.JSX.Element {
  const [view, setView] = useState<AdminReviewsView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [reviewToDelete, setReviewToDelete] = useState<AdminReviewEntry | null>(
    null,
  );

  const page = parsePageNumber(searchParams.page);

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

        const data = await getAdminReviews(
          {
            page,
            limit: ADMIN_REVIEWS_PAGE_SIZE,
          },
          tokenValue,
        );

        const entries = await Promise.all(
          data.reviews.map(async (review): Promise<AdminReviewEntry> => {
            try {
              const order = await getOrderById(review.orderId, tokenValue);
              return { review, order };
            } catch {
              return { review, order: null };
            }
          }),
        );

        if (!cancelled) {
          setView({
            entries,
            total: data.total,
            page: data.page,
            totalPages: data.totalPages,
          });
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load reviews. Please try again.";
          setError(message);
          setView(null);
          setIsLoading(false);
        }
      }
    }

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const handleDeleteSuccess = () => {
    setReloadKey((current) => current + 1);
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <AdminReviewsTableSkeleton />;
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
            Unable to load reviews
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

    if (!view) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            No reviews available.
          </p>
        </div>
      );
    }

    if (view.entries.length === 0) {
      const isPageOutOfRange = view.total > 0;

      if (isPageOutOfRange) {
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
              No reviews on this page
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
              The requested page has no reviews. Return to the first page to
              continue viewing platform reviews.
            </p>
            <Link
              href="/dashboard/admin/reviews"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              Go to First Page
            </Link>
          </div>
        );
      }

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
            No reviews found
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            There are currently no reviews on the platform. Reviews submitted
            by buyers for delivered orders will appear here.
          </p>
        </div>
      );
    }

    const startItem = (view.page - 1) * ADMIN_REVIEWS_PAGE_SIZE + 1;
    const endItem = Math.min(
      view.page * ADMIN_REVIEWS_PAGE_SIZE,
      view.total,
    );

    return (
      <>
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          Showing {startItem}–{endItem} of {view.total}{" "}
          {view.total === 1 ? "review" : "reviews"}
        </p>

        <AdminReviewsTable
          entries={view.entries}
          onDelete={setReviewToDelete}
        />

        {view.totalPages > 1 && (
          <AdminReviewsPagination
            currentPage={view.page}
            totalPages={view.totalPages}
          />
        )}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {renderBody()}
      <DeleteReviewDialog
        key={reviewToDelete?.review._id ?? "none"}
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => {
          if (!open) {
            setReviewToDelete(null);
          }
        }}
        entry={reviewToDelete}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}
