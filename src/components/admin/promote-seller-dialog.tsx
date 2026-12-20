"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AlertCircleIcon, Loader2, StoreIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { promoteUserToSeller } from "@/lib/api";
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

export interface PromoteUserTarget {
  _id: string;
  name: string;
  email: string;
}

interface PromoteSellerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  user: PromoteUserTarget | null;
}

export function PromoteSellerDialog({
  open,
  onOpenChange,
  onSuccess,
  user,
}: PromoteSellerDialogProps): React.JSX.Element | null {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    if (!isSubmitting) {
      setErrorMessage(null);
      onOpenChange(false);
    }
  };

  const handleConfirm = async () => {
    if (!user) {
      toast.error("No user selected");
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

      await promoteUserToSeller(user._id, tokenValue);

      toast.success(`${user.name} has been promoted to seller.`);
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to promote user to seller. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Promote to Seller</DialogTitle>
          <DialogDescription>
            Promote &quot;{user.name}&quot; to the seller role? This grants
            immediate seller access — no application review is required.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="flex items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-pine)]/10"
                aria-hidden="true"
              >
                <StoreIcon className="h-5 w-5 text-[var(--brand-pine)]" />
              </span>
              <div className="min-w-0 space-y-0.5 text-sm">
                <p className="font-medium text-[var(--brand-charcoal)]">
                  {user.name}
                </p>
                <p className="truncate text-[var(--brand-charcoal)]/60">
                  {user.email}
                </p>
              </div>
            </div>
          </div>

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
                <Loader2 className="h-4 w-4 animate-spin" />
                Promoting...
              </>
            ) : (
              "Promote to Seller"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
