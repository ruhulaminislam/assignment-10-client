"use client";

import { FormEvent, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";

interface SearchListingsHeaderProps {
  search?: string;
}

export function SearchListingsHeader({ search }: SearchListingsHeaderProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = formData.get("search") as string;

    startTransition(() => {
      if (searchQuery.trim()) {
        router.push(`/listings?search=${encodeURIComponent(searchQuery)}`);
      } else {
        router.push("/listings");
      }
    });
  };

  return (
    <form onSubmit={handleSearch} className="w-full max-w-3xl mx-auto" role="search" aria-label="Search listings">
      <div className="relative flex items-center">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute left-5 h-5 w-5 sm:h-6 sm:w-6 text-[var(--brand-pine)]/60"
        />
        <input
          type="search"
          name="search"
          defaultValue={search || ""}
          placeholder="Search listings by title or description..."
          aria-label="Search listings by title or description"
          disabled={isPending}
          className="w-full h-[72px] rounded-xl border border-[var(--brand-sage)] bg-white pl-13 sm:pl-14 pr-28 sm:pr-36 text-base sm:text-lg text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/45 shadow-sm transition-all duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isPending}
          className="absolute right-3 top-1/2 -translate-y-1/2 h-12 px-5 sm:px-7 bg-[var(--brand-pine)] text-[var(--brand-ivory)] rounded-lg text-sm sm:text-base font-semibold transition-colors duration-150 hover:bg-[var(--brand-pine)]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {isPending ? "Searching..." : "Search"}
        </button>
      </div>
    </form>
  );
}
