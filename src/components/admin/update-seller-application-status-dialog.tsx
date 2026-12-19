"use client";

import { useId, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  reviewSellerApplication,
  type AdminSellerApplication,
} from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AlertCircleIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";

type ReviewableStatus = "approved" | "rejected";

const APPLICATION_STATUS_OPTIONS: Array<{
  value: ReviewableStatus;
  label: string;
  description: string;
  dotClassName: string;
}> = [
  {
    value: "approved",
    label: "Approved",
    description:
      "Application is approved and the applicant becomes a seller.",
    dotClassName: "bg-emerald-500",
  },
  {
    value: "rejected",
    label: "Rejected",
    description: "Application is rejected and the applicant remains a buyer.",
    dotClassName: "bg-red-500",
  },
];

function getStatusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

interface UpdateSellerApplicationStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  application: AdminSellerApplication | null;
}

export function UpdateSellerApplicationStatusDialog({
  open,
  onOpenChange,
  onSuccess,
  application,
}: UpdateSellerApplicationStatusDialogProps): React.JSX.Element | null {
  const statusLabelId = useId();
  const [selectedStatus, setSelectedStatus] = useState<ReviewableStatus>(
    application?.status === "rejected" ? "rejected" : "approved",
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
    if (!application) {
      toast.error("No application selected");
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
        throw new Error("Authentication failed. Please sign in again.");
      }

      await reviewSellerApplication(
        application._id,
        { status: selectedStatus },
        tokenValue,
      );

      toast.success(
        `${application.applicant.name}'s application status updated to ${getStatusLabel(
          selectedStatus,
        )}.`,
      );
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to review seller application. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!application) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Update Application Status</DialogTitle>
          <DialogDescription>
            Review the seller application for &quot;{application.applicant.name}
            &quot;.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Application Information */}
          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="space-y-1 text-sm">
              <p className="font-medium text-[var(--brand-charcoal)]">
                {application.applicant.name}
              </p>
              <p className="text-[var(--brand-charcoal)]/60">
                {application.applicant.email}
              </p>
              <p className="text-[var(--brand-charcoal)]/60">
                Business:{" "}
                <span className="font-medium text-[var(--brand-charcoal)]">
                  {application.businessName}
                </span>
              </p>
              <p className="text-xs text-[var(--brand-charcoal)]/60">
                Current status:{" "}
                <span className="font-medium text-[var(--brand-charcoal)]">
                  {getStatusLabel(application.status)}
                </span>
              </p>
            </div>
          </div>

          {/* Status Selection */}
          <div className="space-y-2">
            <Label id={statusLabelId} className="text-sm font-medium">
              Application Status
            </Label>
            <RadioGroup
              aria-labelledby={statusLabelId}
              value={selectedStatus}
              onValueChange={(value) => {
                if (value === "approved" || value === "rejected") {
                  setSelectedStatus(value);
                }
              }}
              disabled={isSubmitting}
              className="grid gap-2"
            >
              <div className="flex items-start gap-3 rounded-lg border border-[var(--brand-sage)] p-3 opacity-60">
                <RadioGroupItem
                  value="pending"
                  disabled
                  className="mt-0.5"
                />
                <span className="flex-1 space-y-0.5">
                  <span className="flex items-center gap-2 text-sm font-medium text-[var(--brand-charcoal)]">
                    <span
                      className="h-2 w-2 rounded-full bg-amber-500"
                      aria-hidden="true"
                    />
                    Pending
                  </span>
                  <span className="block text-xs text-[var(--brand-charcoal)]/60">
                    Initial status for new applications and cannot be selected
                    during review.
                  </span>
                </span>
              </div>

              {APPLICATION_STATUS_OPTIONS.map((option) => {
                const isSelected = selectedStatus === option.value;

                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                      isSelected
                        ? "border-[var(--brand-pine)] bg-[var(--brand-pine)]/5"
                        : "border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
                    } ${isSubmitting ? "cursor-not-allowed opacity-60" : ""}`}
                  >
                    <RadioGroupItem
                      value={option.value}
                      disabled={isSubmitting}
                      className="mt-0.5"
                    />
                    <span className="flex-1 space-y-0.5">
                      <span className="flex items-center gap-2 text-sm font-medium text-[var(--brand-charcoal)]">
                        <span
                          className={`h-2 w-2 rounded-full ${option.dotClassName}`}
                          aria-hidden="true"
                        />
                        {option.label}
                      </span>
                      <span className="block text-xs text-[var(--brand-charcoal)]/60">
                        {option.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </RadioGroup>
          </div>

          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircleIcon aria-hidden="true" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}
        </div>

        {/* Footer Buttons */}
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
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Status"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
