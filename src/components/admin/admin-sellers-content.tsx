"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminSellersList,
  type AdminSellersQueryParams,
  type AdminSellersListResult,
  type SellerStatus,
} from "@/lib/api";
import { AdminSellersTable } from "./admin-sellers-table";
import { AdminSellersFilter } from "./admin-sellers-filter";
import { AdminSellersPagination } from "./admin-sellers-pagination";

interface AdminSellersContentProps {
  searchParams: {
    sellerStatus?: string;
    page?: string;
  };
}

const SELLERS_PAGE_SIZE = 15;

function parsePageNumber(raw: string | undefined): number {
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function parseSellerStatus(raw: string | undefined): SellerStatus | undefined {
  if (!raw) return undefined;
  const validStatuses: SellerStatus[] = ["pending", "approved", "rejected"];
  return validStatuses.includes(raw as SellerStatus)
    ? (raw as SellerStatus)
    : undefined;
}

function buildQueryParams(params: {
  sellerStatus?: string;
  page?: string;
}): AdminSellersQueryParams {
  return {
    sellerStatus: parseSellerStatus(params.sellerStatus),
    page: parsePageNumber(params.page),
    limit: SELLERS_PAGE_SIZE,
  };
}

export function AdminSellersContent({
  searchParams,
}: AdminSellersContentProps): React.JSX.Element {
  const [result, setResult] = useState<AdminSellersListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchSellers() {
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
          throw new Error("No valid token");
        }

        const queryParams = buildQueryParams(searchParams);
        const data = await getAdminSellersList(queryParams, tokenValue);

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load sellers. Please try again.";
          setError(message);
          setIsLoading(false);
        }
      }
    }

    fetchSellers();

    return () => {
      cancelled = true;
    };
  }, [searchParams.sellerStatus, searchParams.page]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8">
        <div className="flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-sage)] border-t-[var(--brand-pine)]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8">
        <p className="text-center text-red-700">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8">
        <p className="text-center text-[var(--brand-charcoal)]/60">
          No data available.
        </p>
      </div>
    );
  }

  const statusLabel = searchParams.sellerStatus
    ? searchParams.sellerStatus.charAt(0).toUpperCase() +
      searchParams.sellerStatus.slice(1)
    : "All";

  return (
    <div className="space-y-4">
      {/* Filter */}
      <AdminSellersFilter currentStatus={searchParams.sellerStatus} />

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          {result.total === 0
            ? `No ${statusLabel.toLowerCase()} sellers found`
            : `Showing ${(result.page - 1) * SELLERS_PAGE_SIZE + 1}–${Math.min(
                result.page * SELLERS_PAGE_SIZE,
                result.total,
              )} of ${result.total} ${statusLabel.toLowerCase()} ${
                result.total === 1 ? "seller" : "sellers"
              }`}
        </p>
      </div>

      {/* Table */}
      {result.sellers.length === 0 ? (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-12 text-center">
          <p className="text-[var(--brand-charcoal)]/60">
            {searchParams.sellerStatus
              ? `No ${statusLabel.toLowerCase()} sellers found`
              : "No sellers found"}
          </p>
        </div>
      ) : (
        <>
          <AdminSellersTable sellers={result.sellers} />

          {/* Pagination */}
          {result.totalPages > 1 && (
            <AdminSellersPagination
              currentPage={result.page}
              totalPages={result.totalPages}
              sellerStatus={searchParams.sellerStatus}
            />
          )}
        </>
      )}
    </div>
  );
}
