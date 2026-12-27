"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangleIcon, PackageXIcon, RotateCcwIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminPayments,
  getOrderById,
  type OrderDetail,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  AdminOrderDetails,
  AdminOrderDetailsSkeleton,
} from "./admin-order-details";
import { RefundOrderDialog } from "./refund-order-dialog";
import { CancelOrderDialog } from "./cancel-order-dialog";

interface AdminOrderDetailsContentProps {
  orderId: string;
}

export function AdminOrderDetailsContent({
  orderId,
}: AdminOrderDetailsContentProps): React.JSX.Element {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [paymentLookupError, setPaymentLookupError] = useState<string | null>(
    null,
  );
  const [isRefundDialogOpen, setIsRefundDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchOrder() {
      setIsLoading(true);
      setError(null);
      setIsNotFound(false);
      setPaymentId(null);
      setPaymentLookupError(null);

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

        const data = await getOrderById(orderId, tokenValue);

        let resolvedPaymentId: string | null = null;
        let lookupError: string | null = null;

        if (data && data.paymentStatus === "paid") {
          try {
            const paymentsResult = await getAdminPayments(
              {
                search: data._id,
                status: "paid",
                limit: 10,
              },
              tokenValue,
            );

            const matchingPayment = paymentsResult.payments.find((payment) => {
              const paymentOrderId =
                typeof payment.orderId === "string"
                  ? payment.orderId
                  : (payment.orderId?._id ?? null);
              return paymentOrderId === data._id && payment.status === "paid";
            });

            if (matchingPayment) {
              resolvedPaymentId = matchingPayment._id;
            } else {
              lookupError = "No paid payment record was found for this order.";
            }
          } catch (lookupErr) {
            lookupError =
              lookupErr instanceof Error
                ? lookupErr.message
                : "Failed to load payment details for this order.";
          }
        }

        if (!cancelled) {
          if (!data) {
            setOrder(null);
            setIsNotFound(true);
            setPaymentId(null);
            setPaymentLookupError(null);
          } else {
            setOrder(data);
            setPaymentId(resolvedPaymentId);
            setPaymentLookupError(lookupError);
          }
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load order details. Please try again.";
          setError(message);
          setOrder(null);
          setPaymentId(null);
          setPaymentLookupError(null);
          setIsLoading(false);
        }
      }
    }

    fetchOrder();

    return () => {
      cancelled = true;
    };
  }, [orderId, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  if (isLoading) {
    return <AdminOrderDetailsSkeleton />;
  }

  if (isNotFound) {
    return (
      <div className="rounded-2xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center shadow-sm sm:py-14">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
          <PackageXIcon
            className="h-5 w-5 text-[var(--brand-pine)]"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Order not found
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
          We couldn&apos;t find an order with this ID. It may have been removed
          or the link may be incorrect.
        </p>
        <Link
          href="/dashboard/admin/orders"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]"
        >
          Back to Manage Orders
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center sm:py-14"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <AlertTriangleIcon
            className="h-5 w-5 text-red-600"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Unable to load order details
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          {error}
        </p>
        <Button
          type="button"
          onClick={handleRetry}
          className="mt-5 h-11 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] shadow-sm transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]"
        >
          <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
          Try Again
        </Button>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-2xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center shadow-sm">
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          No order details available.
        </p>
      </div>
    );
  }

  return (
    <>
      <AdminOrderDetails
        order={order}
        canRefund={Boolean(paymentId) && order.paymentStatus === "paid"}
        paymentLookupError={paymentLookupError}
        onRefund={() => setIsRefundDialogOpen(true)}
        onRetryPaymentLookup={handleRetry}
        canCancel={order.status === "pending" || order.status === "confirmed"}
        onCancel={() => setIsCancelDialogOpen(true)}
      />
      <RefundOrderDialog
        key={`${order._id}-${paymentId ?? "none"}`}
        open={isRefundDialogOpen}
        onOpenChange={setIsRefundDialogOpen}
        order={order}
        paymentId={paymentId}
        onSuccess={handleRetry}
      />
      <CancelOrderDialog
        key={`${order._id}-${order.status}-cancel`}
        open={isCancelDialogOpen}
        onOpenChange={setIsCancelDialogOpen}
        order={order}
        onSuccess={handleRetry}
      />
    </>
  );
}
