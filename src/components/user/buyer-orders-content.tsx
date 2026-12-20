"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  PackageOpenIcon,
  RotateCcwIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getMyOrders,
  type MyOrdersQueryParams,
  type OrdersListResult,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  BuyerOrdersTable,
  BuyerOrdersTableSkeleton,
} from "./buyer-orders-table";
import { BuyerOrdersPagination } from "./buyer-orders-pagination";

interface BuyerOrdersContentProps {
  searchParams: {
    page?: string;
  };
  basePath?: string;
}

const ORDERS_PAGE_SIZE = 10;

function parsePageNumber(raw: string | undefined): number {
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function buildQueryParams(params: { page?: string }): MyOrdersQueryParams {
  return {
    page: parsePageNumber(params.page),
    limit: ORDERS_PAGE_SIZE,
  };
}

export function BuyerOrdersContent({
  searchParams,
  basePath = "/dashboard/user/orders",
}: BuyerOrdersContentProps): React.JSX.Element {
  const [result, setResult] = useState<OrdersListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchOrders() {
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
        const data = await getMyOrders(queryParams, tokenValue);

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load your orders. Please try again.";
          setError(message);
          setResult(null);
          setIsLoading(false);
        }
      }
    }

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [searchParams.page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <BuyerOrdersTableSkeleton />;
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
            Unable to load your orders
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
            No orders available.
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
              No orders on this page
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
              The requested page has no orders. Return to the first page to
              continue viewing your orders.
            </p>
            <Link
              href={basePath}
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
            No orders yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            Your orders will appear here once you purchase an item from the
            marketplace.
          </p>
          <Link
            href="/listings"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
          >
            Browse Listings
          </Link>
        </div>
      );
    }

    const startItem = (result.page - 1) * ORDERS_PAGE_SIZE + 1;
    const endItem = Math.min(result.page * ORDERS_PAGE_SIZE, result.total);

    return (
      <>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            Showing {startItem}–{endItem} of {result.total}{" "}
            {result.total === 1 ? "order" : "orders"}
          </p>
        </div>

        <BuyerOrdersTable orders={result.orders} detailHrefBase={basePath} />

        {result.totalPages > 1 && (
          <BuyerOrdersPagination
            currentPage={result.page}
            totalPages={result.totalPages}
            basePath={basePath}
          />
        )}
      </>
    );
  };

  return <div className="space-y-4">{renderBody()}</div>;
}
