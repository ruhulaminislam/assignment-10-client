"use client";

import { useState } from "react";
import { BanIcon, StoreIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminUserDetail } from "@/lib/api";

const CARD_CLASS_NAME =
  "rounded-2xl border border-[var(--brand-sage)] bg-white p-5 shadow-sm sm:p-6";

const META_LABEL_CLASS_NAME =
  "text-xs font-medium uppercase tracking-wider text-[var(--brand-charcoal)]/55";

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

function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

interface AdminUserDetailsProps {
  detail: AdminUserDetail;
  onBanClick: () => void;
  onPromoteClick: () => void;
}

export function AdminUserDetails({
  detail,
  onBanClick,
  onPromoteClick,
}: AdminUserDetailsProps): React.JSX.Element {
  const { user, ordersSummary } = detail;
  const isSeller = user.role === "seller";

  return (
    <div className="space-y-6">
      {/* Profile + Actions */}
      <section className={CARD_CLASS_NAME} aria-labelledby="user-profile-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2
              id="user-profile-heading"
              className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Profile Information
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
              <div>
                <p className={META_LABEL_CLASS_NAME}>Name</p>
                <p className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
                  {user.name}
                </p>
              </div>
              <div className="min-w-0">
                <p className={META_LABEL_CLASS_NAME}>Email</p>
                <p className="mt-1 break-all text-sm font-medium text-[var(--brand-charcoal)]">
                  {user.email}
                </p>
              </div>
              <div>
                <p className={META_LABEL_CLASS_NAME}>Role</p>
                <p className="mt-1 text-sm font-medium capitalize text-[var(--brand-charcoal)]">
                  {user.role}
                </p>
              </div>
              <div>
                <p className={META_LABEL_CLASS_NAME}>Seller Status</p>
                <p className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
                  {user.sellerStatus ? capitalize(user.sellerStatus) : "—"}
                </p>
              </div>
              <div>
                <p className={META_LABEL_CLASS_NAME}>Account Status</p>
                <p className="mt-1">
                  {user.isBanned ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
                      Banned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      Active
                    </span>
                  )}
                </p>
              </div>
              <div>
                <p className={META_LABEL_CLASS_NAME}>Joined</p>
                <p className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
                  {formatDate(user.createdAt)}
                </p>
              </div>
              {user.phone ? (
                <div>
                  <p className={META_LABEL_CLASS_NAME}>Phone</p>
                  <p className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
                    {user.phone}
                  </p>
                </div>
              ) : null}
              {user.address ? (
                <div className="min-w-0">
                  <p className={META_LABEL_CLASS_NAME}>Address</p>
                  <p className="mt-1 break-words text-sm font-medium text-[var(--brand-charcoal)]">
                    {user.address}
                  </p>
                </div>
              ) : null}
              {user.businessName ? (
                <div>
                  <p className={META_LABEL_CLASS_NAME}>Business Name</p>
                  <p className="mt-1 text-sm font-medium text-[var(--brand-charcoal)]">
                    {user.businessName}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onBanClick}
              className={
                user.isBanned
                  ? "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                  : "border-red-200 bg-white text-red-700 hover:bg-red-50"
              }
            >
              <BanIcon className="h-4 w-4" aria-hidden="true" />
              {user.isBanned ? "Unban User" : "Ban User"}
            </Button>
            {!isSeller && (
              <Button
                type="button"
                size="sm"
                onClick={onPromoteClick}
                className="bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
              >
                <StoreIcon className="h-4 w-4" aria-hidden="true" />
                Promote to Seller
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Order Summary */}
      <section className={CARD_CLASS_NAME} aria-labelledby="user-orders-heading">
        <h2
          id="user-orders-heading"
          className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Orders Summary
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--brand-sage)]/70 bg-[var(--brand-ivory)]/70 px-4 py-3.5">
            <p className={META_LABEL_CLASS_NAME}>Total Orders</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--brand-charcoal)]">
              {ordersSummary.totalOrders}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--brand-sage)]/70 bg-[var(--brand-ivory)]/70 px-4 py-3.5">
            <p className={META_LABEL_CLASS_NAME}>Total Spent</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--brand-pine)]">
              {formatAmount(ordersSummary.totalSpent)}
            </p>
          </div>
        </div>
      </section>

      {/* Recent Orders */}
      <section className={CARD_CLASS_NAME} aria-labelledby="recent-orders-heading">
        <h2
          id="recent-orders-heading"
          className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Recent Orders
        </h2>

        {ordersSummary.recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--brand-charcoal)]/60">
            This user has not placed any orders yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--brand-sage)]">
                  <th className="pb-2 pr-4 font-semibold text-[var(--brand-charcoal)]">
                    Order ID
                  </th>
                  <th className="pb-2 pr-4 font-semibold text-[var(--brand-charcoal)]">
                    Listing
                  </th>
                  <th className="pb-2 pr-4 text-right font-semibold text-[var(--brand-charcoal)]">
                    Amount
                  </th>
                  <th className="pb-2 pr-4 text-center font-semibold text-[var(--brand-charcoal)]">
                    Payment
                  </th>
                  <th className="pb-2 pr-4 text-center font-semibold text-[var(--brand-charcoal)]">
                    Status
                  </th>
                  <th className="pb-2 text-right font-semibold text-[var(--brand-charcoal)]">
                    Placed
                  </th>
                </tr>
              </thead>
              <tbody>
                {ordersSummary.recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-[var(--brand-sage)]/60 last:border-0"
                  >
                    <td className="py-3 pr-4">
                      <span className="break-all font-mono text-xs text-[var(--brand-charcoal)]/70">
                        {order._id}
                      </span>
                    </td>
                    <td className="max-w-[220px] truncate py-3 pr-4 font-medium text-[var(--brand-charcoal)]">
                      {order.listingId?.title ?? "Listing no longer available"}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-right font-semibold text-[var(--brand-pine)]">
                      {formatAmount(order.amount)}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-center">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                          order.paymentStatus === "paid"
                            ? "bg-emerald-100 text-emerald-700"
                            : order.paymentStatus === "unpaid"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {capitalize(order.paymentStatus)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-center">
                      <span className="inline-flex items-center rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium capitalize text-[var(--brand-charcoal)]/80">
                        {order.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3 text-right text-sm text-[var(--brand-charcoal)]/60">
                      {formatDateTime(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
