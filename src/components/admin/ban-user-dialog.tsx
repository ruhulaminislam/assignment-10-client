"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AlertCircleIcon, Loader2, ShieldOffIcon, ShieldCheckIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { updateUserBanStatus } from "@/lib/api";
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

export interface BanUserTarget {
  _id: string;
  name: string;
  email: string;
  isBanned: boolean;
}

interface BanUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  user: BanUserTarget | null;
}

export function BanUserDialog({
  open,
  onOpenChange,
  onSuccess,
  user,
}: BanUserDialogProps): React.JSX.Element | null {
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

    const nextBanned = !user.isBanned;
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

      await updateUserBanStatus(user._id, nextBanned, tokenValue);

      toast.success(
        nextBanned
          ? `${user.name} has been banned.`
          : `${user.name} has been unbanned.`,
      );
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update ban status. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return null;
  }

  const nextBanned = !user.isBanned;
  const Icon = nextBanned ? ShieldOffIcon : ShieldCheckIcon;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>
            {nextBanned ? "Ban User" : "Unban User"}
          </DialogTitle>
          <DialogDescription>
            {nextBanned
              ? `Ban "${user.name}"? Banned users cannot access any protected features.`
              : `Unban "${user.name}"? The user will regain access to the platform.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  nextBanned ? "bg-red-100" : "bg-emerald-100"
                }`}
                aria-hidden="true"
              >
                <Icon
                  className={`h-5 w-5 ${
                    nextBanned ? "text-red-600" : "text-emerald-600"
                  }`}
                />
              </span>
              <div className="min-w-0 space-y-0.5 text-sm">
                <p className="font-medium text-[var(--brand-charcoal)]">
                  {user.name}
                </p>
                <p className="truncate text-[var(--brand-charcoal)]/60">
                  {user.email}
                </p>
                <p className="text-xs text-[var(--brand-charcoal)]/60">
                  Current status:{" "}
                  <span className="font-medium text-[var(--brand-charcoal)]">
                    {user.isBanned ? "Banned" : "Active"}
                  </span>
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
            className={
              nextBanned
                ? "bg-red-600 hover:bg-red-700"
                : "bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
            }
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : nextBanned ? (
              "Ban User"
            ) : (
              "Unban User"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
