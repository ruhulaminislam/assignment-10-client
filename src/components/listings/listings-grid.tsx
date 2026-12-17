"use client";

import { FormEvent, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

interface ListingsGridProps {
  params: {
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    condition?: string;
    location?: string;
    sort?: string;
    page?: string;
  };
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

export function ListingsGrid({ params }: ListingsGridProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const currentPage = parseInt(params.page || "1", 10);
  const currentSort = params.sort || "newest";

  const handleSortChange = (e: FormEvent<HTMLSelectElement>) => {
    const sort = e.currentTarget.value;
    const queryParams = new URLSearchParams();

    if (params.search) queryParams.set("search", params.search);
    if (params.category) queryParams.set("category", params.category);
    if (params.minPrice) queryParams.set("minPrice", params.minPrice);
    if (params.maxPrice) queryParams.set("maxPrice", params.maxPrice);
    if (params.condition) queryParams.set("condition", params.condition);
    if (params.location) queryParams.set("location", params.location);
    if (sort) queryParams.set("sort", sort);
    queryParams.set("page", "1");

    startTransition(() => {
      router.push(`/listings?${queryParams.toString()}`);
    });
  };

  const handlePageChange = (newPage: number) => {
    const queryParams = new URLSearchParams();

    if (params.search) queryParams.set("search", params.search);
    if (params.category) queryParams.set("category", params.category);
    if (params.minPrice) queryParams.set("minPrice", params.minPrice);
    if (params.maxPrice) queryParams.set("maxPrice", params.maxPrice);
    if (params.condition) queryParams.set("condition", params.condition);
    if (params.location) queryParams.set("location", params.location);
    if (currentSort) queryParams.set("sort", currentSort);
    queryParams.set("page", newPage.toString());

    startTransition(() => {
      router.push(`/listings?${queryParams.toString()}`);
    });
  };

  return (
    <div>
      {/* Sort and Results Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <p className="text-sm text-[var(--brand-charcoal)]/70">
            Showing results page <span className="font-semibold">{currentPage}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="sort-select"
            className="text-sm font-medium text-[var(--brand-charcoal)]"
          >
            Sort by:
          </label>
          <select
            id="sort-select"
            value={currentSort}
            onChange={handleSortChange}
            disabled={isPending}
            className="h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50 appearance-none pr-8"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23183D33' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 0.5rem center",
              backgroundSize: "1.5em 1.5em",
              paddingRight: "2.5rem",
            }}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Listing Grid - Empty State */}
      <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-12 text-center mb-8">
        <div className="mb-4">
          <svg
            className="h-12 w-12 text-[var(--brand-charcoal)]/30 mx-auto mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.325 15.161L23.475 7.891c.372-.906-.234-1.906-1.359-1.906H3.621L3.123 4.281c-.131-.779-.779-1.281-1.591-1.281H.75m20.893 11.161L19.969 19.5H4.125L2.25 9.516M9 5.25a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0a.75.75 0 100-1.5.75.75 0 000 1.5zm10.5 0a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0a.75.75 0 100-1.5.75.75 0 000 1.5zm-13.5 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0a.75.75 0 100-1.5.75.75 0 000 1.5zm13.5 0a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0a.75.75 0 100-1.5.75.75 0 000 1.5z"
            />
          </svg>
        </div>
        <h3
          className="text-lg font-semibold mb-2"
          style={{ color: "var(--brand-charcoal)" }}
        >
          No listings yet
        </h3>
        <p className="text-sm text-[var(--brand-charcoal)]/70 mb-4 max-w-sm mx-auto">
          Listings will appear here when sellers upload products. The listing grid is prepared for
          API integration in Phase 5.
        </p>
        <p className="text-xs text-[var(--brand-charcoal)]/50">
          Currently viewing with filters: {buildFilterSummary(params)}
        </p>
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-sm text-[var(--brand-charcoal)]/70">
          Page <span className="font-semibold">{currentPage}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={isPending || currentPage === 1}
            className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-[var(--brand-sage)] text-[var(--brand-charcoal)] transition-colors duration-150 hover:bg-[var(--brand-sage)] disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous page"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-1 px-2">
            {Array.from({ length: 3 }).map((_, i) => {
              const pageNum = currentPage + i - 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  disabled={isPending}
                  className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    pageNum === currentPage
                      ? "bg-[var(--brand-pine)] text-[var(--brand-ivory)]"
                      : "border border-[var(--brand-sage)] text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]"
                  } disabled:opacity-50`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={isPending}
            className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-[var(--brand-sage)] text-[var(--brand-charcoal)] transition-colors duration-150 hover:bg-[var(--brand-sage)] disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next page"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function buildFilterSummary(params: {
  search?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  condition?: string;
  location?: string;
}): string {
  const parts: string[] = [];

  if (params.search) parts.push(`search="${params.search}"`);
  if (params.category) parts.push(`category="${params.category}"`);
  if (params.minPrice || params.maxPrice) {
    parts.push(`price=$${params.minPrice || "0"}-$${params.maxPrice || "∞"}`);
  }
  if (params.condition) parts.push(`condition="${params.condition}"`);
  if (params.location) parts.push(`location="${params.location}"`);

  return parts.length > 0 ? parts.join(", ") : "none";
}
