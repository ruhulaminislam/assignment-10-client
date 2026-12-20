"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertTriangleIcon,
  PackageXIcon,
  RotateCcwIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getMyReviews,
  getOrderById,
  markOrderAsDelivered,
  type OrderDetail,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  BuyerOrderDetails,
  BuyerOrderDetailsSkeleton,
} from "./buyer-order-details";
import { ReviewOrderDialog } from "./review-order-dialog";

interface BuyerOrderDetailsContentProps {
  orderId: string;
  backHref?: string;
  backLabel?: string;
}

export function BuyerOrderDetailsContent({
  orderId,
  backHref = "/dashboard/user/orders",
  backLabel = "Back to My Orders",
}: BuyerOrderDetailsContentProps): React.JSX.Element {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [isMarkingDelivered, setIsMarkingDelivered] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchOrder() {
      setIsLoading(true);
      setError(null);
      setIsNotFound(false);
      setHasReviewed(false);

      try {
        const tokenResponse = (await authClient.$fetch("/token", {
          method: "GET",
        })) as {
          data?: { token?: unknown } | null;
          error?: { status?: number; message?: string } | null;
        };

        const tokenValue = tokenResponse.data?.token;
        if (typeof tokenValue !== "string" || !tokenValue) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        const data = await getOrderById(orderId, tokenValue);

        let hasExistingReview = false;
        if (data && data.status === "delivered") {
          try {
            const myReviews = await getMyReviews(tokenValue);
            hasExistingReview = myReviews.some(
              (review) => review.orderId === data._id,
            );
          } catch {
            hasExistingReview = false;
          }
        }

        if (!cancelled) {
          if (!data) {
            setOrder(null);
            setIsNotFound(true);
            setHasReviewed(false);
          } else {
            setOrder(data);
            setHasReviewed(hasExistingReview);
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

  const handleReviewSubmitted = () => {
    setHasReviewed(true);
  };

  const handleMarkAsDelivered = async (order: OrderDetail): Promise<void> => {
    if (isMarkingDelivered) {
      return;
    }

    setIsMarkingDelivered(true);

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

      await markOrderAsDelivered(order._id, tokenValue);
      toast.success("Order marked as delivered.");
      setReloadKey((current) => current + 1);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to mark order as delivered. Please try again.";
      toast.error(message);
    } finally {
      setIsMarkingDelivered(false);
    }
  };

  if (isLoading) {
    return <BuyerOrderDetailsSkeleton />;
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
          href={backHref}
          className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]"
        >
          {backLabel}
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
      <BuyerOrderDetails
        order={order}
        isMarkingDelivered={isMarkingDelivered}
        onMarkAsDelivered={handleMarkAsDelivered}
        hasReviewed={hasReviewed}
        onLeaveReview={() => setIsReviewDialogOpen(true)}
      />
      <ReviewOrderDialog
        key={order._id}
        open={isReviewDialogOpen}
        onOpenChange={setIsReviewDialogOpen}
        order={order}
        onSuccess={handleReviewSubmitted}
        onAlreadyReviewed={handleReviewSubmitted}
      />
    </>
  );
}
