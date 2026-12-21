"use client";

import { FormEvent, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon, MapPinIcon } from "lucide-react";
import type { PublicListingsResult } from "@/lib/api";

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
  result?: PublicListingsResult;
  hideSortBar?: boolean;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export function ListingsGrid({
  params,
  result,
  hideSortBar = false,
}: ListingsGridProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // `result` is optional so existing callers that have not been wired to the
  // listings API yet (the category page shell) keep compiling unchanged.
  const listings = result?.listings ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 0;
  const currentPage = result?.page ?? parseInt(params.page || "1", 10);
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

  const hasActiveFilters = !!(
    params.search ||
    params.category ||
    params.minPrice ||
    params.maxPrice ||
    params.condition ||
    params.location ||
    (params.sort && params.sort !== "newest")
  );

  const handleClearFilters = () => {
    startTransition(() => {
      router.push("/listings");
    });
  };

  const lastPage = Math.max(1, totalPages);
  // Three-button window centred on the current page, clamped to real page bounds.
  const windowStart = Math.max(
    1,
    Math.min(currentPage - 1, lastPage - 2),
  );
  const pageWindow = [0, 1, 2]
    .map((offset) => windowStart + offset)
    .filter((pageNum) => pageNum >= 1 && pageNum <= lastPage);

  return (
    <div>
      {/* Sort and Results Header */}
      {!hideSortBar && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-sm text-[var(--brand-charcoal)]/70">
              Showing <span className="font-semibold">{listings.length}</span> of{" "}
              <span className="font-semibold">{total}</span> listings on page{" "}
              <span className="font-semibold">{currentPage}</span> of{" "}
              <span className="font-semibold">{Math.max(1, totalPages)}</span>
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
      )}

      {/* Listing Grid */}
      {listings.length === 0 ? (
        <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-10 sm:p-12 text-center mb-8">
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
            No listings found
          </h3>
          <p className="text-sm text-[var(--brand-charcoal)]/70 mb-6 max-w-sm mx-auto">
            Try adjusting your search or filters to find more pre-owned goods from verified sellers.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={isPending}
              className="px-4 py-2 border border-[var(--brand-sage)] text-[var(--brand-charcoal)] rounded-lg text-sm font-semibold transition-colors duration-150 hover:bg-[var(--brand-sage)]/30 disabled:opacity-50"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 mb-8">
          {listings.map((listing) => (
            <Link
              key={listing._id}
              href={`/listings/${listing._id}`}
              className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[var(--brand-pine)]/50 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
            >
              {/* Listing Image */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--brand-sage)]">
                {listing.images[0] ? (
                  <Image
                    src={listing.images[0]}
                    alt={listing.title}
                    fill
                    priority={false}
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.06]"
                  />
                ) : null}
                {/* Subtle scrim to lift badges and text off busy photos */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent"
                />
                <span className="absolute top-3 right-3 rounded-md bg-[var(--brand-ivory)]/95 border border-[var(--brand-sage)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-pine)] shadow-sm">
                  {CONDITION_LABELS[listing.condition] ?? listing.condition}
                </span>
              </div>

              {/* Listing Content */}
              <div className="flex flex-1 flex-col gap-2.5 p-5">
                <h3 className="text-[17px] leading-snug font-semibold line-clamp-2 text-[var(--brand-charcoal)] group-hover:text-[var(--brand-pine)] transition-colors duration-150">
                  {listing.title}
                </h3>
                <p className="text-sm leading-relaxed line-clamp-2 text-[var(--brand-charcoal)]/65">
                  {listing.description}
                </p>
                <div className="mt-1 flex items-end justify-between gap-3">
                  <p className="text-2xl font-bold tracking-tight text-[var(--brand-pine)]">
                    ৳{listing.price.toLocaleString("en-BD")}
                  </p>
                  {listing.category ? (
                    <span className="mb-0.5 shrink-0 rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium text-[var(--brand-charcoal)]/80 truncate max-w-[55%]">
                      {listing.category.name}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--brand-charcoal)]/65">
                  {listing.seller ? (
                    <span className="truncate">by {listing.seller.name}</span>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]/70" />
                    {listing.location}
                  </span>
                </div>
                <span className="mt-auto pt-3 border-t border-[var(--brand-sage)] flex items-center justify-between text-sm font-semibold text-[var(--brand-pine)] transition-colors duration-150 group-hover:text-[var(--brand-copper)]">
                  View Details
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] transition-transform duration-200 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-sm text-[var(--brand-charcoal)]/70">
          Page <span className="font-semibold">{currentPage}</span> of{" "}
          <span className="font-semibold">{Math.max(1, totalPages)}</span>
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
            {pageWindow.map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => handlePageChange(pageNum)}
                disabled={isPending || pageNum === currentPage}
                className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors duration-150 ${
                  pageNum === currentPage
                    ? "bg-[var(--brand-pine)] text-[var(--brand-ivory)] cursor-default"
                    : "border border-[var(--brand-sage)] text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]"
                } disabled:opacity-50`}
                aria-current={pageNum === currentPage ? "page" : undefined}
              >
                {pageNum}
              </button>
            ))}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={isPending || currentPage >= lastPage}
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
