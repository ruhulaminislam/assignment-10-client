"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ListFilterIcon,
  ReceiptTextIcon,
  RotateCcwIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminPayments,
  type AdminPaymentsListResult,
  type AdminPaymentsQueryParams,
  type PaymentStatus,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { AdminTransactionsControls } from "./admin-transactions-controls";
import {
  AdminTransactionsTable,
  AdminTransactionsTableSkeleton,
} from "./admin-transactions-table";
import { AdminTransactionsPagination } from "./admin-transactions-pagination";

interface AdminTransactionsContentProps {
  searchParams: {
    search?: string;
    status?: string;
    from?: string;
    to?: string;
    page?: string;
  };
}

const TRANSACTIONS_PAGE_SIZE = 10;

const STATUS_VALUES: PaymentStatus[] = [
  "pending",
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

function parsePaymentStatus(
  raw: string | undefined,
): PaymentStatus | undefined {
  if (!raw) return undefined;
  return STATUS_VALUES.includes(raw as PaymentStatus)
    ? (raw as PaymentStatus)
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
  status?: PaymentStatus;
  from?: string;
  to?: string;
}): string {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  const query = params.toString();
  return `/dashboard/admin/transactions${query ? `?${query}` : ""}`;
}

export function AdminTransactionsContent({
  searchParams,
}: AdminTransactionsContentProps): React.JSX.Element {
  const [result, setResult] = useState<AdminPaymentsListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const search = searchParams.search?.trim() || undefined;
  const status = parsePaymentStatus(searchParams.status);
  const from = parseDateInput(searchParams.from);
  const to = parseDateInput(searchParams.to);
  const page = parsePageNumber(searchParams.page);

  useEffect(() => {
    let cancelled = false;

    async function fetchTransactions() {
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

        const queryParams: AdminPaymentsQueryParams = {
          search,
          status,
          from: from ? toStartOfDayIso(from) : undefined,
          to: to ? toEndOfDayIso(to) : undefined,
          page,
          limit: TRANSACTIONS_PAGE_SIZE,
        };
        const data = await getAdminPayments(queryParams, tokenValue);

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load transactions. Please try again.";
          setError(message);
          setResult(null);
          setIsLoading(false);
        }
      }
    }

    fetchTransactions();

    return () => {
      cancelled = true;
    };
  }, [search, status, from, to, page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <AdminTransactionsTableSkeleton />;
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
            Unable to load transactions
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
            No transactions available.
          </p>
        </div>
      );
    }

    if (result.payments.length === 0) {
      const hasActiveFilters = Boolean(search || status || from || to);
      const isPageOutOfRange = result.total > 0;

      if (isPageOutOfRange) {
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
              No transactions on this page
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
              The requested page has no transactions. Return to the first page
              to continue viewing platform transactions.
            </p>
            <Link
              href={buildFirstPageHref({
                search,
                status,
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
              <ReceiptTextIcon
                className="h-6 w-6 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
            )}
          </div>
          <h2
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {hasActiveFilters
              ? "No matching transactions"
              : "No transactions found"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            {hasActiveFilters
              ? "No transactions match your current search or filter criteria."
              : "There are currently no payment transactions on the platform."}
          </p>
          {hasActiveFilters && (
            <Link
              href="/dashboard/admin/transactions"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              Clear Filters
            </Link>
          )}
        </div>
      );
    }

    const startItem = (result.page - 1) * TRANSACTIONS_PAGE_SIZE + 1;
    const endItem = Math.min(
      result.page * TRANSACTIONS_PAGE_SIZE,
      result.total,
    );

    return (
      <>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            Showing {startItem}–{endItem} of {result.total}{" "}
            {result.total === 1 ? "transaction" : "transactions"}
          </p>
        </div>

        <AdminTransactionsTable payments={result.payments} />

        {result.totalPages > 1 && (
          <AdminTransactionsPagination
            currentPage={result.page}
            totalPages={result.totalPages}
            search={search}
            status={status}
            from={from}
            to={to}
          />
        )}
      </>
    );
  };

  return (
    <div className="space-y-4">
      <AdminTransactionsControls
        key={`${search ?? ""}-${status ?? ""}-${from ?? ""}-${to ?? ""}`}
        currentSearch={search}
        currentStatus={status}
        currentFrom={from}
        currentTo={to}
        disabled={isLoading}
      />
      {renderBody()}
    </div>
  );
}
