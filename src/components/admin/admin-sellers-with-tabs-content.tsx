"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  getAdminSellersList,
  getAdminSellerApplicationsList,
  type AdminSellersQueryParams,
  type AdminSellersListResult,
  type AdminSellerApplicationsQueryParams,
  type AdminSellerApplicationsListResult,
  type AdminSellerApplication,
  type AdminSellerListItem,
  type SellerStatus,
  type SellerApplicationStatus,
} from "@/lib/api";
import { AdminSellersTable } from "./admin-sellers-table";
import { AdminSellersFilter } from "./admin-sellers-filter";
import { AdminSellersPagination } from "./admin-sellers-pagination";
import { AdminSellerApplicationsTable } from "./admin-seller-applications-table";
import { AdminSellerApplicationsFilter } from "./admin-seller-applications-filter";
import { AdminSellerApplicationsPagination } from "./admin-seller-applications-pagination";
import { UpdateSellerStatusDialog } from "./update-seller-status-dialog";
import { UpdateSellerApplicationStatusDialog } from "./update-seller-application-status-dialog";
import { BanUserDialog, type BanUserTarget } from "./ban-user-dialog";
import { Button } from "@/components/ui/button";
import { Store, FileText } from "lucide-react";

interface AdminSellersWithTabsContentProps {
  searchParams: {
    tab?: string;
    sellerStatus?: string;
    status?: string;
    page?: string;
  };
}

const PAGE_SIZE = 15;

type TabType = "registrations" | "applications";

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

function parseApplicationStatus(
  raw: string | undefined,
): SellerApplicationStatus | undefined {
  if (!raw) return undefined;
  const validStatuses: SellerApplicationStatus[] = [
    "pending",
    "approved",
    "rejected",
  ];
  return validStatuses.includes(raw as SellerApplicationStatus)
    ? (raw as SellerApplicationStatus)
    : undefined;
}

