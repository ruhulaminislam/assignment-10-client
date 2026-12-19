"use client";

import { useId, useState } from "react";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  updateAdminListingStatus,
  type ListingStatus,
  type PublicListing,
} from "@/lib/api";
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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface ModerateListingStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: PublicListing | null;
  onSuccess: (updatedListing: PublicListing) => void;
}

const ALLOWED_STATUS_TRANSITIONS: Record<ListingStatus, ListingStatus[]> = {
  pending: ["approved", "active", "rejected"],
  approved: ["rejected"],
  active: ["rejected"],
  rejected: ["approved"],
  sold: [],
};

const STATUS_OPTION_META: Record<
  ListingStatus,
  { label: string; description: string; dotClassName: string }
> = {
  pending: {
    label: "Pending",
    description: "Awaiting admin review.",
    dotClassName: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    description:
      "Approve the listing and make it publicly visible on the marketplace.",
    dotClassName: "bg-emerald-500",
  },
  active: {
    label: "Active",
    description:
      "Activate the listing and make it publicly visible on the marketplace.",
    dotClassName: "bg-green-500",
  },
  rejected: {
    label: "Rejected",
    description:
      "Reject the listing and remove it from public marketplace browsing.",
    dotClassName: "bg-red-500",
  },
  sold: {
    label: "Sold",
    description: "Listing has been purchased.",
    dotClassName: "bg-slate-400",
  },
};

function getStatusLabel(status: string): string {
  return (
    STATUS_OPTION_META[status as ListingStatus]?.label ??
    status.charAt(0).toUpperCase() + status.slice(1)
  );
}

function getConfirmButtonLabel(status: ListingStatus | null): string {
  if (status === "approved") return "Approve Listing";
  if (status === "active") return "Activate Listing";
  if (status === "rejected") return "Reject Listing";
  return "Update Status";
}

export function ModerateListingStatusDialog({
  open,
  onOpenChange,
  listing,
  onSuccess,
}: ModerateListingStatusDialogProps): React.JSX.Element | null {
  const statusLabelId = useId();
  const allowedTargets = listing
    ? (ALLOWED_STATUS_TRANSITIONS[listing.status as ListingStatus] ?? [])
    : [];

  const [selectedStatus, setSelectedStatus] = useState<ListingStatus | null>(
    () => allowedTargets[0] ?? null,
  );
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
    if (!selectedStatus || !allowedTargets.includes(selectedStatus)) {
      setErrorMessage("Please select a valid target status.");
      return;
    }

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

      const updatedListing = await updateAdminListingStatus(
        listing._id,
        selectedStatus,
        tokenValue,
      );

      toast.success(
        `Listing "${listing.title}" status updated to ${getStatusLabel(selectedStatus)}.`,
      );
      onOpenChange(false);
      onSuccess(updatedListing);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update listing status. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!listing) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Moderate Listing Status</DialogTitle>
          <DialogDescription>
            Review and update the moderation status for &quot;{listing.title}
            &quot;.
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
                Price: ৳{listing.price.toLocaleString()} · Current status:{" "}
                <span className="font-medium text-[var(--brand-charcoal)]">
                  {getStatusLabel(listing.status)}
                </span>
              </p>
            </div>
          </div>

          {allowedTargets.length === 0 ? (
            <Alert>
              <AlertCircleIcon aria-hidden="true" />
              <AlertDescription>
                No status transitions are available for listings with{" "}
                <span className="font-medium">
                  {getStatusLabel(listing.status)}
                </span>{" "}
                status.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-2">
              <Label id={statusLabelId} className="text-sm font-medium">
                Select New Status
              </Label>
              <RadioGroup
                aria-labelledby={statusLabelId}
                value={selectedStatus ?? ""}
                onValueChange={(value) => {
                  if (allowedTargets.includes(value as ListingStatus)) {
                    setSelectedStatus(value as ListingStatus);
                  }
                }}
                disabled={isSubmitting}
                className="grid gap-2"
              >
                {allowedTargets.map((targetStatus) => {
                  const meta = STATUS_OPTION_META[targetStatus];
                  const isSelected = selectedStatus === targetStatus;

                  return (
                    <label
                      key={targetStatus}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                        isSelected
                          ? "border-[var(--brand-pine)] bg-[var(--brand-pine)]/5"
                          : "border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
                      } ${isSubmitting ? "cursor-not-allowed opacity-60" : ""}`}
                    >
                      <RadioGroupItem
                        value={targetStatus}
                        disabled={isSubmitting}
                        className="mt-0.5"
                      />
                      <span className="flex-1 space-y-0.5">
                        <span className="flex items-center gap-2 text-sm font-medium text-[var(--brand-charcoal)]">
                          <span
                            className={`h-2 w-2 rounded-full ${meta.dotClassName}`}
                            aria-hidden="true"
                          />
                          {meta.label}
                        </span>
                        <span className="block text-xs text-[var(--brand-charcoal)]/60">
                          {meta.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </RadioGroup>
            </div>
          )}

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
            {allowedTargets.length === 0 ? "Close" : "Cancel"}
          </Button>
          {allowedTargets.length > 0 && (
            <Button
              type="button"
              variant={
                selectedStatus === "rejected" ? "destructive" : "default"
              }
              onClick={handleConfirm}
              disabled={isSubmitting || !selectedStatus}
              className={
                selectedStatus === "rejected"
                  ? undefined
                  : "bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
              }
            >
              {isSubmitting ? (
                <>
                  <Loader2Icon className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                getConfirmButtonLabel(selectedStatus)
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
