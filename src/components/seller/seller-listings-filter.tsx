"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ListingStatus } from "@/lib/api";

interface SellerListingsFilterProps {
  currentStatus?: ListingStatus;
  disabled?: boolean;
}

const STATUS_OPTIONS: Array<{ value: ListingStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

export function SellerListingsFilter({
  currentStatus,
  disabled = false,
}: SellerListingsFilterProps): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const activeStatus: ListingStatus | "all" = currentStatus ?? "all";

  const handleStatusChange = (status: ListingStatus | "all") => {
    if (status === activeStatus) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());

    if (status === "all") {
      params.delete("status");
    } else {
      params.set("status", status);
    }

    // Reset to page 1 when filtering
    params.delete("page");

    const query = params.toString();
    startTransition(() => {
      router.push(
        `/dashboard/seller/listings${query ? `?${query}` : ""}`,
      );
    });
  };

  return (
    <div
      className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center"
      role="group"
      aria-label="Filter listings by status"
    >
      <span className="text-sm font-medium text-[var(--brand-charcoal)]">
        Status:
      </span>
      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((option) => {
          const isActive = activeStatus === option.value;
          return (
            <Button
              key={option.value}
              type="button"
              onClick={() => handleStatusChange(option.value)}
              disabled={disabled || isPending}
              aria-pressed={isActive}
              className={cn(
                "h-9 rounded-lg px-3.5 text-sm font-medium transition-colors duration-150",
                isActive
                  ? "bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
                  : "border border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30",
              )}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