export function AdminSellersWithTabsContent({
  searchParams,
}: AdminSellersWithTabsContentProps): React.JSX.Element {
  const router = useRouter();
  const urlSearchParams = useSearchParams();
  const currentTab: TabType =
    searchParams.tab === "applications" ? "applications" : "registrations";

  const [sellersResult, setSellersResult] =
    useState<AdminSellersListResult | null>(null);
  const [applicationsResult, setApplicationsResult] =
    useState<AdminSellerApplicationsListResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedSeller, setSelectedSeller] =
    useState<AdminSellerListItem | null>(null);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [statusDialogKey, setStatusDialogKey] = useState(0);
  const [selectedApplication, setSelectedApplication] =
    useState<AdminSellerApplication | null>(null);
  const [isApplicationStatusDialogOpen, setIsApplicationStatusDialogOpen] =
    useState(false);
  const [applicationStatusDialogKey, setApplicationStatusDialogKey] =
    useState(0);
  const [banDialogTarget, setBanDialogTarget] = useState<BanUserTarget | null>(
    null,
  );
  const [isBanDialogOpen, setIsBanDialogOpen] = useState(false);
  const [banDialogKey, setBanDialogKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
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

        if (currentTab === "registrations") {
          // Fetch seller registrations (existing sellers)
          const queryParams: AdminSellersQueryParams = {
            sellerStatus: parseSellerStatus(searchParams.sellerStatus),
            page: parsePageNumber(searchParams.page),
            limit: PAGE_SIZE,
          };
          const data = await getAdminSellersList(queryParams, tokenValue);

          if (!cancelled) {
            setSellersResult(data);
            setApplicationsResult(null);
            setIsLoading(false);
          }
        } else {
          // Fetch seller applications (become a seller applications)
          const queryParams: AdminSellerApplicationsQueryParams = {
            status: parseApplicationStatus(searchParams.status),
            page: parsePageNumber(searchParams.page),
            limit: PAGE_SIZE,
          };
          const data = await getAdminSellerApplicationsList(
            queryParams,
            tokenValue,
          );

          if (!cancelled) {
            setApplicationsResult(data);
            setSellersResult(null);
            setIsLoading(false);
          }
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load data. Please try again.";
          setError(message);
          setIsLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [
    currentTab,
    searchParams.sellerStatus,
    searchParams.status,
    searchParams.page,
    refreshKey,
  ]);

  const handleTabChange = (tab: TabType) => {
    const params = new URLSearchParams(urlSearchParams);
    params.set("tab", tab);
    params.delete("page");
    params.delete("sellerStatus");
    params.delete("status");
    router.push(`/dashboard/admin/sellers?${params.toString()}`);
  };

  const handleUpdateStatusClick = (seller: AdminSellerListItem) => {
    setSelectedSeller(seller);
    setStatusDialogKey((current) => current + 1);
    setIsStatusDialogOpen(true);
  };

  const handleStatusUpdateSuccess = () => {
    setRefreshKey((current) => current + 1);
  };

  const handleUpdateApplicationStatusClick = (
    application: AdminSellerApplication,
  ) => {
    setSelectedApplication(application);
    setApplicationStatusDialogKey((current) => current + 1);
    setIsApplicationStatusDialogOpen(true);
  };

  const handleBanSellerClick = (seller: AdminSellerListItem) => {
    setBanDialogTarget({
      _id: seller._id,
      name: seller.name,
      email: seller.email,
      isBanned: seller.isBanned,
    });
    setBanDialogKey((current) => current + 1);
    setIsBanDialogOpen(true);
  };

  const handleBanApplicantClick = (application: AdminSellerApplication) => {
    setBanDialogTarget({
      _id: application.applicant._id,
      name: application.applicant.name,
      email: application.applicant.email,
      isBanned: application.applicant.isBanned,
    });
    setBanDialogKey((current) => current + 1);
    setIsBanDialogOpen(true);
  };

  const handleViewSellerDetails = (seller: AdminSellerListItem) => {
    router.push(`/dashboard/admin/sellers/${encodeURIComponent(seller._id)}`);
  };

  const handleViewApplicationDetails = (
    application: AdminSellerApplication,
  ) => {
    router.push(
      `/dashboard/admin/sellers/${encodeURIComponent(application.applicant._id)}`,
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-[var(--brand-sage)]">
          <Button
            variant={currentTab === "registrations" ? "default" : "ghost"}
            className={
              currentTab === "registrations"
                ? "bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90 rounded-b-none"
                : "rounded-b-none"
            }
            onClick={() => handleTabChange("registrations")}
          >
            <Store className="mr-2 h-4 w-4" />
            Seller Registration
          </Button>
          <Button
            variant={currentTab === "applications" ? "default" : "ghost"}
            className={
              currentTab === "applications"
                ? "bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90 rounded-b-none"
                : "rounded-b-none"
            }
            onClick={() => handleTabChange("applications")}
          >
            <FileText className="mr-2 h-4 w-4" />
            Become a Seller
          </Button>
        </div>

        {/* Loading State */}
        <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8">
          <div className="flex items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-sage)] border-t-[var(--brand-pine)]" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-[var(--brand-sage)]">
          <Button
            variant={currentTab === "registrations" ? "default" : "ghost"}
            className={
              currentTab === "registrations"
                ? "bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90 rounded-b-none"
                : "rounded-b-none"
            }
            onClick={() => handleTabChange("registrations")}
          >
            <Store className="mr-2 h-4 w-4" />
            Seller Registration
          </Button>
          <Button
            variant={currentTab === "applications" ? "default" : "ghost"}
            className={
              currentTab === "applications"
                ? "bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90 rounded-b-none"
                : "rounded-b-none"
            }
            onClick={() => handleTabChange("applications")}
          >
            <FileText className="mr-2 h-4 w-4" />
            Become a Seller
          </Button>
        </div>

        {/* Error State */}
        <div className="rounded-xl border border-red-200 bg-red-50 p-8">
          <p className="text-center text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  // Render Seller Registrations Tab
  if (currentTab === "registrations" && sellersResult) {
    const statusLabel = searchParams.sellerStatus
      ? searchParams.sellerStatus.charAt(0).toUpperCase() +
        searchParams.sellerStatus.slice(1)
      : "All";

    return (
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-[var(--brand-sage)]">
          <Button
            variant="default"
            className="bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90 rounded-b-none"
            onClick={() => handleTabChange("registrations")}
          >
            <Store className="mr-2 h-4 w-4" />
            Seller Registration
          </Button>
          <Button
            variant="ghost"
            className="rounded-b-none"
            onClick={() => handleTabChange("applications")}
          >
            <FileText className="mr-2 h-4 w-4" />
            Become a Seller
          </Button>
        </div>

        <div className="space-y-4">
          {/* Filter */}
          <AdminSellersFilter currentStatus={searchParams.sellerStatus} />

          {/* Results Summary */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--brand-charcoal)]/60">
              {sellersResult.total === 0
                ? `No ${statusLabel.toLowerCase()} sellers found`
                : `Showing ${(sellersResult.page - 1) * PAGE_SIZE + 1}–${Math.min(
                    sellersResult.page * PAGE_SIZE,
                    sellersResult.total,
                  )} of ${sellersResult.total} ${statusLabel.toLowerCase()} ${
                    sellersResult.total === 1 ? "seller" : "sellers"
                  }`}
            </p>
          </div>

          {/* Table */}
          {sellersResult.sellers.length === 0 ? (
            <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-12 text-center">
              <p className="text-[var(--brand-charcoal)]/60">
                {searchParams.sellerStatus
                  ? `No ${statusLabel.toLowerCase()} sellers found`
                  : "No sellers found"}
              </p>
            </div>
          ) : (
            <>
              <AdminSellersTable
                sellers={sellersResult.sellers}
                onUpdateStatus={handleUpdateStatusClick}
                onBanSeller={handleBanSellerClick}
                onViewDetails={handleViewSellerDetails}
              />

              {/* Pagination */}
              {sellersResult.totalPages > 1 && (
                <AdminSellersPagination
                  currentPage={sellersResult.page}
                  totalPages={sellersResult.totalPages}
                  sellerStatus={searchParams.sellerStatus}
                />
              )}
            </>
          )}

          {/* Update Seller Status Dialog */}
          <UpdateSellerStatusDialog
            key={statusDialogKey}
            open={isStatusDialogOpen}
            onOpenChange={setIsStatusDialogOpen}
            onSuccess={handleStatusUpdateSuccess}
            seller={selectedSeller}
          />

          {/* Ban/Unban Seller Dialog */}
          <BanUserDialog
            key={banDialogKey}
            open={isBanDialogOpen}
            onOpenChange={setIsBanDialogOpen}
            onSuccess={handleStatusUpdateSuccess}
            user={banDialogTarget}
          />
        </div>
      </div>
    );
  }

  // Render Become a Seller Applications Tab
  if (currentTab === "applications" && applicationsResult) {
    const statusLabel = searchParams.status
      ? searchParams.status.charAt(0).toUpperCase() +
        searchParams.status.slice(1)
      : "All";

    return (
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-[var(--brand-sage)]">
          <Button
            variant="ghost"
            className="rounded-b-none"
            onClick={() => handleTabChange("registrations")}
          >
            <Store className="mr-2 h-4 w-4" />
            Seller Registration
          </Button>
          <Button
            variant="default"
            className="bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90 rounded-b-none"
            onClick={() => handleTabChange("applications")}
          >
            <FileText className="mr-2 h-4 w-4" />
            Become a Seller
          </Button>
        </div>

        <div className="space-y-4">
          {/* Filter */}
          <AdminSellerApplicationsFilter
            currentStatus={searchParams.status}
            currentTab="applications"
          />

          {/* Results Summary */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--brand-charcoal)]/60">
              {applicationsResult.total === 0
                ? `No ${statusLabel.toLowerCase()} applications found`
                : `Showing ${(applicationsResult.page - 1) * PAGE_SIZE + 1}–${Math.min(
                    applicationsResult.page * PAGE_SIZE,
                    applicationsResult.total,
                  )} of ${applicationsResult.total} ${statusLabel.toLowerCase()} ${
                    applicationsResult.total === 1
                      ? "application"
                      : "applications"
                  }`}
            </p>
          </div>

          {/* Table */}
          {applicationsResult.applications.length === 0 ? (
            <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-12 text-center">
              <p className="text-[var(--brand-charcoal)]/60">
                {searchParams.status
                  ? `No ${statusLabel.toLowerCase()} applications found`
                  : "No applications found"}
              </p>
            </div>
          ) : (
            <>
              <AdminSellerApplicationsTable
                applications={applicationsResult.applications}
                onUpdateStatus={handleUpdateApplicationStatusClick}
                onBanApplicant={handleBanApplicantClick}
                onViewDetails={handleViewApplicationDetails}
              />

              {/* Pagination */}
              {applicationsResult.totalPages > 1 && (
                <AdminSellerApplicationsPagination
                  currentPage={applicationsResult.page}
                  totalPages={applicationsResult.totalPages}
                  status={searchParams.status}
                  currentTab="applications"
                />
              )}
            </>
          )}

          {/* Update Seller Application Status Dialog */}
          <UpdateSellerApplicationStatusDialog
            key={applicationStatusDialogKey}
            open={isApplicationStatusDialogOpen}
            onOpenChange={setIsApplicationStatusDialogOpen}
            onSuccess={handleStatusUpdateSuccess}
            application={selectedApplication}
          />

          {/* Ban/Unban Seller Dialog */}
          <BanUserDialog
            key={banDialogKey}
            open={isBanDialogOpen}
            onOpenChange={setIsBanDialogOpen}
            onSuccess={handleStatusUpdateSuccess}
            user={banDialogTarget}
          />
        </div>
      </div>
    );
  }

  // Fallback
  return (
    <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-8">
      <p className="text-center text-[var(--brand-charcoal)]/60">
        No data available.
      </p>
    </div>
  );
}
