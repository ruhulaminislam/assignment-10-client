"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminSellersPaginationProps {
  currentPage: number;
  totalPages: number;
  sellerStatus?: string;
}

function buildHref(page: number, sellerStatus?: string): string {
  const params = new URLSearchParams();
  if (sellerStatus) {
    params.set("sellerStatus", sellerStatus);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/dashboard/admin/sellers${query ? `?${query}` : ""}`;
}

const baseButtonClass =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2";

const enabledButtonClass =
  "border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30";

const disabledButtonClass =
  "border-[var(--brand-sage)] bg-white/50 text-[var(--brand-charcoal)]/40 cursor-not-allowed";

const activeButtonClass =
  "border-[var(--brand-pine)] bg-[var(--brand-pine)] text-[var(--brand-ivory)]";

export function AdminSellersPagination({
  currentPage,
  totalPages,
  sellerStatus,
}: AdminSellersPaginationProps): React.JSX.Element {
  const searchParams = useSearchParams();
  const currentStatus = sellerStatus || searchParams.get("sellerStatus") || undefined;

  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;

  // Generate page numbers to show (max 7 visible)
  const getPageNumbers = (): (number | "ellipsis")[] => {
    const pages: (number | "ellipsis")[] = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    // Always show first page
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
      {/* Previous Button */}
      {hasPrevious ? (
        <Link
          href={buildHref(currentPage - 1, currentStatus)}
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

      {/* Page Numbers */}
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
            href={buildHref(pageNum, currentStatus)}
            className={cn(baseButtonClass, enabledButtonClass)}
            aria-label={`Go to page ${pageNum}`}
          >
            {pageNum}
          </Link>
        ),
      )}

      {/* Next Button */}
      {hasNext ? (
        <Link
          href={buildHref(currentPage + 1, currentStatus)}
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
