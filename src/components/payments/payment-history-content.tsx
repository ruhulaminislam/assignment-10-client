"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ReceiptTextIcon,
  RotateCcwIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getMyPayments,
  getSellerPayments,
  type PaymentHistoryListItem,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  PaymentHistoryTable,
  PaymentHistoryTableSkeleton,
} from "./payment-history-table";

interface PaymentHistoryContentProps {
  scope: "buyer" | "seller";
}

export function PaymentHistoryContent({
  scope,
}: PaymentHistoryContentProps): React.JSX.Element {
  const [payments, setPayments] = useState<PaymentHistoryListItem[] | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const isSeller = scope === "seller";

  useEffect(() => {
    let cancelled = false;

    async function fetchPayments() {
      setIsLoading(true);
      setError(null);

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

        const data = isSeller
          ? await getSellerPayments(tokenValue)
          : await getMyPayments(tokenValue);

        if (!cancelled) {
          setPayments(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load payment history. Please try again.";
          setError(message);
          setPayments(null);
          setIsLoading(false);
        }
      }
    }

    fetchPayments();

    return () => {
      cancelled = true;
    };
  }, [isSeller, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <PaymentHistoryTableSkeleton showBuyer={isSeller} />;
    }

    if (error) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-8 text-center sm:p-10"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangleIcon
              className="h-6 w-6 text-red-600"
              aria-hidden="true"
            />
          </div>
          <h2
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Unable to load payment history
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            {error}
          </p>
          <Button
            type="button"
            onClick={handleRetry}
            className="mt-5 h-10 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
          >
            <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
            Try Again
          </Button>
        </div>
      );
    }

    if (!payments) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            No payment history available.
          </p>
        </div>
      );
    }

    if (payments.length === 0) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
            <ReceiptTextIcon
              className="h-6 w-6 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <h2
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            No payment history yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            {isSeller
              ? "Payments received from buyers for your listings will appear here once a buyer completes payment."
              : "Your payment transactions will appear here once you make a purchase."}
          </p>
          <Link
            href={isSeller ? "/dashboard/seller/sales" : "/listings"}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
          >
            {isSeller ? "View My Sales" : "Browse Listings"}
          </Link>
        </div>
      );
    }

    return (
      <>
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          Showing {payments.length}{" "}
          {payments.length === 1 ? "payment" : "payments"}
        </p>
        <PaymentHistoryTable payments={payments} showBuyer={isSeller} />
      </>
    );
  };

  return <div className="space-y-4">{renderBody()}</div>;
}
