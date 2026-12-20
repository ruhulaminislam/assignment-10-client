"use client";

import { useState } from "react";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { refundPayment, type OrderDetail } from "@/lib/api";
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

interface RefundOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: OrderDetail | null;
  paymentId: string | null;
  onSuccess: () => void;
}

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

export function RefundOrderDialog({
  open,
  onOpenChange,
  order,
  paymentId,
  onSuccess,
}: RefundOrderDialogProps): React.JSX.Element | null {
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
    if (!paymentId) {
      setErrorMessage("No paid payment record was found for this order.");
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

      await refundPayment(paymentId, tokenValue);

      toast.success(
        `Refund of ${formatAmount(order.amount)} for order ${order._id} processed successfully.`,
      );
      setErrorMessage(null);
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to process the refund. Please try again.";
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
          <DialogTitle>Refund Payment</DialogTitle>
          <DialogDescription>
            Review the refund details for order{" "}
            <span className="font-mono text-xs">{order._id}</span>. This action
            cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/10 p-4">
            <div className="space-y-1 text-sm">
              <p className="font-medium text-[var(--brand-charcoal)]">
                Refund Amount: {formatAmount(order.amount)}
              </p>
              <p className="text-xs text-[var(--brand-charcoal)]/60">
                Payment Status:{" "}
                <span className="font-medium text-[var(--brand-charcoal)]">
                  Paid
                </span>{" "}
                · Order Status:{" "}
                <span className="font-medium capitalize text-[var(--brand-charcoal)]">
                  {order.status}
                </span>
              </p>
              {paymentId ? (
                <p className="break-all font-mono text-[11px] text-[var(--brand-charcoal)]/55">
                  Payment ID: {paymentId}
                </p>
              ) : null}
            </div>
          </div>

          <Alert>
            <AlertCircleIcon aria-hidden="true" />
            <AlertDescription>
              This will submit a refund through Stripe and mark both the payment
              and the order as refunded. Refunds processed by Stripe cannot be
              cancelled from this application.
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
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isSubmitting || !paymentId}
          >
            {isSubmitting ? (
              <>
                <Loader2Icon className="h-4 w-4 animate-spin" />
                Processing Refund...
              </>
            ) : (
              "Confirm Refund"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
