"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertTriangleIcon,
  PackageOpenIcon,
  RotateCcwIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getSellerOrders,
  markOrderAsShipped,
  type SalesOrderListItem,
  type SalesOrdersListResult,
  type SalesOrdersQueryParams,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  SellerSalesTable,
  SellerSalesTableSkeleton,
} from "./seller-sales-table";
import { SellerSalesPagination } from "./seller-sales-pagination";

interface SellerSalesContentProps {
  searchParams: {
    page?: string;
  };
}

const SALES_PAGE_SIZE = 10;

function parsePageNumber(raw: string | undefined): number {
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function buildQueryParams(params: { page?: string }): SalesOrdersQueryParams {
  return {
    page: parsePageNumber(params.page),
    limit: SALES_PAGE_SIZE,
  };
}

export function SellerSalesContent({
  searchParams,
}: SellerSalesContentProps): React.JSX.Element {
  const [result, setResult] = useState<SalesOrdersListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [shippingOrderId, setShippingOrderId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchSales() {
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
          throw new Error("Your session has expired. Please sign in again.");
        }

        const queryParams = buildQueryParams({
          page: searchParams.page,
        });
        const data = await getSellerOrders(queryParams, tokenValue);

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load your sales. Please try again.";
          setError(message);
          setResult(null);
          setIsLoading(false);
        }
      }
    }

    fetchSales();

    return () => {
      cancelled = true;
    };
  }, [searchParams.page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const handleMarkAsShipped = async (
    order: SalesOrderListItem,
  ): Promise<void> => {
    if (shippingOrderId !== null) {
      return;
    }

    setShippingOrderId(order._id);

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

      await markOrderAsShipped(order._id, tokenValue);
      toast.success("Order marked as shipped.");
      setReloadKey((current) => current + 1);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to mark order as shipped. Please try again.";
      toast.error(message);
    } finally {
      setShippingOrderId(null);
    }
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <SellerSalesTableSkeleton />;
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
            Unable to load your sales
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

    if (!result) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            No sales available.
          </p>
        </div>
      );
    }

    if (result.orders.length === 0) {
      if (result.total > 0) {
        return (
          <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
              <PackageOpenIcon
                className="h-6 w-6 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            </div>
            <h2
              className="text-lg font-semibold text-[var(--brand-charcoal)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              No sales on this page
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
              The requested page has no sales. Return to the first page to
              continue viewing your sales.
            </p>
            <Link
              href="/dashboard/seller/sales"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              Go to First Page
            </Link>
          </div>
        );
      }

      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
            <PackageOpenIcon
              className="h-6 w-6 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <h2
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            No sales yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            Orders received for your listings will appear here once buyers
            purchase your items.
          </p>
          <Link
            href="/dashboard/seller/listings"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
          >
            View My Listings
          </Link>
        </div>
      );
    }

    const startItem = (result.page - 1) * SALES_PAGE_SIZE + 1;
    const endItem = Math.min(result.page * SALES_PAGE_SIZE, result.total);

    return (
      <>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            Showing {startItem}–{endItem} of {result.total}{" "}
            {result.total === 1 ? "sale" : "sales"}
          </p>
        </div>

        <SellerSalesTable
          orders={result.orders}
          shippingOrderId={shippingOrderId}
          onMarkAsShipped={handleMarkAsShipped}
        />

        {result.totalPages > 1 && (
          <SellerSalesPagination
            currentPage={result.page}
            totalPages={result.totalPages}
          />
        )}
      </>
    );
  };

  return <div className="space-y-4">{renderBody()}</div>;
}
