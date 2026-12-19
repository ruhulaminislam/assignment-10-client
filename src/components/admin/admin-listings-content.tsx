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
  getAdminListings,
  getCategories,
  type AdminListingsQueryParams,
  type ListingSort,
  type ListingStatus,
  type PublicCategory,
  type PublicListing,
  type PublicListingsResult,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { AdminListingsControls } from "./admin-listings-controls";
import {
  AdminListingsTable,
  AdminListingsTableSkeleton,
} from "./admin-listings-table";
import { AdminListingsPagination } from "./admin-listings-pagination";
import { DeleteAdminListingDialog } from "./delete-admin-listing-dialog";
import { ModerateListingStatusDialog } from "./moderate-listing-status-dialog";
import { ToggleListingFeatureDialog } from "./toggle-listing-feature-dialog";

interface AdminListingsContentProps {
  searchParams: {
    search?: string;
    status?: string;
    category?: string;
    sort?: string;
    page?: string;
  };
}

const LISTINGS_PAGE_SIZE = 10;

const STATUS_VALUES: ListingStatus[] = [
  "pending",
  "approved",
  "active",
  "rejected",
  "sold",
];

const SORT_VALUES: ListingSort[] = [
  "newest",
  "price_asc",
  "price_desc",
  "popular",
];

function parsePageNumber(raw: string | undefined): number {
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function parseListingStatus(raw: string | undefined): ListingStatus | undefined {
  if (!raw) return undefined;
  return STATUS_VALUES.includes(raw as ListingStatus)
    ? (raw as ListingStatus)
    : undefined;
}

function parseListingSort(raw: string | undefined): ListingSort | undefined {
  if (!raw) return undefined;
  return SORT_VALUES.includes(raw as ListingSort)
    ? (raw as ListingSort)
    : undefined;
}

function buildFirstPageHref(filters: {
  search?: string;
  status?: ListingStatus;
  category?: string;
  sort?: ListingSort;
}): string {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.category) params.set("category", filters.category);
  if (filters.sort) params.set("sort", filters.sort);
  const query = params.toString();
  return `/dashboard/admin/listings${query ? `?${query}` : ""}`;
}

export function AdminListingsContent({
  searchParams,
}: AdminListingsContentProps): React.JSX.Element {
  const [result, setResult] = useState<PublicListingsResult | null>(null);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [listingToModerate, setListingToModerate] =
    useState<PublicListing | null>(null);
  const [listingToToggleFeature, setListingToToggleFeature] =
    useState<PublicListing | null>(null);
  const [listingToDelete, setListingToDelete] = useState<PublicListing | null>(
    null,
  );

  const handleListingUpdated = (updatedListing: PublicListing) => {
    setResult((current) => {
      if (!current) {
        return current;
      }
      return {
        ...current,
        listings: current.listings.map((item) =>
          item._id === updatedListing._id ? updatedListing : item,
        ),
      };
    });
    setReloadKey((current) => current + 1);
  };

  const search = searchParams.search?.trim() || undefined;
  const status = parseListingStatus(searchParams.status);
  const category = searchParams.category?.trim() || undefined;
  const sort = parseListingSort(searchParams.sort);
  const page = parsePageNumber(searchParams.page);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const data = await getCategories();
        if (!cancelled) {
          setCategories(data);
        }
      } catch {
        // Categories are optional for rendering the table; ignore transient load errors
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchListings() {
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

        const queryParams: AdminListingsQueryParams = {
          search,
          status,
          category,
          sort,
          page,
          limit: LISTINGS_PAGE_SIZE,
        };
        const data = await getAdminListings(queryParams, tokenValue);

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load listings. Please try again.";
          setError(message);
          setResult(null);
          setIsLoading(false);
        }
      }
    }

    fetchListings();

    return () => {
      cancelled = true;
    };
  }, [search, status, category, sort, page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <AdminListingsTableSkeleton />;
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
            Unable to load listings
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
            No listings available.
          </p>
        </div>
      );
    }

    if (result.listings.length === 0) {
      const hasActiveFilters = Boolean(search || status || category);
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
              No listings on this page
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
              The requested page has no listings. Return to the first page to
              continue viewing marketplace listings.
            </p>
            <Link
              href={buildFirstPageHref({ search, status, category, sort })}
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
            {hasActiveFilters ? "No matching listings" : "No listings found"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            {hasActiveFilters
              ? "No listings match your current search or filter criteria."
              : "There are currently no listings on the platform."}
          </p>
          {hasActiveFilters && (
            <Link
              href="/dashboard/admin/listings"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              Clear Filters
            </Link>
          )}
        </div>
      );
    }

    const startItem = (result.page - 1) * LISTINGS_PAGE_SIZE + 1;
    const endItem = Math.min(result.page * LISTINGS_PAGE_SIZE, result.total);

    return (
      <>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            Showing {startItem}–{endItem} of {result.total}{" "}
            {result.total === 1 ? "listing" : "listings"}
          </p>
        </div>

        <AdminListingsTable
          listings={result.listings}
          onModerate={setListingToModerate}
          onToggleFeature={setListingToToggleFeature}
          onDelete={setListingToDelete}
        />

        {result.totalPages > 1 && (
          <AdminListingsPagination
            currentPage={result.page}
            totalPages={result.totalPages}
            search={search}
            status={status}
            category={category}
            sort={sort}
          />
        )}
      </>
    );
  };

  return (
    <div className="space-y-4">
      <AdminListingsControls
        key={search ?? ""}
        currentSearch={search}
        currentStatus={status}
        currentCategory={category}
        currentSort={sort}
        categories={categories}
        disabled={isLoading}
      />
      {renderBody()}
      <ModerateListingStatusDialog
        key={listingToModerate ? `moderate-${listingToModerate._id}-${listingToModerate.status}` : "moderate-none"}
        open={Boolean(listingToModerate)}
        onOpenChange={(open) => {
          if (!open) {
            setListingToModerate(null);
          }
        }}
        listing={listingToModerate}
        onSuccess={handleListingUpdated}
      />
      <ToggleListingFeatureDialog
        key={listingToToggleFeature ? `feature-${listingToToggleFeature._id}-${listingToToggleFeature.isFeatured}` : "feature-none"}
        open={Boolean(listingToToggleFeature)}
        onOpenChange={(open) => {
          if (!open) {
            setListingToToggleFeature(null);
          }
        }}
        listing={listingToToggleFeature}
        onSuccess={handleListingUpdated}
      />
      <DeleteAdminListingDialog
        key={listingToDelete?._id ?? "none"}
        open={Boolean(listingToDelete)}
        onOpenChange={(open) => {
          if (!open) {
            setListingToDelete(null);
          }
        }}
        listing={listingToDelete}
        onSuccess={() => setReloadKey((current) => current + 1)}
      />
    </div>
  );
}
