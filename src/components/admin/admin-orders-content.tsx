"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ListFilterIcon,
  PackageOpenIcon,
  RotateCcwIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminOrders,
  type AdminOrderListItem,
  type AdminOrdersListResult,
  type AdminOrdersQueryParams,
  type OrderPaymentStatus,
  type OrderStatus,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { AdminOrdersControls } from "./admin-orders-controls";
import {
  AdminOrdersTable,
  AdminOrdersTableSkeleton,
} from "./admin-orders-table";
import { AdminOrdersPagination } from "./admin-orders-pagination";
import { AdminOrderDetailsDialog } from "./admin-order-details-dialog";
import { CancelOrderDialog } from "./cancel-order-dialog";

interface AdminOrdersContentProps {
  searchParams: {
    search?: string;
    status?: string;
    paymentStatus?: string;
    from?: string;
    to?: string;
    page?: string;
  };
}

const ORDERS_PAGE_SIZE = 10;

const STATUS_VALUES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

const PAYMENT_STATUS_VALUES: OrderPaymentStatus[] = [
  "unpaid",
  "paid",
  "failed",
  "refunded",
];

const DATE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parsePageNumber(raw: string | undefined): number {
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function parseOrderStatus(raw: string | undefined): OrderStatus | undefined {
  if (!raw) return undefined;
  return STATUS_VALUES.includes(raw as OrderStatus)
    ? (raw as OrderStatus)
    : undefined;
}

function parsePaymentStatus(
  raw: string | undefined,
): OrderPaymentStatus | undefined {
  if (!raw) return undefined;
  return PAYMENT_STATUS_VALUES.includes(raw as OrderPaymentStatus)
    ? (raw as OrderPaymentStatus)
    : undefined;
}

function parseDateInput(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!DATE_INPUT_PATTERN.test(trimmed)) return undefined;

  const [year, month, day] = trimmed.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }

  return trimmed;
}

function toStartOfDayIso(dateValue: string): string {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0).toISOString();
}

function toEndOfDayIso(dateValue: string): string {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day, 23, 59, 59, 999).toISOString();
}

function buildFirstPageHref(filters: {
  search?: string;
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
  from?: string;
  to?: string;
}): string {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.paymentStatus) params.set("paymentStatus", filters.paymentStatus);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  const query = params.toString();
  return `/dashboard/admin/orders${query ? `?${query}` : ""}`;
}

export function AdminOrdersContent({
  searchParams,
}: AdminOrdersContentProps): React.JSX.Element {
  const [result, setResult] = useState<AdminOrdersListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderToCancel, setOrderToCancel] =
    useState<AdminOrderListItem | null>(null);

  const search = searchParams.search?.trim() || undefined;
  const status = parseOrderStatus(searchParams.status);
  const paymentStatus = parsePaymentStatus(searchParams.paymentStatus);
  const from = parseDateInput(searchParams.from);
  const to = parseDateInput(searchParams.to);
  const page = parsePageNumber(searchParams.page);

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
          throw new Error(
            tokenResponse.error?.message ||
              "Your session has expired. Please sign in again.",
          );
        }

        const queryParams: AdminOrdersQueryParams = {
          search,
          status,
          paymentStatus,
          from: from ? toStartOfDayIso(from) : undefined,
          to: to ? toEndOfDayIso(to) : undefined,
          page,
          limit: ORDERS_PAGE_SIZE,
        };
        const data = await getAdminOrders(queryParams, tokenValue);

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load orders. Please try again.";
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
  }, [search, status, paymentStatus, from, to, page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <AdminOrdersTableSkeleton />;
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
            Unable to load orders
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
      const hasActiveFilters = Boolean(
        search || status || paymentStatus || from || to,
      );
      const isPageOutOfRange = result.total > 0;

      if (isPageOutOfRange) {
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
              continue viewing platform orders.
            </p>
            <Link
              href={buildFirstPageHref({
                search,
                status,
                paymentStatus,
                from,
                to,
              })}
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
            {hasActiveFilters ? (
              <ListFilterIcon
                className="h-6 w-6 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            ) : (
              <PackageOpenIcon
                className="h-6 w-6 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            )}
          </div>
          <h2
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {hasActiveFilters ? "No matching orders" : "No orders found"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            {hasActiveFilters
              ? "No orders match your current search or filter criteria."
              : "There are currently no orders on the platform."}
          </p>
          {hasActiveFilters && (
            <Link
              href="/dashboard/admin/orders"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              Clear Filters
            </Link>
          )}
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

        <AdminOrdersTable
          orders={result.orders}
          onViewDetails={setSelectedOrderId}
          onCancelOrder={setOrderToCancel}
        />

        {result.totalPages > 1 && (
          <AdminOrdersPagination
            currentPage={result.page}
            totalPages={result.totalPages}
            search={search}
            status={status}
            paymentStatus={paymentStatus}
            from={from}
            to={to}
          />
        )}
      </>
    );
  };

  return (
    <div className="space-y-4">
      <AdminOrdersControls
        key={`${search ?? ""}-${status ?? ""}-${paymentStatus ?? ""}-${from ?? ""}-${to ?? ""}`}
        currentSearch={search}
        currentStatus={status}
        currentPaymentStatus={paymentStatus}
        currentFrom={from}
        currentTo={to}
        disabled={isLoading}
      />
      {renderBody()}
      <AdminOrderDetailsDialog
        open={selectedOrderId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedOrderId(null);
          }
        }}
        orderId={selectedOrderId}
        onOrderCancelled={handleRetry}
      />
      <CancelOrderDialog
        key={orderToCancel?._id ?? "none"}
        open={orderToCancel !== null}
        onOpenChange={(open) => {
          if (!open) {
            setOrderToCancel(null);
          }
        }}
        order={orderToCancel}
        onSuccess={handleRetry}
      />
    </div>
  );
}
