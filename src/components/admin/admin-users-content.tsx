"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  getAdminUsersList,
  type AdminUsersQueryParams,
} from "@/lib/api";
import { AdminUsersTable } from "./admin-users-table";
import { AdminUsersSearch } from "./admin-users-search";
import { AdminUsersPagination } from "./admin-users-pagination";
import { BanUserDialog } from "./ban-user-dialog";
import { PromoteSellerDialog } from "./promote-seller-dialog";
import type {
  AdminUserListItem,
  AdminUsersListResult,
} from "@/lib/api";

interface AdminUsersContentProps {
  searchParams: {
    search?: string;
    page?: string;
  };
}

const USERS_PAGE_SIZE = 15;

function parsePageNumber(raw: string | undefined): number {
  if (!raw) return 1;
  const parsed = parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function buildQueryParams(params: {
  search?: string;
  page?: string;
}): AdminUsersQueryParams {
  return {
    search: params.search?.trim() || undefined,
    page: parsePageNumber(params.page),
    limit: USERS_PAGE_SIZE,
  };
}

export function AdminUsersContent({
  searchParams,
}: AdminUsersContentProps): React.JSX.Element {
  const [result, setResult] = useState<AdminUsersListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [banTarget, setBanTarget] = useState<AdminUserListItem | null>(null);
  const [isBanDialogOpen, setIsBanDialogOpen] = useState(false);
  const [banDialogKey, setBanDialogKey] = useState(0);
  const [promoteTarget, setPromoteTarget] =
    useState<AdminUserListItem | null>(null);
  const [isPromoteDialogOpen, setIsPromoteDialogOpen] = useState(false);
  const [promoteDialogKey, setPromoteDialogKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchUsers() {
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
        const data = await getAdminUsersList(queryParams, tokenValue);

        if (!cancelled) {
          setResult(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load users. Please try again.";
          setError(message);
          setIsLoading(false);
        }
      }
    }

    fetchUsers();

    return () => {
      cancelled = true;
    };
  }, [searchParams.search, searchParams.page, refreshKey]);

  const handleBanUser = (user: AdminUserListItem) => {
    setBanTarget(user);
    setBanDialogKey((current) => current + 1);
    setIsBanDialogOpen(true);
  };

  const handlePromoteUser = (user: AdminUserListItem) => {
    setPromoteTarget(user);
    setPromoteDialogKey((current) => current + 1);
    setIsPromoteDialogOpen(true);
  };

  const handleActionSuccess = () => {
    setRefreshKey((current) => current + 1);
  };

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

  return (
    <div className="space-y-4">
      {/* Search */}
      <AdminUsersSearch initialSearch={searchParams.search} />

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          {result.total === 0
            ? "No users found"
            : `Showing ${(result.page - 1) * USERS_PAGE_SIZE + 1}–${Math.min(
                result.page * USERS_PAGE_SIZE,
                result.total,
              )} of ${result.total} ${result.total === 1 ? "user" : "users"}`}
        </p>
      </div>

      {/* Table */}
      {result.users.length === 0 ? (
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-12 text-center">
          <p className="text-[var(--brand-charcoal)]/60">
            {searchParams.search
              ? `No users found matching "${searchParams.search}"`
              : "No users found"}
          </p>
        </div>
      ) : (
        <>
          <AdminUsersTable
            users={result.users}
            onBanUser={handleBanUser}
            onPromoteUser={handlePromoteUser}
          />

          {/* Pagination */}
          {result.totalPages > 1 && (
            <AdminUsersPagination
              currentPage={result.page}
              totalPages={result.totalPages}
              search={searchParams.search}
            />
          )}
        </>
      )}

      {/* Ban/Unban Dialog */}
      <BanUserDialog
        key={banDialogKey}
        open={isBanDialogOpen}
        onOpenChange={setIsBanDialogOpen}
        onSuccess={handleActionSuccess}
        user={banTarget}
      />

      {/* Promote to Seller Dialog */}
      <PromoteSellerDialog
        key={promoteDialogKey}
        open={isPromoteDialogOpen}
        onOpenChange={setIsPromoteDialogOpen}
        onSuccess={handleActionSuccess}
        user={promoteTarget}
      />
    </div>
  );
}

