"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface AdminUsersSearchProps {
  initialSearch?: string;
}

export function AdminUsersSearch({
  initialSearch = "",
}: AdminUsersSearchProps): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(initialSearch);

  const handleSearch = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (value.trim()) {
      params.set("search", value.trim());
    } else {
      params.delete("search");
    }
    
    // Reset to page 1 when searching
    params.delete("page");
    
    startTransition(() => {
      router.push(`/dashboard/admin/users?${params.toString()}`);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchValue);
  };

  const handleClear = () => {
    setSearchValue("");
    handleSearch("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <div className="relative flex-1">
        <SearchIcon
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--brand-charcoal)]/40"
          aria-hidden="true"
        />
        <Input
          type="text"
          placeholder="Search by name or email..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          disabled={isPending}
          className="h-10 pl-9 pr-9 border-[var(--brand-sage)] focus-visible:border-[var(--brand-pine)] focus-visible:ring-[var(--brand-pine)]/20"
        />
        {searchValue && (
          <button
            type="button"
            onClick={handleClear}
            disabled={isPending}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--brand-charcoal)]/40 hover:text-[var(--brand-charcoal)] disabled:opacity-50"
            aria-label="Clear search"
          >
            <XIcon className="h-4 w-4" />
          </button>
        )}
      </div>
      <Button
        type="submit"
        disabled={isPending}
        className="h-10 bg-[var(--brand-pine)] text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
      >
        {isPending ? "Searching..." : "Search"}
      </Button>
    </form>
  );
}
