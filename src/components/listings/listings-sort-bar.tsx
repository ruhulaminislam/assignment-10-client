"use client";

import { FormEvent, useTransition } from "react";
import { useRouter } from "next/navigation";

interface ListingsSortBarProps {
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
  shownCount: number;
  total: number;
  currentPage: number;
  totalPages: number;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

export function ListingsSortBar({
  params,
  shownCount,
  total,
  currentPage,
  totalPages,
}: ListingsSortBarProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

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

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-4 sm:py-5 border-b border-[var(--brand-sage)]/80">
      <p className="text-sm text-[var(--brand-charcoal)]/70">
        Showing <span className="font-semibold text-[var(--brand-charcoal)]">{shownCount}</span> of{" "}
        <span className="font-semibold text-[var(--brand-charcoal)]">{total}</span> listings on page{" "}
        <span className="font-semibold text-[var(--brand-charcoal)]">{currentPage}</span> of{" "}
        <span className="font-semibold text-[var(--brand-charcoal)]">{Math.max(1, totalPages)}</span>
      </p>

      <div className="flex items-center gap-3 self-end sm:self-auto">
        <label
          htmlFor="sort-select"
          className="text-sm font-medium text-[var(--brand-charcoal)] shrink-0"
        >
          Sort by:
        </label>
        <select
          id="sort-select"
          value={currentSort}
          onChange={handleSortChange}
          disabled={isPending}
          className="h-10 min-w-[180px] rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50 appearance-none pr-9"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23183D33' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 0.65rem center",
            backgroundSize: "1.1em 1.1em",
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
  );
}
