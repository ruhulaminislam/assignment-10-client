"use client";

import { useState } from "react";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { cancelOrder, type OrderPaymentStatus, type OrderStatus } from "@/lib/api";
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

interface CancelOrderTarget {
  _id: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
}

interface CancelOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: CancelOrderTarget | null;
  onSuccess: () => void;
}

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function isCancellableStatus(status: OrderStatus): boolean {
  return status === "pending" || status === "confirmed";
}

export function CancelOrderDialog({
  open,
  onOpenChange,
  order,
  onSuccess,
}: CancelOrderDialogProps): React.JSX.Element | null {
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
    if (!order) {
      toast.error("No order selected.");
      return;
    }
    if (!isCancellableStatus(order.status)) {
      setErrorMessage("Only pending or confirmed orders can be cancelled.");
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

      await cancelOrder(order._id, tokenValue);

      toast.success(`Order ${order._id} cancelled successfully.`);
      setErrorMessage(null);
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to cancel the order. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!order) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Cancel Order</DialogTitle>
          <DialogDescription>
            Review the cancellation details for order{" "}
            <span className="break-all font-mono text-xs">{order._id}</span>.
            This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="space-y-1 text-sm">
              <p className="font-medium text-[var(--brand-charcoal)]">
                Order Amount: {formatAmount(order.amount)}
              </p>
              <p className="text-xs text-[var(--brand-charcoal)]/60">
                Order Status:{" "}
                <span className="font-medium capitalize text-[var(--brand-charcoal)]">
                  {order.status}
                </span>{" "}
                · Payment Status:{" "}
                <span className="font-medium capitalize text-[var(--brand-charcoal)]">
                  {order.paymentStatus}
                </span>
              </p>
            </div>
          </div>

          <Alert variant="destructive">
            <AlertCircleIcon aria-hidden="true" />
            <AlertDescription>
              This will cancel the order and update its status to Cancelled.
              Only pending or confirmed orders can be cancelled, and this action
              cannot be undone.
            </AlertDescription>
          </Alert>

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
            Keep Order
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isSubmitting || !isCancellableStatus(order.status)}
          >
            {isSubmitting ? (
              <>
                <Loader2Icon className="h-4 w-4 animate-spin" />
                Cancelling...
              </>
            ) : (
              "Cancel Order"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
