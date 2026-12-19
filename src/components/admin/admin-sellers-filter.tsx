"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { SellerStatus } from "@/lib/api";

interface AdminSellersFilterProps {
  currentStatus?: string;
}

const STATUS_OPTIONS: Array<{ value: SellerStatus | "all"; label: string }> = [
  { value: "all", label: "All Sellers" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export function AdminSellersFilter({
  currentStatus,
}: AdminSellersFilterProps): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const handleFilterChange = (status: SellerStatus | "all") => {
    const params = new URLSearchParams(searchParams.toString());

    if (status === "all") {
      params.delete("sellerStatus");
    } else {
      params.set("sellerStatus", status);
    }

    // Reset to page 1 when filtering
    params.delete("page");

    startTransition(() => {
      router.push(`/dashboard/admin/sellers?${params.toString()}`);
    });
  };

  const activeStatus = currentStatus || "all";

  return (
    <div className="flex flex-wrap gap-2">
      {STATUS_OPTIONS.map((option) => {
        const isActive = activeStatus === option.value;
        return (
          <Button
            key={option.value}
            onClick={() => handleFilterChange(option.value)}
            disabled={isPending}
            className={
              isActive
                ? "h-9 bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
                : "h-9 border border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
            }
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
