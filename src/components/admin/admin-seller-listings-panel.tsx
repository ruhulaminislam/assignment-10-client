"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  ImageIcon,
  PackageIcon,
  PackageOpenIcon,
  RotateCcwIcon,
  XCircleIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminSellerListings,
  type PublicListingsResult,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AdminSellerListingsPanelProps {
  sellerId: string;
}

const PAGE_SIZE = 10;
const SKELETON_ROWS = 5;

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function getListingStatusBadge(status: string): React.JSX.Element {
  switch (status) {
    case "approved":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Approved
        </span>
      );
    case "active":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
          <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
          Active
        </span>
      );
    case "pending":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
          <ClockIcon className="h-3 w-3" aria-hidden="true" />
          Pending
        </span>
      );
    case "rejected":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
          <XCircleIcon className="h-3 w-3" aria-hidden="true" />
          Rejected
        </span>
      );
    case "sold":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-sage)]/70 px-2.5 py-1 text-xs font-medium text-[var(--brand-charcoal)]/80">
          <PackageIcon className="h-3 w-3" aria-hidden="true" />
          Sold
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium capitalize text-[var(--brand-charcoal)]/80">
          {status}
        </span>
      );
  }
}

function SellerListingsTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading seller listings"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Listing
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Category
            </TableHead>
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Condition
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Price
            </TableHead>
            <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
              Status
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Created
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: SKELETON_ROWS }).map((_, index) => (
            <TableRow
              key={index}
              className="border-[var(--brand-sage)] hover:bg-transparent"
            >
              <TableCell className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 shrink-0 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
                  <div className="h-4 w-40 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                </div>
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="mx-auto h-6 w-20 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function AdminSellerListingsPanel({
  sellerId,
}: AdminSellerListingsPanelProps): React.JSX.Element {
  const [result, setResult] = useState<PublicListingsResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [page, setPage] = useState(1);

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

        const data = await getAdminSellerListings(
          sellerId,
          { page, limit: PAGE_SIZE },
          tokenValue,
        );

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load seller listings. Please try again.";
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
  }, [sellerId, page, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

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
        <h3
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Unable to load seller listings
        </h3>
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
    if (result.total > 0 && result.page > 1) {
      return (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
            <PackageOpenIcon
              className="h-6 w-6 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <h3
            className="text-lg font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            No listings on this page
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            The requested page has no listings. Return to the first page to
            continue viewing this seller&apos;s listings.
          </p>
          <Button
            type="button"
            onClick={() => setPage(1)}
            className="mt-5 h-10 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
          >
            Go to First Page
          </Button>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
          <PackageOpenIcon
            className="h-6 w-6 text-[var(--brand-pine)]"
            aria-hidden="true"
          />
        </div>
        <h3
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          No listings found
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          This seller has not created any listings yet.
        </p>
      </div>
    );
  }

  const startItem = (result.page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(result.page * PAGE_SIZE, result.total);

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--brand-charcoal)]/60">
        Showing {startItem}–{endItem} of {result.total}{" "}
        {result.total === 1 ? "listing" : "listings"}
      </p>

      <div className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
              <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
                Listing
              </TableHead>
              <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
                Category
              </TableHead>
              <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
                Condition
              </TableHead>
              <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
                Price
              </TableHead>
              <TableHead className="h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)]">
                Status
              </TableHead>
              <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
                Created
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.listings.map((listing) => {
              const thumbnail = listing.images[0];

              return (
                <TableRow
                  key={listing._id}
                  className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
                >
                  <TableCell className="max-w-[300px] px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/20">
                        {thumbnail ? (
                          <Image
                            src={thumbnail}
                            alt={listing.title}
                            fill
                            sizes="44px"
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <ImageIcon
                            className="h-4 w-4 text-[var(--brand-charcoal)]/40"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <span
                        className="min-w-0 truncate font-medium text-[var(--brand-charcoal)]"
                        title={listing.title}
                      >
                        {listing.title}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-[var(--brand-charcoal)]/80">
                    {listing.category?.name ?? "Uncategorized"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm text-[var(--brand-charcoal)]/80">
                    {CONDITION_LABELS[listing.condition] ?? listing.condition}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-[var(--brand-pine)]">
                    {formatAmount(listing.price)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-center">
                    {getListingStatusBadge(listing.status)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-sm text-[var(--brand-charcoal)]/60">
                    {formatDate(listing.createdAt)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {result.totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-[var(--brand-charcoal)]/60">
            Page {result.page} of {result.totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={result.page <= 1}
              onClick={() => setPage(result.page - 1)}
              className="h-9 border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
            >
              <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={result.page >= result.totalPages}
              onClick={() => setPage(result.page + 1)}
              className="h-9 border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
            >
              Next
              <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
