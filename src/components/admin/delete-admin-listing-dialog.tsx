"use client";

import { useState } from "react";
import { AlertTriangleIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { deleteListing, type PublicListing } from "@/lib/api";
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

interface DeleteAdminListingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: PublicListing | null;
  onSuccess: () => void;
}

function getStatusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function DeleteAdminListingDialog({
  open,
  onOpenChange,
  listing,
  onSuccess,
}: DeleteAdminListingDialogProps): React.JSX.Element | null {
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
    if (!listing) {
      toast.error("No listing selected.");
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

      await deleteListing(listing._id, tokenValue);

      toast.success(`Listing "${listing.title}" deleted.`);
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to delete listing. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!listing) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-start gap-2 text-red-600">
            <AlertTriangleIcon
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <span>Delete listing &quot;{listing.title}&quot;?</span>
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
              You are about to permanently delete the listing{" "}
              <strong>&quot;{listing.title}&quot;</strong>.
            </AlertDescription>
          </Alert>

          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--brand-charcoal)]/60">Title:</span>
                <span className="min-w-0 truncate text-right font-medium text-[var(--brand-charcoal)]">
                  {listing.title}
                </span>
              </div>
              {listing.seller && (
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--brand-charcoal)]/60">
                    Seller:
                  </span>
                  <span className="min-w-0 truncate text-right font-medium text-[var(--brand-charcoal)]">
                    {listing.seller.name}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-[var(--brand-charcoal)]/60">Price:</span>
                <span className="font-medium text-[var(--brand-charcoal)]">
                  ৳{listing.price.toLocaleString("en-BD")}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--brand-charcoal)]/60">
                  Status:
                </span>
                <span className="font-medium text-[var(--brand-charcoal)]">
                  {getStatusLabel(listing.status)}
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            Deleting this listing permanently removes it from the marketplace.
            Any historical orders referencing this listing will be preserved;
            existing order records will not be deleted or altered.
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
                Delete Listing
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
