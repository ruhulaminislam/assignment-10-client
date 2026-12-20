"use client";

import { useState } from "react";
import {
  AlertTriangleIcon,
  CalendarDaysIcon,
  Loader2Icon,
  StarIcon,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { deleteReview } from "@/lib/api";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AdminReviewEntry } from "./admin-reviews-table";

interface DeleteReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: AdminReviewEntry | null;
  onSuccess: () => void;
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

function getPartyName(
  party: { name?: string } | string | null | undefined,
  fallback: string,
): string {
  if (party && typeof party === "object" && party.name?.trim()) {
    return party.name;
  }
  return fallback;
}

function getListingTitle(entry: AdminReviewEntry): string {
  const { review, order } = entry;
  const listingTitle = order?.listingId?.title?.trim();
  if (listingTitle) {
    return listingTitle;
  }
  if (order) {
    return "Listing no longer available";
  }
  return `Listing ${review.listingId}`;
}

export function DeleteReviewDialog({
  open,
  onOpenChange,
  entry,
  onSuccess,
}: DeleteReviewDialogProps): React.JSX.Element | null {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    if (!isDeleting) {
      setErrorMessage(null);
      onOpenChange(false);
    }
  };

  const handleDelete = async () => {
    if (isDeleting) {
      return;
    }
    if (!entry) {
      toast.error("No review selected.");
      return;
    }

    setIsDeleting(true);
    setErrorMessage(null);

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

      await deleteReview(entry.review._id, tokenValue);

      toast.success("Review deleted successfully.");
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to delete review. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!entry) {
    return null;
  }

  const { review, order } = entry;
  const reviewerName = getPartyName(
    order?.buyerId,
    "Reviewer information unavailable",
  );
  const listingTitle = getListingTitle(entry);
  const normalizedRating = Math.max(1, Math.min(5, Math.round(review.rating)));

  return (
    <Dialog
      open={open}
      onOpenChange={() => {
        handleClose();
      }}
    >
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="flex items-start gap-2 text-red-600">
            <AlertTriangleIcon
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <span>Delete review for &quot;{listingTitle}&quot;?</span>
          </DialogTitle>
          <DialogDescription>This action cannot be undone.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {errorMessage && (
            <Alert variant="destructive">
              <AlertTriangleIcon className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <Alert variant="destructive">
            <AlertDescription>
              You are about to permanently remove the review submitted by{" "}
              <strong>{reviewerName}</strong>.
            </AlertDescription>
          </Alert>

          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="shrink-0 text-[var(--brand-charcoal)]/60">
                  Reviewer:
                </span>
                <span className="min-w-0 truncate text-right font-medium text-[var(--brand-charcoal)]">
                  {reviewerName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="shrink-0 text-[var(--brand-charcoal)]/60">
                  Listing:
                </span>
                <span className="min-w-0 truncate text-right font-medium text-[var(--brand-charcoal)]">
                  {listingTitle}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="shrink-0 text-[var(--brand-charcoal)]/60">
                  Rating:
                </span>
                <span
                  className="inline-flex items-center gap-1 font-medium text-[var(--brand-charcoal)]"
                  aria-label={`Rated ${normalizedRating} out of 5 stars`}
                >
                  <StarIcon
                    className="h-4 w-4 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  {normalizedRating} / 5
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="shrink-0 text-[var(--brand-charcoal)]/60">
                  Review Date:
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-charcoal)]">
                  <CalendarDaysIcon
                    className="h-3.5 w-3.5 text-[var(--brand-charcoal)]/50"
                    aria-hidden="true"
                  />
                  {formatDate(review.createdAt)}
                </span>
              </div>
              <div>
                <span className="block text-[var(--brand-charcoal)]/60">
                  Comment:
                </span>
                <p className="mt-1 max-h-32 overflow-y-auto whitespace-pre-line break-words rounded-md border border-[var(--brand-sage)] bg-white px-3 py-2 text-[var(--brand-charcoal)]/80">
                  {review.comment}
                </p>
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            Deleting this review permanently removes it from the platform. This
            action is irreversible and cannot be undone.
          </p>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2Icon
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                Deleting...
              </>
            ) : (
              <>
                <AlertTriangleIcon className="h-4 w-4" aria-hidden="true" />
                Delete Review
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
