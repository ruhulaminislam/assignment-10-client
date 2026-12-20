"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcwIcon, SearchIcon, XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OrderPaymentStatus, OrderStatus } from "@/lib/api";

interface AdminOrdersControlsProps {
  currentSearch?: string;
  currentStatus?: OrderStatus;
  currentPaymentStatus?: OrderPaymentStatus;
  currentFrom?: string;
  currentTo?: string;
  disabled?: boolean;
}

const STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

const PAYMENT_STATUS_OPTIONS: Array<{
  value: OrderPaymentStatus;
  label: string;
}> = [
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export function AdminOrdersControls({
  currentSearch = "",
  currentStatus,
  currentPaymentStatus,
  currentFrom,
  currentTo,
  disabled = false,
}: AdminOrdersControlsProps): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(currentSearch);

  const navigateWithUpdates = (
    updates: Record<string, string | undefined>,
  ) => {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }

    // Reset pagination whenever search or filter criteria change
    params.delete("page");

    const query = params.toString();
    startTransition(() => {
      router.push(`/dashboard/admin/orders${query ? `?${query}` : ""}`);
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    if (trimmed === currentSearch) {
      return;
    }
    navigateWithUpdates({ search: trimmed || undefined });
  };

  const handleClearSearch = () => {
    setSearchValue("");
    if (currentSearch) {
      navigateWithUpdates({ search: undefined });
    }
  };

  const handleStatusChange = (value: string | null) => {
    const nextStatus = !value || value === "all" ? undefined : value;
    if (nextStatus === currentStatus) {
      return;
    }
    navigateWithUpdates({ status: nextStatus });
  };

  const handlePaymentStatusChange = (value: string | null) => {
    const nextPaymentStatus = !value || value === "all" ? undefined : value;
    if (nextPaymentStatus === currentPaymentStatus) {
      return;
    }
    navigateWithUpdates({ paymentStatus: nextPaymentStatus });
  };

  const handleFromChange = (value: string) => {
    const nextFrom = value || undefined;
    if (nextFrom === currentFrom) {
      return;
    }
    navigateWithUpdates({ from: nextFrom });
  };

  const handleToChange = (value: string) => {
    const nextTo = value || undefined;
    if (nextTo === currentTo) {
      return;
    }
    navigateWithUpdates({ to: nextTo });
  };

  const handleClearAll = () => {
    setSearchValue("");
    startTransition(() => {
      router.push("/dashboard/admin/orders");
    });
  };

  const hasActiveCriteria = Boolean(
    currentSearch || currentStatus || currentPaymentStatus || currentFrom || currentTo,
  );
  const isBusy = disabled || isPending;

  return (
    <div className="space-y-3 rounded-xl border border-[var(--brand-sage)] bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search Form */}
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <SearchIcon
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-charcoal)]/40"
              aria-hidden="true"
            />
            <Input
              type="text"
              placeholder="Search by order ID or user name/email..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              disabled={isBusy}
              aria-label="Search orders"
              className="h-10 border-[var(--brand-sage)] pl-9 pr-9 focus-visible:border-[var(--brand-pine)] focus-visible:ring-[var(--brand-pine)]/20"
            />
            {searchValue && (
              <button
                type="button"
                onClick={handleClearSearch}
                disabled={isBusy}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--brand-charcoal)]/40 hover:text-[var(--brand-charcoal)] disabled:opacity-50"
                aria-label="Clear search"
              >
                <XIcon className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            disabled={isBusy}
            className="h-10 bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
          >
            {isPending ? "Applying..." : "Search"}
          </Button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={currentStatus ?? "all"}
            onValueChange={handleStatusChange}
            disabled={isBusy}
          >
            <SelectTrigger
              aria-label="Filter by order status"
              className="h-10 w-[150px] border-[var(--brand-sage)] bg-white text-sm text-[var(--brand-charcoal)]"
            >
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={currentPaymentStatus ?? "all"}
            onValueChange={handlePaymentStatusChange}
            disabled={isBusy}
          >
            <SelectTrigger
              aria-label="Filter by payment status"
              className="h-10 w-[175px] border-[var(--brand-sage)] bg-white text-sm text-[var(--brand-charcoal)]"
            >
              <SelectValue placeholder="All Payment Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payment Statuses</SelectItem>
              {PAYMENT_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="admin-orders-from"
              className="text-xs font-medium text-[var(--brand-charcoal)]/60"
            >
              From
            </label>
            <Input
              id="admin-orders-from"
              type="date"
              value={currentFrom ?? ""}
              onChange={(e) => handleFromChange(e.target.value)}
              disabled={isBusy}
              aria-label="Filter orders from date"
              className="h-10 w-[150px] border-[var(--brand-sage)] focus-visible:border-[var(--brand-pine)] focus-visible:ring-[var(--brand-pine)]/20"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="admin-orders-to"
              className="text-xs font-medium text-[var(--brand-charcoal)]/60"
            >
              To
            </label>
            <Input
              id="admin-orders-to"
              type="date"
              value={currentTo ?? ""}
              onChange={(e) => handleToChange(e.target.value)}
              disabled={isBusy}
              aria-label="Filter orders up to date"
              className="h-10 w-[150px] border-[var(--brand-sage)] focus-visible:border-[var(--brand-pine)] focus-visible:ring-[var(--brand-pine)]/20"
            />
          </div>

          {hasActiveCriteria && (
            <Button
              type="button"
              variant="outline"
              onClick={handleClearAll}
              disabled={isBusy}
              className="h-10 gap-1.5 border-[var(--brand-sage)] text-sm text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/20"
            >
              <RotateCcwIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
