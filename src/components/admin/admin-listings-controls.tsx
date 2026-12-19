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
import type { ListingSort, ListingStatus, PublicCategory } from "@/lib/api";

interface AdminListingsControlsProps {
  currentSearch?: string;
  currentStatus?: ListingStatus;
  currentCategory?: string;
  currentSort?: ListingSort;
  categories: PublicCategory[];
  disabled?: boolean;
}

const STATUS_OPTIONS: Array<{ value: ListingStatus; label: string }> = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

const SORT_OPTIONS: Array<{ value: ListingSort; label: string }> = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

export function AdminListingsControls({
  currentSearch = "",
  currentStatus,
  currentCategory,
  currentSort,
  categories,
  disabled = false,
}: AdminListingsControlsProps): React.JSX.Element {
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

    // Reset pagination whenever search, filter, or sort criteria change
    params.delete("page");

    const query = params.toString();
    startTransition(() => {
      router.push(`/dashboard/admin/listings${query ? `?${query}` : ""}`);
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

  const handleCategoryChange = (value: string | null) => {
    const nextCategory = !value || value === "all" ? undefined : value;
    if (nextCategory === currentCategory) {
      return;
    }
    navigateWithUpdates({ category: nextCategory });
  };

  const handleSortChange = (value: string | null) => {
    const nextSort = !value || value === "newest" ? undefined : value;
    if (nextSort === currentSort) {
      return;
    }
    navigateWithUpdates({ sort: nextSort });
  };

  const handleClearAll = () => {
    setSearchValue("");
    startTransition(() => {
      router.push("/dashboard/admin/listings");
    });
  };

  const hasActiveCriteria = Boolean(
    currentSearch || currentStatus || currentCategory || currentSort,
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
              placeholder="Search by title or description..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              disabled={isBusy}
              aria-label="Search listings"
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

        {/* Filters & Sort */}
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={currentStatus ?? "all"}
            onValueChange={handleStatusChange}
            disabled={isBusy}
          >
            <SelectTrigger
              aria-label="Filter by status"
              className="h-10 w-[145px] border-[var(--brand-sage)] bg-white text-sm text-[var(--brand-charcoal)]"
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
            value={currentCategory ?? "all"}
            onValueChange={handleCategoryChange}
            disabled={isBusy}
          >
            <SelectTrigger
              aria-label="Filter by category"
              className="h-10 w-[170px] border-[var(--brand-sage)] bg-white text-sm text-[var(--brand-charcoal)]"
            >
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat._id} value={cat._id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={currentSort ?? "newest"}
            onValueChange={handleSortChange}
            disabled={isBusy}
          >
            <SelectTrigger
              aria-label="Sort listings"
              className="h-10 w-[175px] border-[var(--brand-sage)] bg-white text-sm text-[var(--brand-charcoal)]"
            >
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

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
