"use client";

import { useState } from "react";
import {
  CheckCircle2Icon,
  ClockIcon,
  PackageIcon,
  ShoppingBagIcon,
  XCircleIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UpdatedProfileUser } from "@/lib/api";
import { AdminSellerListingsPanel } from "./admin-seller-listings-panel";
import { AdminSellerSalesPanel } from "./admin-seller-sales-panel";

interface AdminSellerDetailsProps {
  user: UpdatedProfileUser;
  sellerId: string;
}

type SellerTab = "listings" | "sales";

const CARD_CLASS_NAME =
  "rounded-2xl border border-[var(--brand-sage)] bg-white p-5 shadow-sm sm:p-6";

const META_LABEL_CLASS_NAME =
  "text-xs font-medium uppercase tracking-wider text-[var(--brand-charcoal)]/55";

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

function getSellerStatusBadge(status: string | null): React.JSX.Element {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
        <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
        Approved
      </span>
    );
  }

  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
        <ClockIcon className="h-3 w-3" aria-hidden="true" />
        Pending
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
        <XCircleIcon className="h-3 w-3" aria-hidden="true" />
        Rejected
      </span>
    );
  }

  return <span className="text-sm text-[var(--brand-charcoal)]/60">—</span>;
}

export function AdminSellerDetails({
  user,
  sellerId,
}: AdminSellerDetailsProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<SellerTab>("listings");

  return (
    <div className="space-y-6">
      <section
        className={CARD_CLASS_NAME}
        aria-labelledby="seller-profile-heading"
      >
        <h2
          id="seller-profile-heading"
          className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Seller Profile
        </h2>

        <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className={META_LABEL_CLASS_NAME}>Name</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
              {user.name}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className={META_LABEL_CLASS_NAME}>Email</dt>
            <dd className="mt-1 break-all text-sm font-medium text-[var(--brand-charcoal)]">
              {user.email}
            </dd>
          </div>
          <div>
            <dt className={META_LABEL_CLASS_NAME}>Seller Status</dt>
            <dd className="mt-1">{getSellerStatusBadge(user.sellerStatus)}</dd>
          </div>
          <div>
            <dt className={META_LABEL_CLASS_NAME}>Account Status</dt>
            <dd className="mt-1">
              {user.isBanned ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
                  Banned
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  Active
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className={META_LABEL_CLASS_NAME}>Business Name</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
              {user.businessName || "—"}
            </dd>
          </div>
          <div>
            <dt className={META_LABEL_CLASS_NAME}>Phone</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
              {user.phone || "—"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className={META_LABEL_CLASS_NAME}>Address</dt>
            <dd className="mt-1 break-words text-sm font-medium text-[var(--brand-charcoal)]">
              {user.address || "—"}
            </dd>
          </div>
          <div>
            <dt className={META_LABEL_CLASS_NAME}>Joined</dt>
            <dd className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
              {formatDate(user.createdAt)}
            </dd>
          </div>
          {user.businessDescription ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className={META_LABEL_CLASS_NAME}>Business Description</dt>
              <dd className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--brand-charcoal)]/80">
                {user.businessDescription}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section
        className={CARD_CLASS_NAME}
        aria-labelledby="seller-activity-heading"
      >
        <h2
          id="seller-activity-heading"
          className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Seller Activity
        </h2>

        <div className="mt-4">
          <div
            role="tablist"
            aria-label="Seller activity"
            className="flex gap-2 border-b border-[var(--brand-sage)]"
          >
            <Button
              type="button"
              role="tab"
              id="seller-listings-tab"
              aria-selected={activeTab === "listings"}
              aria-controls="seller-listings-panel"
              variant={activeTab === "listings" ? "default" : "ghost"}
              className={
                activeTab === "listings"
                  ? "rounded-b-none bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
                  : "rounded-b-none"
              }
              onClick={() => setActiveTab("listings")}
            >
              <PackageIcon className="h-4 w-4" aria-hidden="true" />
              Listings
            </Button>
            <Button
              type="button"
              role="tab"
              id="seller-sales-tab"
              aria-selected={activeTab === "sales"}
              aria-controls="seller-sales-panel"
              variant={activeTab === "sales" ? "default" : "ghost"}
              className={
                activeTab === "sales"
                  ? "rounded-b-none bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
                  : "rounded-b-none"
              }
              onClick={() => setActiveTab("sales")}
            >
              <ShoppingBagIcon className="h-4 w-4" aria-hidden="true" />
              Sales
            </Button>
          </div>

          <div className="mt-5">
            {activeTab === "listings" ? (
              <div
                role="tabpanel"
                id="seller-listings-panel"
                aria-labelledby="seller-listings-tab"
              >
                <AdminSellerListingsPanel sellerId={sellerId} />
              </div>
            ) : (
              <div
                role="tabpanel"
                id="seller-sales-panel"
                aria-labelledby="seller-sales-tab"
              >
                <AdminSellerSalesPanel sellerId={sellerId} />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
