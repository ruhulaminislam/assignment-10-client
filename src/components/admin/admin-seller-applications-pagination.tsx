"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminSellerApplicationsPaginationProps {
  currentPage: number;
  totalPages: number;
  status?: string;
  currentTab: "registrations" | "applications";
}

function buildPageUrl(
  searchParams: URLSearchParams,
  page: number,
  status: string | undefined,
  tab: "registrations" | "applications",
): string {
  const params = new URLSearchParams(searchParams);
  params.set("page", page.toString());
  params.set("tab", tab);
  
  if (status) {
    params.set("status", status);
  } else {
    params.delete("status");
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

export function AdminSellerApplicationsPagination({
  currentPage,
  totalPages,
  status,
  currentTab,
}: AdminSellerApplicationsPaginationProps): React.JSX.Element {
  const searchParams = useSearchParams();
  const currentStatus = status || searchParams.get("status") || undefined;

  const pageNumbers: Array<number | "ellipsis"> = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      pageNumbers.push(i);
    }
  } else {
    pageNumbers.push(1);

    if (currentPage > 3) {
      pageNumbers.push("ellipsis");
    }

    const startPage = Math.max(2, currentPage - 1);
    const endPage = Math.min(totalPages - 1, currentPage + 1);

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    if (currentPage < totalPages - 2) {
      pageNumbers.push("ellipsis");
    }

    pageNumbers.push(totalPages);
  }

  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <div className="flex items-center justify-center gap-1">
      {/* Previous Button */}
      {hasPrevious ? (
        <Link
          href={buildPageUrl(
            searchParams,
            currentPage - 1,
            currentStatus,
            currentTab,
          )}
          className={cn(baseButtonClass, enabledButtonClass)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className={cn(baseButtonClass, disabledButtonClass)}>
          <ChevronLeft className="h-4 w-4" />
        </span>
      )}

      {/* Page Numbers */}
      {pageNumbers.map((pageNumber, index) => {
        if (pageNumber === "ellipsis") {
          return (
            <span
              key={`ellipsis-${index}`}
              className="px-2 text-[var(--brand-charcoal)]/60"
            >
              ...
            </span>
          );
        }

        const isActive = pageNumber === currentPage;

        return isActive ? (
          <span
            key={pageNumber}
            className={cn(baseButtonClass, activeButtonClass)}
            aria-current="page"
          >
            {pageNumber}
          </span>
        ) : (
          <Link
            key={pageNumber}
            href={buildPageUrl(
              searchParams,
              pageNumber,
              currentStatus,
              currentTab,
            )}
            className={cn(baseButtonClass, enabledButtonClass)}
            aria-label={`Go to page ${pageNumber}`}
          >
            {pageNumber}
          </Link>
        );
      })}

      {/* Next Button */}
      {hasNext ? (
        <Link
          href={buildPageUrl(
            searchParams,
            currentPage + 1,
            currentStatus,
            currentTab,
          )}
          className={cn(baseButtonClass, enabledButtonClass)}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className={cn(baseButtonClass, disabledButtonClass)}>
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </div>
  );
}
