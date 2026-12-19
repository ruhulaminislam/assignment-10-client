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
  getMyListings,
  type ListingStatus,
  type MyListingsQueryParams,
  type PublicListing,
  type PublicListingsResult,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { DeleteListingDialog } from "./delete-listing-dialog";
import { SellerListingsFilter } from "./seller-listings-filter";
import {
  SellerListingsTable,
  SellerListingsTableSkeleton,
} from "./seller-listings-table";
import { SellerListingsPagination } from "./seller-listings-pagination";

interface SellerListingsContentProps {
  searchParams: {
    status?: string;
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

function buildQueryParams(params: {
  status?: string;
  page?: string;
}): MyListingsQueryParams {
  return {
    status: parseListingStatus(params.status),
    page: parsePageNumber(params.page),
    limit: LISTINGS_PAGE_SIZE,
  };
}

function getStatusLabel(status: ListingStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function SellerListingsContent({
  searchParams,
}: SellerListingsContentProps): React.JSX.Element {
  const [result, setResult] = useState<PublicListingsResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [listingToDelete, setListingToDelete] =
    useState<PublicListing | null>(null);

  const status = parseListingStatus(searchParams.status);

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
          throw new Error("Your session has expired. Please sign in again.");
        }

        const queryParams = buildQueryParams({
          status: searchParams.status,
          page: searchParams.page,
        });
        const data = await getMyListings(queryParams, tokenValue);

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load your listings. Please try again.";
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
  }, [searchParams.status, searchParams.page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const renderBody = (): React.JSX.Element => {
    if (isLoading) {
      return <SellerListingsTableSkeleton />;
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
            Unable to load your listings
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
      const hasFilteredOutAll = status !== undefined && result.total === 0;
      const isPageOutOfRange = result.total > 0;

      if (isPageOutOfRange) {
        const firstPageHref = status
          ? `/dashboard/seller/listings?status=${status}`
          : "/dashboard/seller/listings";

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
              continue browsing your listings.
            </p>
            <Link
              href={firstPageHref}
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
            {hasFilteredOutAll ? (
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
            {hasFilteredOutAll
              ? "No listings with this status"
              : "No listings yet"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            {hasFilteredOutAll && status
              ? `You don't have any ${getStatusLabel(status).toLowerCase()} listings right now.`
              : "Your listings will appear here once you create them. Start selling to reach buyers in your community."}
          </p>
          {hasFilteredOutAll ? (
            <Link
              href="/dashboard/seller/listings"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              View All Listings
            </Link>
          ) : null}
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

        <SellerListingsTable
          listings={result.listings}
          onDeleteListing={setListingToDelete}
        />

        {result.totalPages > 1 && (
          <SellerListingsPagination
            currentPage={result.page}
            totalPages={result.totalPages}
            status={status}
          />
        )}
      </>
    );
  };

  return (
    <div className="space-y-4">
      <SellerListingsFilter currentStatus={status} disabled={isLoading} />
      {renderBody()}
      <DeleteListingDialog
        open={listingToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setListingToDelete(null);
          }
        }}
        listing={listingToDelete}
        onSuccess={() => {
          setListingToDelete(null);
          setReloadKey((current) => current + 1);
        }}
      />
    </div>
  );
}
