"use client";

import { useEffect, useState } from "react";
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircle2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  PackageCheckIcon,
  PackageOpenIcon,
  RotateCcwIcon,
  TruckIcon,
  UserRoundIcon,
  XCircleIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminSellerSales,
  type OrderPartySummary,
  type OrderPaymentStatus,
  type OrderStatus,
  type SalesOrdersListResult,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AdminSellerSalesPanelProps {
  sellerId: string;
}

const PAGE_SIZE = 10;
const SKELETON_ROWS = 5;

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function getBuyerName(buyer: OrderPartySummary | string | null): string {
  if (buyer && typeof buyer === "object" && buyer.name?.trim()) {
    return buyer.name;
  }
  return "Buyer information unavailable";
}

function getBuyerEmail(buyer: OrderPartySummary | string | null): string | null {
  if (buyer && typeof buyer === "object" && buyer.email?.trim()) {
    return buyer.email;
  }
  return null;
}

function getOrderStatusBadge(status: OrderStatus): React.JSX.Element {
  switch (status) {
    case "pending":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium text-[var(--brand-charcoal)]/80">
          <ClockIcon className="h-3 w-3" aria-hidden="true" />
          Pending
        </span>
      );
    case "confirmed":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Confirmed
        </span>
      );
    case "shipped":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-700">
          <TruckIcon className="h-3 w-3" aria-hidden="true" />
          Shipped
        </span>
      );
    case "delivered":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <PackageCheckIcon className="h-3 w-3" aria-hidden="true" />
          Delivered
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Cancelled
        </span>
      );
    case "refunded":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium capitalize text-[var(--brand-charcoal)]/80">
          {status}
        </span>
      );
  }
}

function getPaymentStatusBadge(
  status: OrderPaymentStatus,
): React.JSX.Element {
  switch (status) {
    case "paid":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Paid
        </span>
      );
    case "unpaid":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
          <AlertCircleIcon className="h-3 w-3" aria-hidden="true" />
          Unpaid
        </span>
      );
    case "failed":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Failed
        </span>
      );
    case "refunded":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
          <RotateCcwIcon className="h-3 w-3" aria-hidden="true" />
          Refunded
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium capitalize text-[var(--brand-charcoal)]/80">
          {status}
        </span>
      );
  }
}

function SellerSalesTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading seller sales"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Order ID
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Buyer
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Listing
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Amount
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Payment Status
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Order Status
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Created
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: SKELETON_ROWS }).map((_, index) => (
            <TableRow
              key={index}
              className="border-[var(--brand-sage)] hover:bg-transparent"
            >
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-36 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-[var(--brand-sage)]" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
                    <div className="h-3 w-32 animate-pulse rounded bg-[var(--brand-sage)]" />
                  </div>
                </div>
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-40 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="mx-auto h-6 w-24 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="mx-auto h-6 w-24 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function AdminSellerSalesPanel({
  sellerId,
}: AdminSellerSalesPanelProps): React.JSX.Element {
  const [result, setResult] = useState<SalesOrdersListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);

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
          throw new Error(
            tokenResponse.error?.message ||
              "Your session has expired. Please sign in again.",
          );
        }

        const data = await getAdminSellerSales(
          sellerId,
          { page, limit: PAGE_SIZE },
          tokenValue,
        );

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load seller sales. Please try again.";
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
  }, [sellerId, page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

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
        <h3
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Unable to load seller sales
        </h3>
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
    if (result.total > 0 && result.page > 1) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
            <PackageOpenIcon
              className="h-6 w-6 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <h3
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            No sales on this page
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            The requested page has no sales. Return to the first page to
            continue viewing this seller&apos;s sales.
          </p>
          <Button
            type="button"
            onClick={() => setPage(1)}
            className="mt-5 h-10 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
          >
            Go to First Page
          </Button>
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
        <h3
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          No sales found
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          This seller has not made any sales yet.
        </p>
      </div>
    );
  }

  const startItem = (result.page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(result.page * PAGE_SIZE, result.total);

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--brand-charcoal)]/60">
        Showing {startItem}–{endItem} of {result.total}{" "}
        {result.total === 1 ? "sale" : "sales"}
      </p>

      <div className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
              <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
                Order ID
              </TableHead>
              <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
                Buyer
              </TableHead>
              <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
                Listing
              </TableHead>
              <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
                Amount
              </TableHead>
              <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
                Payment Status
              </TableHead>
              <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
                Order Status
              </TableHead>
              <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
                Created
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.orders.map((order) => {
              const buyerName = getBuyerName(order.buyerId);
              const buyerEmail = getBuyerEmail(order.buyerId);

              return (
                <TableRow
                  key={order._id}
                  className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
                >
                  <TableCell className="max-w-[200px] whitespace-normal px-4 py-3.5">
                    <span className="break-all font-mono text-xs text-[var(--brand-charcoal)]/70">
                      {order._id}
                    </span>
                  </TableCell>
                  <TableCell className="min-w-[200px] px-4 py-3.5">
                    <div className="flex items-start gap-2">
                      <span
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-sage)]/60 text-[var(--brand-pine)]"
                        aria-hidden="true"
                      >
                        <UserRoundIcon className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span
                          className="block truncate font-medium text-[var(--brand-charcoal)]"
                          title={buyerName}
                        >
                          {buyerName}
                        </span>
                        {buyerEmail ? (
                          <span
                            className="block truncate text-xs text-[var(--brand-charcoal)]/60"
                            title={buyerEmail}
                          >
                            {buyerEmail}
                          </span>
                        ) : null}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[260px] px-4 py-3.5 font-medium text-[var(--brand-charcoal)]">
                    <span
                      className="block truncate"
                      title={order.listingId?.title ?? undefined}
                    >
                      {order.listingId?.title ?? "Listing no longer available"}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-[var(--brand-pine)]">
                    {formatAmount(order.amount)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-center">
                    {getPaymentStatusBadge(order.paymentStatus)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-center">
                    {getOrderStatusBadge(order.status)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-sm text-[var(--brand-charcoal)]/60">
                    {formatDate(order.createdAt)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {result.totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            Page {result.page} of {result.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={result.page <= 1}
              onClick={() => setPage(result.page - 1)}
              className="h-9 border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
            >
              <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={result.page >= result.totalPages}
              onClick={() => setPage(result.page + 1)}
              className="h-9 border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
            >
              Next
              <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
