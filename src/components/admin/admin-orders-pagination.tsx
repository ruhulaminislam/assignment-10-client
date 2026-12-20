"use client";

import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderPaymentStatus, OrderStatus } from "@/lib/api";

interface AdminOrdersPaginationProps {
  currentPage: number;
  totalPages: number;
  search?: string;
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
  from?: string;
  to?: string;
}

function buildHref(
  page: number,
  filters: {
    search?: string;
    status?: OrderStatus;
    paymentStatus?: OrderPaymentStatus;
    from?: string;
    to?: string;
  },
): string {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.paymentStatus) params.set("paymentStatus", filters.paymentStatus);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();
  return `/dashboard/admin/orders${query ? `?${query}` : ""}`;
}

const baseButtonClass =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2";

const enabledButtonClass =
  "border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30";

const disabledButtonClass =
  "border-[var(--brand-sage)] bg-white/50 text-[var(--brand-charcoal)]/40 cursor-not-allowed";

const activeButtonClass =
  "border-[var(--brand-pine)] bg-[var(--brand-pine)] text-[var(--brand-ivory)]";

export function AdminOrdersPagination({
  currentPage,
  totalPages,
  search,
  status,
  paymentStatus,
  from,
  to,
}: AdminOrdersPaginationProps): React.JSX.Element {
  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const filters = { search, status, paymentStatus, from, to };

  const getPageNumbers = (): (number | "ellipsis")[] => {
    const pages: (number | "ellipsis")[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    pages.push(1);

    if (currentPage <= 3) {
      for (let i = 2; i <= 4; i++) {
        pages.push(i);
      }
      pages.push("ellipsis");
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push("ellipsis");
      for (let i = totalPages - 3; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push("ellipsis");
      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        pages.push(i);
      }
      pages.push("ellipsis");
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <nav
      className="flex items-center justify-center gap-1"
      aria-label="Pagination"
    >
      {hasPrevious ? (
        <Link
          href={buildHref(currentPage - 1, filters)}
          className={cn(baseButtonClass, enabledButtonClass)}
          aria-label="Go to previous page"
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </Link>
      ) : (
        <span
          className={cn(baseButtonClass, disabledButtonClass)}
          aria-label="Previous page (disabled)"
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </span>
      )}

      {pageNumbers.map((pageNum, idx) =>
        pageNum === "ellipsis" ? (
          <span
            key={`ellipsis-${idx}`}
            className="flex h-9 w-9 items-center justify-center text-[var(--brand-charcoal)]/40"
            aria-hidden="true"
          >
            …
          </span>
        ) : pageNum === currentPage ? (
          <span
            key={pageNum}
            className={cn(baseButtonClass, activeButtonClass)}
            aria-label={`Page ${pageNum} (current)`}
            aria-current="page"
          >
            {pageNum}
          </span>
        ) : (
          <Link
            key={pageNum}
            href={buildHref(pageNum, filters)}
            className={cn(baseButtonClass, enabledButtonClass)}
            aria-label={`Go to page ${pageNum}`}
          >
            {pageNum}
          </Link>
        ),
      )}

      {hasNext ? (
        <Link
          href={buildHref(currentPage + 1, filters)}
          className={cn(baseButtonClass, enabledButtonClass)}
          aria-label="Go to next page"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      ) : (
        <span
          className={cn(baseButtonClass, disabledButtonClass)}
          aria-label="Next page (disabled)"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
