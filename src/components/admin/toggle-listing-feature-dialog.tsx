"use client";

import { useState } from "react";
import { AlertCircleIcon, Loader2Icon, StarIcon } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { toggleAdminListingFeature, type PublicListing } from "@/lib/api";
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

interface ToggleListingFeatureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: PublicListing | null;
  onSuccess: (updatedListing: PublicListing) => void;
}

function getStatusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function ToggleListingFeatureDialog({
  open,
  onOpenChange,
  listing,
  onSuccess,
}: ToggleListingFeatureDialogProps): React.JSX.Element | null {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    if (!isSubmitting) {
      setErrorMessage(null);
      onOpenChange(false);
    }
  };

  const handleConfirm = async () => {
    if (isSubmitting) {
      return;
    }
    if (!listing) {
      toast.error("No listing selected.");
      return;
    }

    const nextIsFeatured = !listing.isFeatured;
    setIsSubmitting(true);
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

      const updatedListing = await toggleAdminListingFeature(
        listing._id,
        nextIsFeatured,
        tokenValue,
      );

      toast.success(
        nextIsFeatured
          ? `Listing "${listing.title}" is now featured.`
          : `Listing "${listing.title}" is no longer featured.`,
      );
      onOpenChange(false);
      onSuccess(updatedListing);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update featured status. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!listing) {
    return null;
  }

  const nextIsFeatured = !listing.isFeatured;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StarIcon
              className={`h-5 w-5 ${
                nextIsFeatured
                  ? "fill-amber-500 text-amber-500"
                  : "text-[var(--brand-charcoal)]/60"
              }`}
              aria-hidden="true"
            />
            {nextIsFeatured ? "Feature Listing" : "Unfeature Listing"}
          </DialogTitle>
          <DialogDescription>
            {nextIsFeatured
              ? `Promote "${listing.title}" to the Featured Listings section.`
              : `Remove "${listing.title}" from the Featured Listings section.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="space-y-1 text-sm">
              <p className="font-medium text-[var(--brand-charcoal)]">
                {listing.title}
              </p>
              {listing.seller?.name && (
                <p className="text-[var(--brand-charcoal)]/60">
                  Seller: {listing.seller.name}
                </p>
              )}
              <p className="text-xs text-[var(--brand-charcoal)]/60">
                Price: ৳{listing.price.toLocaleString()} · Status:{" "}
                <span className="font-medium text-[var(--brand-charcoal)]">
                  {getStatusLabel(listing.status)}
                </span>{" "}
                · Current state:{" "}
                <span className="font-medium text-[var(--brand-charcoal)]">
                  {listing.isFeatured ? "Featured" : "Standard"}
                </span>
              </p>
            </div>
          </div>

          <p className="text-sm text-[var(--brand-charcoal)]/75">
            {nextIsFeatured
              ? "Featured listings are highlighted in the Featured Listings section on the Home page when their status is active or approved."
              : "This listing will revert to Standard visibility and will no longer appear in the Featured Listings section."}
          </p>

          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircleIcon aria-hidden="true" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
          >
            {isSubmitting ? (
              <>
                <Loader2Icon className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : nextIsFeatured ? (
              "Feature Listing"
            ) : (
              "Unfeature Listing"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
