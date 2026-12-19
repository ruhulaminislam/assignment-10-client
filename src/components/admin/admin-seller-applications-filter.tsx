"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { SellerApplicationStatus } from "@/lib/api";

interface AdminSellerApplicationsFilterProps {
  currentStatus?: string;
  currentTab: "registrations" | "applications";
}

const statusOptions: Array<{ value: string; label: string }> = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export function AdminSellerApplicationsFilter({
  currentStatus,
  currentTab,
}: AdminSellerApplicationsFilterProps): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const handleStatusChange = (status: string) => {
    const params = new URLSearchParams(searchParams);
    
    if (status) {
      params.set("status", status);
    } else {
      params.delete("status");
    }
    
    // Keep the tab parameter
    params.set("tab", currentTab);
    
    // Reset to page 1 when changing filters
    params.delete("page");

    startTransition(() => {
      router.push(`/dashboard/admin/sellers?${params.toString()}`);
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-[var(--brand-charcoal)]">
        Status:
      </span>
      {statusOptions.map((option) => {
        const isActive = (currentStatus || "") === option.value;
        return (
          <Button
            key={option.value}
            variant={isActive ? "default" : "outline"}
            size="sm"
            onClick={() => handleStatusChange(option.value)}
            disabled={isPending}
            className={
              isActive
                ? "bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
                : ""
            }
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
